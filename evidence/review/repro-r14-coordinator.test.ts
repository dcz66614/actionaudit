import { describe, expect, it } from 'vitest';
import Decimal from 'decimal.js';
import { runAudit } from '../../src/core/audit';
import {
  DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction, type PriceRow,
} from '../../src/core/types';
import { handleAuditRequest } from '../../src/worker/audit.worker';
import type { WorkerResponse } from '../../src/worker/protocol';

// R14 coordinator probes: B-01 tolerance boundary / config-follow / log-veto,
// B-02 window-range row-set identity on record+check paths, B-03 mixed-cluster
// per-leg hypothesis text, determinism, conclusion conservatism.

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
    type: 'AUDIT', requestId: 'r14', config,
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

function rows(closes: [string, number][], currency: string | undefined = 'USD'): PriceRow[] {
  return closes.map(([date, close], i) => {
    const value = new Decimal(close);
    return {
      symbol: 'X', date, currency, open: value, high: value, low: value, close: value,
      adjClose: value, volume: 100n, sourceFile: 'prices:prices.csv', sourceRow: i + 2,
    };
  });
}

function splitRecord(num: bigint, exDate = EVENT_DATE): CorporateAction {
  return {
    symbol: 'X', exDate, actionType: 'stock_split', currency: 'USD',
    splitNum: num, splitDen: 1n, sourceFile: 'actions:actions.csv', sourceRow: 2,
  };
}

function coreReport(prices: PriceRow[], actions: CorporateAction[], config: AuditConfig = CONFIG): AuditReport {
  return runAudit({ prices, actions, intraday: [], manifest: [] }, config, [], { createdAt: '2026-01-01T00:00:00Z' });
}

function finding(report: AuditReport, date = EVENT_DATE) {
  const found = report.findings.find((f) => f.category === 'SPLIT' && f.eventDate === date);
  if (!found) throw new Error(`no finding for ${date}: ${JSON.stringify(report.findings.map((f) => [f.category, f.eventDate, f.hypothesis]))}`);
  return found;
}

const PRE5: [string, number][] = [
  ['2026-03-03', 100], ['2026-03-04', 100], ['2026-03-05', 100], ['2026-03-06', 100], ['2026-03-09', 100],
];

describe('R14 B-01 boundary and config-follow', () => {
  it('R1: leg 1.83 (8.5% residual, just outside) is neutral; window ratio 2 still gates', async () => {
    // merged: pre 183 x4, 03-10 close 100 (leg 1.83), 03-11+ 45.75 (leg 2.1857... use 50 -> leg 2, window 183/50=3.66 no)
    // simpler single-anchor: pre 100,100,100,91.5 -> anchor 91.5/50=1.83, window median 100/50=2
    const report = await workerReport([
      'X,2026-03-04,100,100,100,100,100,100,USD',
      'X,2026-03-05,100,100,100,100,100,100,USD',
      'X,2026-03-06,98,98,98,98,98,100,USD',
      'X,2026-03-09,91.5,91.5,91.5,91.5,91.5,100,USD',
      'X,2026-03-10,50,50,50,50,50,100,USD',
      'X,2026-03-11,50,50,50,50,50,100,USD',
      'X,2026-03-12,50,50,50,50,50,100,USD',
    ], []);
    const f = finding(report);
    expect(f.hypothesis).toContain('close ratio of 1.83 on 2026-03-10');
    expect(f.hypothesis).not.toContain('split-like ratio of 1.83');
    expect(f.status).toBe('SUSPECTED_ANOMALY');
  });

  it('R2: leg 2.16 (exactly 8%) split-like; leg 2.17 (8.5%) neutral', async () => {
    const mk = (anchorClose: number) => workerReport([
      'X,2026-03-05,100,100,100,100,100,100,USD',
      'X,2026-03-06,100,100,100,100,100,100,USD',
      `X,2026-03-09,${anchorClose},${anchorClose},${anchorClose},${anchorClose},${anchorClose},100,USD`,
      'X,2026-03-10,50,50,50,50,50,100,USD',
      'X,2026-03-11,50,50,50,50,50,100,USD',
      'X,2026-03-12,50,50,50,50,50,100,USD',
    ], []);
    const inside = finding(await mk(108));
    expect(inside.hypothesis).toContain('split-like ratio of 2.16 on 2026-03-10');
    const outside = finding(await mk(108.5));
    expect(outside.hypothesis).toContain('close ratio of 2.17 on 2026-03-10');
    expect(outside.hypothesis).not.toContain('split-like ratio of 2.17');
  });

  it('R3: tolerance 4% makes leg 1.9 (5% residual) neutral — criterion follows config downward', async () => {
    const report = await workerReport([
      'X,2026-03-04,100,100,100,100,100,100,USD',
      'X,2026-03-05,100,100,100,100,100,100,USD',
      'X,2026-03-06,98.5,98.5,98.5,98.5,98.5,100,USD',
      'X,2026-03-09,95,95,95,95,95,100,USD',
      'X,2026-03-10,50,50,50,50,50,100,USD',
      'X,2026-03-11,50,50,50,50,50,100,USD',
      'X,2026-03-12,50,50,50,50,50,100,USD',
    ], [], { ...CONFIG, priceTolerancePct: 4 });
    const f = finding(report);
    expect(f.hypothesis).toContain('close ratio of 1.9 on 2026-03-10');
    expect(f.hypothesis).not.toContain('split-like ratio of 1.9');
  });

  it('R4: tolerance 31% — log-distance veto keeps leg 1.4 neutral (30% residual passes tolerance, closer to no-jump) while leg 2.857 qualifies', async () => {
    const report = await workerReport([
      'X,2026-03-05,140,140,140,140,140,100,USD',
      'X,2026-03-06,140,140,140,140,140,100,USD',
      'X,2026-03-09,140,140,140,140,140,100,USD',
      'X,2026-03-10,100,100,100,100,100,100,USD',
      'X,2026-03-11,35,35,35,35,35,100,USD',
      'X,2026-03-12,35,35,35,35,35,100,USD',
      'X,2026-03-13,35,35,35,35,35,100,USD',
    ], [], { ...CONFIG, priceTolerancePct: 31 });
    const f = finding(report);
    expect(f.hypothesis).toContain('close ratio of 1.4 on 2026-03-10');
    expect(f.hypothesis).not.toContain('split-like ratio of 1.4');
    expect(f.hypothesis).toMatch(/further split-like ratio of 2\.857/);
    expect(f.hypothesis).toContain('combined window ratio of 4');
    expect(f.status).toBe('SUSPECTED_ANOMALY');
  });
});

describe('R14 B-02 window range identity', () => {
  it('R5: record path window dates equal the actual median row set (6 pre rows, window 5)', () => {
    const prices = rows([
      ['2026-03-02', 200], ['2026-03-03', 200], ['2026-03-04', 200],
      ['2026-03-05', 200], ['2026-03-06', 200], ['2026-03-09', 200],
      ['2026-03-10', 50], ['2026-03-11', 50], ['2026-03-12', 50], ['2026-03-13', 50], ['2026-03-16', 50],
      ['2026-03-17', 50],
    ]);
    const report = coreReport(prices, [splitRecord(4n)]);
    const f = finding(report);
    // window size 5: pre rows used are 03-03..03-09, post 03-10..03-16
    expect(f.hypothesis).toContain('(window 2026-03-03 to 2026-03-16)');
    const ratioEvidence = f.supportingEvidence.find((e) => e.formulaId.includes('PRICE_RATIO') || e.formulaId.includes('WINDOW'));
    if (ratioEvidence) {
      const dates = new Set(ratioEvidence.rowRefs.map((r) => prices.find((p) => p.sourceRow === r.row)?.date));
      expect(dates.has('2026-03-03')).toBe(true);
      expect(dates.has('2026-03-16')).toBe(true);
      expect(dates.has('2026-03-02')).toBe(false);
      expect(dates.has('2026-03-17')).toBe(false);
    }
  });

  it('R6: check path with zero post median — ratio unavailable but window dates are the real row set', () => {
    const prices = rows([
      ...PRE5,
      ['2026-03-10', 0], ['2026-03-11', 0], ['2026-03-12', 0],
    ]);
    const report = coreReport(prices, [splitRecord(2n)]);
    const f = finding(report);
    expect(f.hypothesis).toContain('the window-median close ratio is unavailable');
    expect(f.hypothesis).toContain('(window 2026-03-03 to 2026-03-12)');
    expect(f.hypothesis).not.toContain('undefined');
  });

  it('R7: check path with no post rows — no window range, no undefined text', () => {
    const prices = rows(PRE5);
    const report = coreReport(prices, [splitRecord(2n)]);
    const f = finding(report);
    expect(f.hypothesis).not.toContain('(window');
    expect(f.hypothesis).not.toContain('undefined');
  });
});

describe('R14 B-03 mixed cluster', () => {
  it('R8: mixed cluster — hypothesis text keeps per-leg labels; evidence sentence neutral', async () => {
    // leg1 300->150 = 2 (split-like), leg2 150->100 = 1.5 (neutral, 25% residual);
    // combined window ratio 300/100 = 3 gates on candidate 3.
    const report = await workerReport([
      'X,2026-03-05,300,300,300,300,300,100,USD',
      'X,2026-03-06,300,300,300,300,300,100,USD',
      'X,2026-03-09,300,300,300,300,300,100,USD',
      'X,2026-03-10,150,150,150,150,150,100,USD',
      'X,2026-03-11,100,100,100,100,100,100,USD',
      'X,2026-03-12,100,100,100,100,100,100,USD',
      'X,2026-03-13,100,100,100,100,100,100,USD',
    ], []);
    const f = finding(report);
    expect(f.hypothesis).toContain('split-like ratio of 2 on 2026-03-10');
    expect(f.hypothesis).toContain('further close ratio of 1.5 on 2026-03-11');
    expect(f.hypothesis).toContain('combined window ratio of 3');
    const legEvidence = f.supportingEvidence.filter((e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO');
    expect(legEvidence.length).toBe(2);
    for (const e of legEvidence) {
      expect(e.explanation).toContain('adjacent close-ratio jumps');
      expect(e.explanation).not.toContain('split-like jumps');
    }
    expect(f.status).toBe('SUSPECTED_ANOMALY');
  });
});

describe('R14 determinism and conservatism', () => {
  it('R9: double-run byte-identical on mixed-cluster + record + check shapes', () => {
    const prices = rows([
      ...PRE5.map(([d]) => [d, 300] as [string, number]),
      ['2026-03-10', 150], ['2026-03-11', 100], ['2026-03-12', 100], ['2026-03-13', 100],
    ]);
    const a = coreReport(prices, []);
    const b = coreReport(prices, []);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    const c = coreReport(prices, [splitRecord(2n)]);
    const d = coreReport(prices, [splitRecord(2n)]);
    expect(JSON.stringify(c)).toBe(JSON.stringify(d));
  });

  it('R10: no CONFIRMED conclusions across probe shapes', async () => {
    const report = await workerReport([
      'X,2026-03-05,300,300,300,300,300,100,USD',
      'X,2026-03-06,300,300,300,300,300,100,USD',
      'X,2026-03-09,300,300,300,300,300,100,USD',
      'X,2026-03-10,150,150,150,150,150,100,USD',
      'X,2026-03-11,100,100,100,100,100,100,USD',
      'X,2026-03-12,100,100,100,100,100,100,USD',
      'X,2026-03-13,100,100,100,100,100,100,USD',
    ], []);
    for (const f of report.findings) {
      expect(f.status).not.toBe('CONFIRMED_INCONSISTENCY');
    }
  });
});

describe('R14 A-01 adjacent wording', () => {
  it('R11: anchors five rows apart with flat rows between — explanation must not call them adjacent jumps', () => {
    const closes: [string, number][] = [
      ['2026-03-05', 100], ['2026-03-06', 100], ['2026-03-07', 100], ['2026-03-08', 100], ['2026-03-09', 100],
      ['2026-03-10', 50], ['2026-03-11', 50], ['2026-03-12', 50], ['2026-03-13', 50], ['2026-03-14', 50],
      ['2026-03-15', 25], ['2026-03-16', 25], ['2026-03-17', 25], ['2026-03-18', 25], ['2026-03-19', 25],
    ];
    const report = coreReport(rows(closes), []);
    const f = finding(report);
    expect(f.hypothesis).toContain('split-like ratio of 2 on 2026-03-10');
    expect(f.hypothesis).toContain('further split-like ratio of 2 on 2026-03-15');
    const legEvidence = f.supportingEvidence.filter((e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO');
    expect(legEvidence.length).toBe(2);
    for (const e of legEvidence) {
      expect(e.explanation).not.toContain('adjacent split-like jumps');
    }
  });

  it('R12 (control): consecutive-day anchors — adjacent wording is accurate', () => {
    const closes: [string, number][] = [
      ['2026-03-05', 100], ['2026-03-06', 100], ['2026-03-09', 100],
      ['2026-03-10', 50], ['2026-03-11', 25], ['2026-03-12', 25], ['2026-03-13', 25], ['2026-03-16', 25],
    ];
    const report = coreReport(rows(closes), []);
    const f = finding(report);
    const legEvidence = f.supportingEvidence.filter((e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO');
    expect(legEvidence.length).toBe(2);
    for (const e of legEvidence) {
      expect(e.explanation).toContain('adjacent split-like jumps');
    }
  });
});
