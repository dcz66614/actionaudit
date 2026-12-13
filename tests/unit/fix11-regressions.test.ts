import { describe, expect, it } from 'vitest';
import Decimal from 'decimal.js';
import { runAudit } from '../../src/core/audit';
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

async function workerReport(prices: string[], actions: string[]) {
  const encoder = new TextEncoder();
  const responses: WorkerResponse[] = [];
  await handleAuditRequest({
    type: 'AUDIT', requestId: 'fix11', config: CONFIG,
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

describe('fix11-1 D-01 zero-median self-consistency', () => {
  it('check-only zero pre-median (no jump anchor) never presents a ratio of 0', () => {
    const report = coreReport([
      price('2026-03-07', 0, 2, 'EUR'), price('2026-03-08', 0, 3, 'EUR'),
      price('2026-03-09', 50, 4, 'EUR'), price('2026-03-10', 50, 5, 'EUR'),
      price('2026-03-11', 50, 6, 'EUR'), price('2026-03-12', 50, 7, 'EUR'),
    ], [splitRecord(2n, 'EUR')]);
    const finding = splitFinding(report);
    expect(finding.status).toBe('INDETERMINATE');
    expect(finding.hypothesis).not.toContain('ratio is 0');
    expect(finding.missingEvidence.join(' ')).toContain(
      'A zero pre-split median close is not a usable price observation, so the price ratio cannot be judged.',
    );
    expect(finding.missingEvidence.join(' ')).not.toContain('prevents computing the price ratio');
  });

  it('zero post-median uses the same cannot-be-judged wording', () => {
    const report = coreReport([
      price('2026-03-07', 100, 2, 'EUR'), price('2026-03-08', 100, 3, 'EUR'),
      price('2026-03-09', 100, 4, 'EUR'), price('2026-03-10', 50, 5, 'EUR'),
      price('2026-03-11', 0, 6, 'EUR'), price('2026-03-12', 0, 7, 'EUR'),
    ], [splitRecord(2n, 'EUR')]);
    const finding = splitFinding(report);
    expect(finding.missingEvidence.join(' ')).toContain(
      'A zero post-split median close is not a usable price observation, so the price ratio cannot be judged.',
    );
  });
});

describe('fix11-1 D-02 merged per-leg dating', () => {
  it('dates each of three legs separately and leaves the combined ratio undated', async () => {
    const report = await workerReport([
      'X,2026-03-06,200,200,200,200,200,100,EUR',
      'X,2026-03-07,200,200,200,200,200,100,EUR',
      'X,2026-03-08,200,200,200,200,200,100,EUR',
      'X,2026-03-09,200,200,200,200,200,100,EUR',
      'X,2026-03-11,100,100,100,100,100,200,EUR',
      'X,2026-03-12,50,50,50,50,50,400,EUR',
      'X,2026-03-13,20,20,20,20,20,1000,EUR',
      'X,2026-03-14,20,20,20,20,20,1000,EUR',
      'X,2026-03-15,20,20,20,20,20,1000,EUR',
    ], []);
    const finding = report.findings.find((entry) => entry.category === 'SPLIT')!;
    expect(finding.hypothesis).toContain('a split-like ratio of 2 on 2026-03-11');
    expect(finding.hypothesis).toContain('a further split-like ratio of 2 on 2026-03-12');
    // R13 B-01 reclassifies 2.5 as neutral because it is 16.7% from candidate 3, outside the 8% tolerance.
    expect(finding.hypothesis).toContain('a further close ratio of 2.5 on 2026-03-13');
    expect(finding.hypothesis).not.toContain('split-like ratio of 2.5');
    expect(finding.hypothesis).toContain('a combined window ratio of 10');
    expect(finding.hypothesis).not.toContain('ratio of 10 on');
  });

  it('keeps the single-anchor move sentence byte-identical', async () => {
    const report = await workerReport([
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-10,25,25,25,25,25,400,EUR',
      'X,2026-03-11,25,25,25,25,25,400,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
    ], []);
    const finding = report.findings.find((entry) => entry.category === 'SPLIT')!;
    expect(finding.hypothesis).toContain('X close moved by a split-like ratio of 4 on 2026-03-10');
    expect(finding.hypothesis).not.toContain('combined window ratio');
  });
});

describe('fix11-1 D-07 empty-gap guard', () => {
  it('a definite dropped row on the ex-date itself does not unprove the first trading day', async () => {
    const report = await workerReport([
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-10,25,25,25,25,25,400,EUR',
      'X,2026-03-10,50,50,50,bad,50,200,EUR',
      'X,2026-03-11,25,25,25,25,25,400,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
    ], ['X,2026-03-10,stock_split,,4,1,EUR']);
    const finding = splitFinding(report);
    const record = finding.supportingEvidence.find((entry) => entry.formulaId === 'SPLIT.ACTION_RECORD')!;
    expect(record.explanation).toContain('The first trading day on or after the ex-date in the price data is 2026-03-10.');
    expect(record.explanation).not.toContain('cannot be proven');
    // The dropped row is still named by the dropped-rows evidence.
    expect(finding.missingEvidence.join(' ')).toContain('INVALID_NUMBER');
  });
});

describe('fix11-2 D-03 expected-median disclosure scope', () => {
  it('SPLIT_ADJUSTED pre-only expected presentation also discloses', () => {
    const report = coreReport([
      price('2026-03-07', 80, 2, undefined), price('2026-03-08', 100, 3, undefined),
      price('2026-03-09', 120, 4, undefined),
    ], [splitRecord(4n, undefined)], { ...CONFIG, priceBasis: 'SPLIT_ADJUSTED' });
    const finding = splitFinding(report);
    expect(finding.hypothesis).toContain('expected post-split median close 100');
    expect(report.limitations.join(' ')).toContain(ASSUMPTION);
  });

  it('post-only window presents no derived median and needs no disclosure', () => {
    const report = coreReport([
      price('2026-03-10', 25, 2, undefined), price('2026-03-11', 25, 3, undefined),
      price('2026-03-12', 25, 4, undefined),
    ], [splitRecord(4n, undefined)]);
    const finding = splitFinding(report);
    expect(finding.hypothesis).not.toContain('expected post-split median close');
    expect(report.limitations.join(' ')).not.toContain(ASSUMPTION);
  });

  it('declared-currency pre-only window needs no common-basis disclosure', () => {
    const report = coreReport([
      price('2026-03-07', 80, 2, 'EUR'), price('2026-03-08', 100, 3, 'EUR'),
      price('2026-03-09', 120, 4, 'EUR'),
    ], [splitRecord(4n, 'EUR')]);
    const finding = splitFinding(report);
    expect(finding.hypothesis).toContain('expected post-split median close 25');
    expect(report.limitations.join(' ')).not.toContain(ASSUMPTION);
  });
});

describe('fix11-2 D-06 single-anchor gap evidence', () => {
  it('single anchor with a definite-only gap gets a spanning ratio explanation', async () => {
    const report = await workerReport([
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-10,50,50,50,bad,50,200,EUR',
      'X,2026-03-11,25,25,25,25,25,400,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
    ], []);
    const finding = report.findings.find((entry) => entry.category === 'SPLIT')!;
    const ratio = finding.supportingEvidence.find(
      (entry) => entry.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
    )!;
    expect(ratio.explanation).toBe(
      'Close ratio into 2026-03-11 from the previous surviving row dated 2026-03-09, '
      + 'spanning dropped price data dated 2026-03-10 (prices:prices.csv:5).',
    );
    expect(ratio.rowRefs.map((ref) => ref.row)).toContain(5);
  });

  it('single anchor without a gap emits no single-day ratio evidence', async () => {
    const report = await workerReport([
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-10,25,25,25,25,25,400,EUR',
      'X,2026-03-11,25,25,25,25,25,400,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
    ], []);
    const finding = report.findings.find((entry) => entry.category === 'SPLIT')!;
    expect(finding.supportingEvidence.some(
      (entry) => entry.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
    )).toBe(false);
  });
});
