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
const ASSUMPTION = 'assumes a common currency basis';
const SPLIT_ACTION = 'X,2026-03-10,stock_split,,4,1,EUR';

async function workerReport(prices: string[], actions: string[]) {
  const encoder = new TextEncoder();
  const responses: WorkerResponse[] = [];
  await handleAuditRequest({
    type: 'AUDIT', requestId: 'fix12', config: CONFIG,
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

describe('fix12-1 C-01 window statistic vs anchor observation', () => {
  it('equal anchor and window ratios: dated move is the anchor ratio, window ratio carries its window scope', async () => {
    const report = await workerReport([
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-10,25,25,25,25,25,400,EUR',
      'X,2026-03-11,25,25,25,25,25,400,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
    ], []);
    const finding = report.findings.find((entry) => entry.category === 'SPLIT')!;
    expect(finding.hypothesis).toContain('X close moved by a split-like ratio of 4 on 2026-03-10');
    expect(finding.hypothesis).toContain('a window-median ratio of 4');
    expect(finding.hypothesis).toContain('(window 2026-03-07 to 2026-03-13;');
    expect(finding.hypothesis).not.toContain('combined window ratio');
  });

  it('divergent anchor ratio without a gap dates 4.24 and scopes the window ratio separately', async () => {
    const report = await workerReport([
      'X,2026-03-06,100,100,100,100,100,100,EUR',
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,106,106,106,106,106,100,EUR',
      'X,2026-03-10,25,25,25,25,25,400,EUR',
      'X,2026-03-11,25,25,25,25,25,400,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
    ], []);
    const finding = report.findings.find((entry) => entry.category === 'SPLIT')!;
    expect(finding.hypothesis).toContain('split-like ratio of 4.24 on 2026-03-10');
    expect(finding.hypothesis).toContain('a window-median ratio of 4');
    expect(finding.hypothesis).toContain('(window 2026-03-06 to 2026-03-13;');
    expect(finding.hypothesis).not.toContain('ratio of 4 on');
  });
});

describe('fix12-1 C-02 per-leg split-like scoring', () => {
  it('uses close ratios for both legs outside the R13 B-01 tolerance', async () => {
    // Legs 120 -> 100 (1.2) and 100 -> 30 (3.333...) yield a window ratio of 4.
    const report = await workerReport([
      'X,2026-03-06,120,120,120,120,120,100,EUR',
      'X,2026-03-07,120,120,120,120,120,100,EUR',
      'X,2026-03-08,120,120,120,120,120,100,EUR',
      'X,2026-03-09,120,120,120,120,120,100,EUR',
      'X,2026-03-10,100,100,100,100,100,100,EUR',
      'X,2026-03-11,30,30,30,30,30,400,EUR',
      'X,2026-03-12,30,30,30,30,30,400,EUR',
      'X,2026-03-13,30,30,30,30,30,400,EUR',
      'X,2026-03-14,30,30,30,30,30,400,EUR',
    ], []);
    const finding = report.findings.find((entry) => entry.category === 'SPLIT')!;
    expect(finding.hypothesis).toContain('by a close ratio of 1.2 on 2026-03-10');
    // R13 B-01 reclassifies 3.333 as neutral because it is 11.1% from candidate 3, outside the 8% tolerance.
    expect(finding.hypothesis).toContain('by a further close ratio of 3.333');
    expect(finding.hypothesis).not.toContain('split-like ratio of 3.333');
    expect(finding.hypothesis).toContain('combined window ratio of 4');
    expect(finding.hypothesis).not.toContain('split-like ratio of 1.2');
  });

  it('uses a close ratio for the 4.4 leg outside the R13 B-01 tolerance', async () => {
    const report = await workerReport([
      'X,2026-03-06,100,100,100,100,100,100,EUR',
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-10,110,110,110,110,110,100,EUR',
      'X,2026-03-11,25,25,25,25,25,400,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
      'X,2026-03-14,25,25,25,25,25,400,EUR',
    ], []);
    const finding = report.findings.find((entry) => entry.category === 'SPLIT')!;
    expect(finding.hypothesis).toContain('by a close ratio of 0.909');
    // R13 B-01 reclassifies 4.4 as neutral because it is 10% from candidate 4, outside the 8% tolerance.
    expect(finding.hypothesis).toContain('by a further close ratio of 4.4 on 2026-03-11');
    expect(finding.hypothesis).not.toContain('split-like ratio of 4.4');
    expect(finding.hypothesis).not.toContain('split-like ratio of 0.909');
  });
});

describe('fix12-2 C-03 single-day label by measurement interval', () => {
  it('an unknown-attribution dropped row keeps the label surviving-row while the first day stays proven', async () => {
    const report = await workerReport([
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-10,25,25,25,25,25,400,EUR',
      'X,2026-03-11,25,25,25,25,25,400,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
      'X,not-a-date,50,50,50,50,50,200,EUR',
    ], [SPLIT_ACTION]);
    const finding = splitFinding(report);
    const record = finding.supportingEvidence.find((e) => e.formulaId === 'SPLIT.ACTION_RECORD')!;
    expect(record.explanation).toContain('first trading day on or after the ex-date in the price data is 2026-03-10');
    // The measurement interval 2026-03-09 -> 2026-03-10 may contain the
    // unknown-attribution row, so the ratio is not a single-day ratio.
    expect(finding.hypothesis).toContain('surviving-row ratio 4');
    expect(finding.hypothesis).not.toContain('single-day ratio');
  });

  it('a dropped row dated on the previous surviving day does not span the measurement interval', async () => {
    const report = await workerReport([
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,bad,100,100,EUR',
      'X,2026-03-10,25,25,25,25,25,400,EUR',
      'X,2026-03-11,25,25,25,25,25,400,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
    ], [SPLIT_ACTION]);
    const finding = splitFinding(report);
    expect(finding.hypothesis).toContain('single-day ratio 4');
  });
});

describe('fix12-2 C-04 zero pre-median expected value', () => {
  it('SPLIT_ADJUSTED zero pre median: expected withheld with explicit cannot-be-judged clause', () => {
    const prices = [
      price('2026-03-07', 0, 2, undefined), price('2026-03-08', 0, 3, undefined),
      price('2026-03-09', 0, 4, undefined), price('2026-03-10', 50, 5, undefined),
      price('2026-03-11', 50, 6, undefined), price('2026-03-12', 50, 7, undefined),
    ];
    const config = { ...CONFIG, priceBasis: 'SPLIT_ADJUSTED' as const };
    const check = checkSplitEvent(prices, splitRecord(2n, undefined), config);
    expect(check.expectedPostClose).toBeUndefined();
    const finding = splitFinding(coreReport(prices, [splitRecord(2n, undefined)], config));
    expect(finding.hypothesis).toContain('no expected post-split median close can be judged');
    expect(finding.hypothesis).toContain('not a usable price observation');
    expect(finding.hypothesis).not.toContain('expected post-split median close 0');
  });

  it('pre-only zero pre median presents no derived value and needs no common-basis disclosure', () => {
    const prices = [
      price('2026-03-07', 0, 2, undefined), price('2026-03-08', 0, 3, undefined),
      price('2026-03-09', 0, 4, undefined),
    ];
    const report = coreReport(prices, [splitRecord(2n, undefined)]);
    const finding = splitFinding(report);
    expect(finding.hypothesis).toContain('no expected post-split median close can be judged');
    expect(finding.hypothesis).not.toContain('expected post-split median close 0');
    expect(report.limitations.join(' ')).not.toContain(ASSUMPTION);
  });
});
