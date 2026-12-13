import { describe, expect, it } from 'vitest';
import Decimal from 'decimal.js';
import { runAudit } from '../../src/core/audit';
import { serializeReport } from '../../src/io/export';
import {
  DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction, type PriceRow,
} from '../../src/core/types';
import { handleAuditRequest } from '../../src/worker/audit.worker';
import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';

const CONFIG: AuditConfig = {
  ...DEFAULT_AUDIT_CONFIG,
  priceBasis: 'UNADJUSTED',
  volumeBasis: 'UNADJUSTED',
  adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
  dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
};
const EVENT_DATE = '2026-03-10';
const ASSUMPTION = 'assumes a common currency basis';

async function workerReport(prices: string[], actions: string[], config: AuditConfig = CONFIG) {
  const encoder = new TextEncoder();
  const files: WorkerRequest['files'] = [
    {
      role: 'prices', fileName: 'prices.csv',
      bytes: encoder.encode(['symbol,date,open,high,low,close,adj_close,volume,currency', ...prices].join('\n')).buffer,
    },
    {
      role: 'actions', fileName: 'actions.csv',
      bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions].join('\n')).buffer,
    },
  ];
  const responses: WorkerResponse[] = [];
  await handleAuditRequest({ type: 'AUDIT', requestId: 'r13', config, files }, (r) => responses.push(r));
  const result = responses.find((r) => r.type === 'RESULT');
  if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
  return result.report;
}

function price(date: string, close: number, sourceRow: number, currency: string | undefined): PriceRow {
  const value = new Decimal(close);
  return {
    symbol: 'X', date, currency, open: value, high: value, low: value, close: value,
    adjClose: value, volume: 100n, sourceFile: 'prices:prices.csv', sourceRow,
  };
}

function splitAction(num: bigint, den: bigint, currency: string | undefined, exDate = EVENT_DATE): CorporateAction {
  return {
    symbol: 'X', exDate, actionType: 'stock_split', currency,
    splitNum: num, splitDen: den, sourceFile: 'actions:actions.csv', sourceRow: 2,
  };
}

function coreReport(prices: PriceRow[], actions: CorporateAction[], config: AuditConfig = CONFIG): AuditReport {
  return runAudit(
    { prices, actions, intraday: [], manifest: [] }, config, [], { createdAt: '2026-01-01T00:00:00Z' },
  );
}

function splitFinding(report: AuditReport, exDate = EVENT_DATE) {
  const finding = report.findings.find((f) => f.category === 'SPLIT' && f.eventDate === exDate);
  expect(finding).toBeDefined();
  return finding!;
}

function anySplitFinding(report: AuditReport) {
  const finding = report.findings.find((f) => f.category === 'SPLIT');
  expect(finding).toBeDefined();
  return finding!;
}

// R13 coordinator probes. Assertions state the spec-correct behavior;
// a failure reproduces a candidate defect. Controls assert behavior
// that must already hold after fix-12.

describe('R13 coordinator probes: per-leg split-like criterion band (B-01 candidates)', () => {
  it('Q1 merged leg 1.5 (25% from candidate 2) is not labeled split-like', async () => {
    // Legs 150 -> 100 (1.5) and 100 -> 37.5 (2.6667); window ratio 4.
    const report = await workerReport([
      'X,2026-03-06,150,150,150,150,150,100,EUR',
      'X,2026-03-07,150,150,150,150,150,100,EUR',
      'X,2026-03-08,150,150,150,150,150,100,EUR',
      'X,2026-03-09,150,150,150,150,150,100,EUR',
      'X,2026-03-10,100,100,100,100,100,100,EUR',
      'X,2026-03-11,37.5,37.5,37.5,37.5,37.5,400,EUR',
      'X,2026-03-12,37.5,37.5,37.5,37.5,37.5,400,EUR',
      'X,2026-03-13,37.5,37.5,37.5,37.5,37.5,400,EUR',
      'X,2026-03-14,37.5,37.5,37.5,37.5,37.5,400,EUR',
    ], []);
    const finding = anySplitFinding(report);
    expect(finding.hypothesis).toContain('by a close ratio of 1.5 on 2026-03-10');
    expect(finding.hypothesis).not.toContain('split-like ratio of 1.5');
  });

  it('Q2 single-anchor leg 2.17 (8.5% from candidate 2) is not labeled split-like', async () => {
    // Pre closes 100,100,100,108.5 (median 100; 100 -> 108.5 is within
    // no-jump tolerance, so no second anchor); anchor ratio 108.5/50 = 2.17,
    // window ratio 2.
    const report = await workerReport([
      'X,2026-03-06,100,100,100,100,100,100,EUR',
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,108.5,108.5,108.5,108.5,108.5,100,EUR',
      'X,2026-03-10,50,50,50,50,50,200,EUR',
      'X,2026-03-11,50,50,50,50,50,200,EUR',
      'X,2026-03-12,50,50,50,50,50,200,EUR',
      'X,2026-03-13,50,50,50,50,50,200,EUR',
    ], []);
    const finding = anySplitFinding(report);
    expect(finding.hypothesis).toContain('by a close ratio of 2.17 on 2026-03-10');
    expect(finding.hypothesis).not.toContain('split-like ratio of 2.17');
    expect(finding.hypothesis).toContain('a window-median ratio of 2');
  });

  it('Q3 three-leg merge: 2.5 leg (16.7% from candidate 3) is not labeled split-like', async () => {
    // Legs 2, 2, 2.5; combined window ratio 10 (P5 shape).
    const report = await workerReport([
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
    ], []);
    const finding = anySplitFinding(report);
    expect(finding.hypothesis).toContain('further close ratio of 2.5 on 2026-03-13');
    expect(finding.hypothesis).not.toContain('split-like ratio of 2.5');
  });

  it('Q4 reverse-direction leg 0.6667 (33% from candidate 1/2) is not labeled split-like', async () => {
    // Legs 100 -> 150 (0.6667) and 150 -> 25 (6); window ratio 4.
    const report = await workerReport([
      'X,2026-03-06,100,100,100,100,100,100,EUR',
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-10,150,150,150,150,150,100,EUR',
      'X,2026-03-11,25,25,25,25,25,400,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
      'X,2026-03-14,25,25,25,25,25,400,EUR',
    ], []);
    const finding = anySplitFinding(report);
    expect(finding.hypothesis).toContain('by a close ratio of 0.666');
    expect(finding.hypothesis).not.toContain('split-like ratio of 0.666');
  });

  it('Q5 control: leg 1.9 (within 8% of candidate 2) stays split-like', async () => {
    // Legs 190 -> 100 (1.9) and 100 -> 47.5 (2.1053); window ratio 4.
    const report = await workerReport([
      'X,2026-03-06,190,190,190,190,190,100,EUR',
      'X,2026-03-07,190,190,190,190,190,100,EUR',
      'X,2026-03-08,190,190,190,190,190,100,EUR',
      'X,2026-03-09,190,190,190,190,190,100,EUR',
      'X,2026-03-10,100,100,100,100,100,100,EUR',
      'X,2026-03-11,47.5,47.5,47.5,47.5,47.5,400,EUR',
      'X,2026-03-12,47.5,47.5,47.5,47.5,47.5,400,EUR',
      'X,2026-03-13,47.5,47.5,47.5,47.5,47.5,400,EUR',
      'X,2026-03-14,47.5,47.5,47.5,47.5,47.5,400,EUR',
    ], []);
    const finding = anySplitFinding(report);
    expect(finding.hypothesis).toContain('split-like ratio of 1.9 on 2026-03-10');
  });

  it('Q6 control: leg 1.41 (below sqrt(2) threshold) stays neutral', async () => {
    // Legs 141 -> 100 (1.41) and 100 -> 35.25 (2.8369); window ratio 4.
    const report = await workerReport([
      'X,2026-03-06,141,141,141,141,141,100,EUR',
      'X,2026-03-07,141,141,141,141,141,100,EUR',
      'X,2026-03-08,141,141,141,141,141,100,EUR',
      'X,2026-03-09,141,141,141,141,141,100,EUR',
      'X,2026-03-10,100,100,100,100,100,100,EUR',
      'X,2026-03-11,35.25,35.25,35.25,35.25,35.25,400,EUR',
      'X,2026-03-12,35.25,35.25,35.25,35.25,35.25,400,EUR',
      'X,2026-03-13,35.25,35.25,35.25,35.25,35.25,400,EUR',
      'X,2026-03-14,35.25,35.25,35.25,35.25,35.25,400,EUR',
    ], []);
    const finding = anySplitFinding(report);
    expect(finding.hypothesis).toContain('by a close ratio of 1.41 on 2026-03-10');
    expect(finding.hypothesis).not.toContain('split-like ratio of 1.41');
  });
});

describe('R13 coordinator probes: window-range bracket completeness (B-02 candidates)', () => {
  it('Q7 recorded-path window-median ratio carries its window range', async () => {
    const report = await workerReport([
      'X,2026-03-06,100,100,100,100,100,100,EUR',
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-10,25,25,25,25,25,400,EUR',
      'X,2026-03-11,25,25,25,25,25,400,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
    ], ['X,2026-03-10,stock_split,,4,1,EUR']);
    const finding = splitFinding(report);
    expect(finding.hypothesis).toContain('window-median close ratio is 4');
    expect(finding.hypothesis).toContain('window 2026-03-06 to 2026-03-13');
  });

  it('Q8 check-only window-median ratio carries its window range', () => {
    // Record with no anchor jump: check finding stands alone.
    const prices = [
      price('2026-03-06', 100, 2, undefined), price('2026-03-07', 100, 3, undefined),
      price('2026-03-08', 100, 4, undefined), price('2026-03-09', 100, 5, undefined),
      price('2026-03-10', 100, 6, undefined), price('2026-03-11', 100, 7, undefined),
      price('2026-03-12', 100, 8, undefined), price('2026-03-13', 100, 9, undefined),
    ];
    const finding = splitFinding(coreReport(prices, [splitAction(4n, 1n, undefined)]));
    expect(finding.hypothesis).toContain('window-median close ratio is 1');
    expect(finding.hypothesis).toContain('window 2026-03-06 to 2026-03-13');
  });

  it('Q9 control: no-record bracket dates equal the median window row dates', async () => {
    const report = await workerReport([
      'X,2026-03-04,100,100,100,100,100,100,EUR',
      'X,2026-03-05,100,100,100,100,100,100,EUR',
      'X,2026-03-06,100,100,100,100,100,100,EUR',
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,106,106,106,106,106,100,EUR',
      'X,2026-03-10,25,25,25,25,25,400,EUR',
      'X,2026-03-11,25,25,25,25,25,400,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
      'X,2026-03-14,25,25,25,25,25,400,EUR',
    ], []);
    const finding = anySplitFinding(report);
    const ratioEvidence = finding.supportingEvidence.find(
      (e) => e.formulaId === 'SPLIT.HYPOTHESIS.PRICE_RATIO',
    )!;
    // Window size 5: pre rows 03-05..03-09, post rows 03-10..03-14.
    expect(finding.hypothesis).toContain('(window 2026-03-05 to 2026-03-14;');
    expect(ratioEvidence.rowRefs).toHaveLength(10);
  });
});

describe('R13 coordinator probes: measurement-interval endpoints and zero-median channels', () => {
  it('Q10 control: dropped row on current date does not span the measurement interval', async () => {
    const report = await workerReport([
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-10,25,25,25,25,25,400,EUR',
      'X,2026-03-10,25,25,25,bad,25,400,EUR',
      'X,2026-03-11,25,25,25,25,25,400,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
    ], ['X,2026-03-10,stock_split,,4,1,EUR']);
    const finding = splitFinding(report);
    expect(finding.hypothesis).toContain('single-day ratio 4');
  });

  it('Q11 control: zero pre median with post rows still discloses the common-basis assumption', () => {
    const prices = [
      price('2026-03-07', 0, 2, undefined), price('2026-03-08', 0, 3, undefined),
      price('2026-03-09', 0, 4, undefined), price('2026-03-10', 50, 5, undefined),
      price('2026-03-11', 50, 6, undefined), price('2026-03-12', 50, 7, undefined),
    ];
    const report = coreReport(prices, [splitAction(2n, 1n, undefined)]);
    const finding = splitFinding(report);
    expect(finding.hypothesis).toContain('no expected post-split median close can be judged');
    expect(finding.hypothesis).not.toContain('expected post-split median close 0');
    expect(report.limitations.join(' ')).toContain(ASSUMPTION);
  });

  it('Q12 control: zero post median presents expected value with zero-post missing evidence', () => {
    const prices = [
      price('2026-03-07', 100, 2, undefined), price('2026-03-08', 100, 3, undefined),
      price('2026-03-09', 100, 4, undefined), price('2026-03-10', 0, 5, undefined),
      price('2026-03-11', 0, 6, undefined), price('2026-03-12', 0, 7, undefined),
    ];
    const finding = splitFinding(coreReport(prices, [splitAction(2n, 1n, undefined)]));
    expect(finding.hypothesis).toContain('window-median close ratio is unavailable');
    expect(finding.hypothesis).toContain('expected post-split median close 50');
    expect(finding.missingEvidence.join(' ')).toContain('zero post-split median close');
  });

  it('Q13 control: deterministic serialization across two runs (merged legs + bracket)', () => {
    const prices = [
      price('2026-03-06', 150, 2, undefined), price('2026-03-07', 150, 3, undefined),
      price('2026-03-08', 150, 4, undefined), price('2026-03-09', 150, 5, undefined),
      price('2026-03-10', 100, 6, undefined), price('2026-03-11', 37.5, 7, undefined),
      price('2026-03-12', 37.5, 8, undefined), price('2026-03-13', 37.5, 9, undefined),
      price('2026-03-14', 37.5, 10, undefined),
    ];
    const first = coreReport(prices, []);
    const second = coreReport(prices, []);
    expect(serializeReport(second)).toBe(serializeReport(first));
  });

  it('Q15 neutral-leg merge evidence does not describe the jumps as split-like (B-03)', async () => {
    // Legs 120 -> 100 (1.2, neutral) and 100 -> 30 (3.333); window ratio 4.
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
    const finding = anySplitFinding(report);
    expect(finding.hypothesis).toContain('by a close ratio of 1.2 on 2026-03-10');
    const legEvidence = finding.supportingEvidence.filter(
      (e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
    );
    expect(legEvidence.length).toBeGreaterThan(0);
    const neutralLeg = legEvidence.find((e) => e.observed.startsWith('1.2'))!;
    expect(neutralLeg.explanation).not.toContain('split-like jumps');
  });

  it('Q14 control: C-01 gap variant dates the anchor ratio, window ratio scoped', async () => {
    const report = await workerReport([
      'X,2026-03-06,100,100,100,100,100,100,EUR',
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,106,106,106,106,106,100,EUR',
      'X,2026-03-10,25,25,25,bad,25,400,EUR',
      'X,2026-03-11,25,25,25,25,25,400,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
      'X,2026-03-14,25,25,25,25,25,400,EUR',
    ], []);
    const finding = anySplitFinding(report);
    expect(finding.hypothesis).toContain('split-like ratio of 4.24 on 2026-03-11');
    expect(finding.hypothesis).toContain('a window-median ratio of 4');
    expect(finding.hypothesis).not.toContain('ratio of 4 on');
  });
});
