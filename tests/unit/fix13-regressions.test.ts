import { describe, expect, it } from 'vitest';
import Decimal from 'decimal.js';
import { runAudit } from '../../src/core/audit';
import { checkSplitEvent } from '../../src/core/split-audit';
import {
  DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction, type PriceRow,
} from '../../src/core/types';
import { handleAuditRequest } from '../../src/worker/audit.worker';
import type { WorkerResponse } from '../../src/worker/protocol';

const CONFIG: AuditConfig = {
  ...DEFAULT_AUDIT_CONFIG,
  priceBasis: 'UNADJUSTED',
  volumeBasis: 'UNADJUSTED',
  adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
  dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
};
const EVENT_DATE = '2026-03-10';

async function workerReport(prices: string[], actions: string[], config: AuditConfig = CONFIG) {
  const encoder = new TextEncoder();
  const responses: WorkerResponse[] = [];
  await handleAuditRequest({
    type: 'AUDIT', requestId: 'fix13', config,
    files: [
      {
        role: 'prices', fileName: 'prices.csv',
        bytes: encoder.encode(['symbol,date,open,high,low,close,adj_close,volume,currency', ...prices].join('\n')).buffer,
      },
      {
        role: 'actions', fileName: 'actions.csv',
        bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions].join('\n')).buffer,
      },
    ],
  }, (response) => responses.push(response));
  const result = responses.find((response) => response.type === 'RESULT');
  if (!result) throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
  return result.report;
}

function price(date: string, close: number, sourceRow: number, currency: string | undefined): PriceRow {
  const value = new Decimal(close);
  return {
    symbol: 'X', date, currency, open: value, high: value, low: value, close: value,
    adjClose: value, volume: 100n, sourceFile: 'prices:prices.csv', sourceRow,
  };
}

function splitRecord(num: bigint, currency: string | undefined): CorporateAction {
  return {
    symbol: 'X', exDate: EVENT_DATE, actionType: 'stock_split', currency,
    splitNum: num, splitDen: 1n, sourceFile: 'actions:actions.csv', sourceRow: 2,
  };
}

function coreReport(prices: PriceRow[], actions: CorporateAction[], config: AuditConfig = CONFIG): AuditReport {
  return runAudit({ prices, actions, intraday: [], manifest: [] }, config, [], { createdAt: '2026-01-01T00:00:00Z' });
}

function splitFinding(report: AuditReport, date = EVENT_DATE) {
  const matches = report.findings.filter((entry) => entry.category === 'SPLIT' && entry.eventDate === date);
  expect(matches).toHaveLength(1);
  return matches[0]!;
}

describe('fix13 B-01 per-leg tolerance criterion', () => {
  it('the leg criterion follows the configured tolerance, not a hard-coded 8%', async () => {
    // P5 shape: legs 2, 2, 2.5; combined window ratio 10. At the default
    // 8% tolerance the 2.5 leg (16.7% from candidate 3) is neutral; at a
    // configured 20% tolerance the same leg is split-like.
    const rows = [
      'X,2026-03-06,1000,1000,1000,1000,1000,100,EUR',
      'X,2026-03-07,1000,1000,1000,1000,1000,100,EUR',
      'X,2026-03-08,1000,1000,1000,1000,1000,100,EUR',
      'X,2026-03-09,1000,1000,1000,1000,1000,100,EUR',
      'X,2026-03-10,1000,1000,1000,1000,1000,100,EUR',
      'X,2026-03-11,500,500,500,500,500,200,EUR',
      'X,2026-03-12,250,250,250,250,250,400,EUR',
      'X,2026-03-13,100,100,100,100,100,1000,EUR',
      'X,2026-03-14,100,100,100,100,100,1000,EUR',
      'X,2026-03-15,100,100,100,100,100,1000,EUR',
      'X,2026-03-16,100,100,100,100,100,1000,EUR',
    ];
    const wide = await workerReport(rows, [], { ...CONFIG, priceTolerancePct: 20 });
    const finding = wide.findings.find((entry) => entry.category === 'SPLIT')!;
    expect(finding.hypothesis).toContain('further split-like ratio of 2.5 on 2026-03-13');
  });
});

describe('fix13 B-02 window range on recorded and check paths', () => {
  it('check path with no post rows presents no window range and no ratio', () => {
    const prices = [
      price('2026-03-06', 100, 2, 'EUR'),
      price('2026-03-07', 100, 3, 'EUR'),
      price('2026-03-08', 100, 4, 'EUR'),
      price('2026-03-09', 100, 5, 'EUR'),
    ];
    const check = checkSplitEvent(prices, splitRecord(4n, 'EUR'), CONFIG);
    expect(check.windowStartDate).toBeUndefined();
    expect(check.windowEndDate).toBeUndefined();
    const finding = splitFinding(coreReport(prices, [splitRecord(4n, 'EUR')]));
    expect(finding.hypothesis).toContain('window-median close ratio is unavailable');
    expect(finding.hypothesis).not.toContain('(window ');
  });

  it('recorded zero-median text keeps the ratio label and adds the window range', () => {
    const prices = [
      price('2026-03-06', 0, 2, 'EUR'),
      price('2026-03-07', 0, 3, 'EUR'),
      price('2026-03-08', 0, 4, 'EUR'),
      price('2026-03-09', 100, 5, 'EUR'),
      price('2026-03-10', 25, 6, 'EUR'),
      price('2026-03-11', 25, 7, 'EUR'),
      price('2026-03-12', 25, 8, 'EUR'),
      price('2026-03-13', 25, 9, 'EUR'),
    ];
    const finding = splitFinding(coreReport(prices, [splitRecord(4n, 'EUR')]));
    expect(finding.hypothesis).toContain('window-median close ratio is 0 (single-day ratio 4)');
    expect(finding.hypothesis).toContain('(window 2026-03-06 to 2026-03-13)');
    expect(finding.hypothesis).toContain('cannot be judged as a split factor');
  });
});

describe('fix13 B-03 merge sentence grouped by per-leg qualification', () => {
  it('a cluster whose legs are all split-like keeps the split-like jumps sentence', async () => {
    const report = await workerReport([
      'X,2026-03-06,100,100,100,100,100,100,EUR',
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-10,50,50,50,50,50,200,EUR',
      'X,2026-03-11,25,25,25,25,25,400,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
      'X,2026-03-14,25,25,25,25,25,400,EUR',
    ], []);
    const finding = report.findings.find((entry) => entry.category === 'SPLIT')!;
    const legEvidence = finding.supportingEvidence.filter((e) => e.formulaId.endsWith('SINGLE_DAY_RATIO'));
    expect(legEvidence.length).toBeGreaterThan(0);
    for (const evidence of legEvidence) {
      expect(evidence.explanation).toContain('adjacent split-like jumps');
    }
  });

  it('a mixed cluster uses the neutral sentence on every leg evidence, including the split-like leg', async () => {
    // Legs 300 -> 150 (2, split-like) and 150 -> 100 (1.5, neutral);
    // window ratio 3.
    const report = await workerReport([
      'X,2026-03-06,300,300,300,300,300,100,EUR',
      'X,2026-03-07,300,300,300,300,300,100,EUR',
      'X,2026-03-08,300,300,300,300,300,100,EUR',
      'X,2026-03-09,300,300,300,300,300,100,EUR',
      'X,2026-03-10,150,150,150,150,150,200,EUR',
      'X,2026-03-11,100,100,100,100,100,300,EUR',
      'X,2026-03-12,100,100,100,100,100,300,EUR',
      'X,2026-03-13,100,100,100,100,100,300,EUR',
      'X,2026-03-14,100,100,100,100,100,300,EUR',
    ], []);
    const finding = report.findings.find((entry) => entry.category === 'SPLIT')!;
    expect(finding.hypothesis).toContain('split-like ratio of 2 on 2026-03-10');
    expect(finding.hypothesis).toContain('further close ratio of 1.5 on 2026-03-11');
    const legEvidence = finding.supportingEvidence.filter((e) => e.formulaId.endsWith('SINGLE_DAY_RATIO'));
    expect(legEvidence.length).toBeGreaterThan(0);
    for (const evidence of legEvidence) {
      expect(evidence.explanation).not.toContain('split-like jumps');
      expect(evidence.explanation).toContain('close-ratio jumps');
    }
  });
});
