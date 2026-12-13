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
  await handleAuditRequest({ type: 'AUDIT', requestId: 'r12', config, files }, (r) => responses.push(r));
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

function action(
  actionType: CorporateAction['actionType'], amount: number | undefined, sourceRow: number,
  currency: string | undefined, exDate = EVENT_DATE,
): CorporateAction {
  return {
    symbol: 'X', exDate, actionType, currency,
    cashAmount: amount === undefined ? undefined : new Decimal(amount),
    sourceFile: 'actions:actions.csv', sourceRow,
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

function distFinding(report: AuditReport, exDate = EVENT_DATE) {
  const finding = report.findings.find((f) => f.category === 'DISTRIBUTION' && f.eventDate === exDate);
  expect(finding).toBeDefined();
  return finding!;
}

function splitFinding(report: AuditReport, exDate = EVENT_DATE) {
  const finding = report.findings.find((f) => f.category === 'SPLIT' && f.eventDate === exDate);
  expect(finding).toBeDefined();
  return finding!;
}

const SPLIT_ACTION = 'X,2026-03-10,stock_split,,4,1,EUR';
const ON_DATE_PRICES = [
  'X,2026-03-07,100,100,100,100,100,100,EUR',
  'X,2026-03-08,100,100,100,100,100,100,EUR',
  'X,2026-03-09,100,100,100,100,100,100,EUR',
  'X,2026-03-10,25,25,25,25,25,400,EUR',
  'X,2026-03-11,25,25,25,25,25,400,EUR',
  'X,2026-03-12,25,25,25,25,25,400,EUR',
  'X,2026-03-13,25,25,25,25,25,400,EUR',
  'X,not-a-date,50,50,50,50,50,200,EUR',
];

describe('R12 coordinator probes: D-01 zero-median self-consistency', () => {
  it('P1 recorded zero pre: ratio 0 presented with cannot-be-judged qualification, no contradiction', () => {
    const prices = [
      price('2026-03-07', 0, 2, undefined), price('2026-03-08', 0, 3, undefined),
      price('2026-03-09', 100, 4, undefined), price('2026-03-10', 50, 5, undefined),
      price('2026-03-11', 50, 6, undefined), price('2026-03-12', 50, 7, undefined),
    ];
    const report = coreReport(prices, [splitAction(2n, 1n, undefined)]);
    const finding = splitFinding(report);
    expect(finding.status).toBe('INDETERMINATE');
    expect(finding.hypothesis).toContain('window-median close ratio is 0');
    expect(finding.hypothesis).toContain('cannot be judged as a split factor');
    expect(finding.missingEvidence.join(' ')).toContain('not a usable price observation');
    expect(finding.missingEvidence.join(' ')).not.toContain('prevents computing');
  });

  it('P2 zero post check: ratio unavailable, symmetric cannot-be-judged wording', () => {
    const prices = [
      price('2026-03-07', 100, 2, undefined), price('2026-03-08', 100, 3, undefined),
      price('2026-03-09', 100, 4, undefined), price('2026-03-10', 0, 5, undefined),
      price('2026-03-11', 0, 6, undefined), price('2026-03-12', 50, 7, undefined),
    ];
    const report = coreReport(prices, [splitAction(2n, 1n, undefined)]);
    const finding = splitFinding(report);
    expect(finding.status).toBe('INDETERMINATE');
    expect(finding.hypothesis).toContain('window-median close ratio is unavailable');
    expect(finding.missingEvidence.join(' ')).toContain('zero post-split median close is not a usable price observation');
    expect(finding.missingEvidence.join(' ')).not.toContain('prevents computing');
  });

  it('P3 candidate: zero pre with no anchor does not present an unqualified expected post median of 0', () => {
    // Pre closes all zero: no jump anchor can form, so the standalone
    // check text surfaces. It must not present a derived expected post
    // median computed from a median declared unusable, without the
    // cannot-be-judged qualification the recorded text carries.
    const prices = [
      price('2026-03-07', 0, 2, undefined), price('2026-03-08', 0, 3, undefined),
      price('2026-03-09', 0, 4, undefined), price('2026-03-10', 50, 5, undefined),
      price('2026-03-11', 50, 6, undefined), price('2026-03-12', 50, 7, undefined),
    ];
    const report = coreReport(prices, [splitAction(2n, 1n, undefined)]);
    const finding = splitFinding(report);
    expect(finding.status).toBe('INDETERMINATE');
    expect(finding.hypothesis).not.toContain('expected post-split median close 0');
  });
});

describe('R12 coordinator probes: D-02 per-leg dating', () => {
  it('P4 two-leg merge dates each leg to its own day; combined ratio is a window result', async () => {
    const report = await workerReport([
      'X,2026-03-06,100,100,100,100,100,100,EUR',
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-11,50,50,50,50,50,200,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
      'X,2026-03-14,25,25,25,25,25,400,EUR',
      'X,2026-03-15,25,25,25,25,25,400,EUR',
    ], []);
    const finding = report.findings.find((f) => f.category === 'SPLIT')!;
    expect(finding.hypothesis).toContain('split-like ratio of 2 on 2026-03-11');
    expect(finding.hypothesis).toContain('further split-like ratio of 2 on 2026-03-12');
    expect(finding.hypothesis).toContain('combined window ratio of 4');
    expect(finding.hypothesis).not.toContain('ratio of 4 on');
  });

  it('P5 three-leg merge dates all three legs', async () => {
    const report = await workerReport([
      'X,2026-03-05,100,100,100,100,100,100,EUR',
      'X,2026-03-06,100,100,100,100,100,100,EUR',
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-11,50,50,50,50,50,200,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,10,10,10,10,10,1000,EUR',
      'X,2026-03-14,10,10,10,10,10,1000,EUR',
      'X,2026-03-15,10,10,10,10,10,1000,EUR',
      'X,2026-03-16,10,10,10,10,10,1000,EUR',
    ], []);
    const finding = report.findings.find((f) => f.category === 'SPLIT')!;
    expect(finding.hypothesis).toContain('split-like ratio of 2 on 2026-03-11');
    expect(finding.hypothesis).toContain('further split-like ratio of 2 on 2026-03-12');
    // R13 B-01 reclassifies 2.5 as neutral because it is 16.7% from candidate 3, outside the 8% tolerance.
    expect(finding.hypothesis).toContain('further close ratio of 2.5 on 2026-03-13');
    expect(finding.hypothesis).not.toContain('split-like ratio of 2.5');
    expect(finding.hypothesis).toContain('combined window ratio of 10');
    expect(finding.hypothesis).not.toContain('ratio of 10 on');
  });

  it('P6 legs product vs window-median ratio divergence stays coherent (median basis stated)', async () => {
    // Legs 100->50->25 (product 4) but the post window median drifts to
    // 20, so the window-median ratio is 5. The text must keep the two
    // quantities distinguishable: legs are single-day ratios, the
    // combined figure is the window-median ratio.
    const report = await workerReport([
      'X,2026-03-05,100,100,100,100,100,100,EUR',
      'X,2026-03-06,100,100,100,100,100,100,EUR',
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-11,50,50,50,50,50,200,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,20,20,20,20,20,400,EUR',
      'X,2026-03-14,20,20,20,20,20,400,EUR',
      'X,2026-03-15,20,20,20,20,20,400,EUR',
      'X,2026-03-16,20,20,20,20,20,400,EUR',
    ], []);
    const finding = report.findings.find((f) => f.category === 'SPLIT')!;
    expect(finding.hypothesis).toContain('combined window ratio of 5');
    const windowRatio = finding.supportingEvidence.find(
      (e) => e.formulaId === 'SPLIT.HYPOTHESIS.PRICE_RATIO',
    );
    expect(windowRatio?.explanation ?? '').toContain('median');
  });

  it('P7 currency-conflict-dated merge presents no leg ratios (unproven branch)', async () => {
    const report = await workerReport([
      'X,2026-03-06,100,100,100,100,100,100,EUR',
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-10,50,50,50,50,50,200,USD',
      'X,2026-03-11,25,25,25,25,25,400,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
    ], []);
    const finding = report.findings.find((f) => f.category === 'SPLIT')!;
    expect(finding.hypothesis).toContain('currency basis is unproven');
    expect(finding.hypothesis).not.toContain('split-like ratio of');
    expect(finding.hypothesis).toContain('first observed on trading day 2026-03-11');
  });
});

describe('R12 coordinator probes: D-07 empty-interval guard', () => {
  it('P8 possible-only gap on ex-date: first trading day proven, dropped row still named', async () => {
    const report = await workerReport(ON_DATE_PRICES, [SPLIT_ACTION]);
    const finding = splitFinding(report);
    const record = finding.supportingEvidence.find((e) => e.formulaId === 'SPLIT.ACTION_RECORD')!;
    expect(record.explanation).toContain('first trading day on or after the ex-date in the price data is 2026-03-10');
    expect(record.explanation).not.toContain('cannot be proven');
    const dropped = finding.counterEvidence.find((e) => e.formulaId.includes('DROPPED'));
    const named = (dropped?.rowRefs ?? []).some((r) => r.file === 'prices:prices.csv' && r.row === 9)
      || finding.missingEvidence.join(' ').includes('prices:prices.csv:9');
    expect(named).toBe(true);
  });

  it('P9 definite row dated exactly on ex-date with surviving ex-date row: first day still proven', async () => {
    const report = await workerReport([
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-10,25,25,25,bad,25,400,EUR',
      'X,2026-03-10,25,25,25,25,25,400,EUR',
      'X,2026-03-11,25,25,25,25,25,400,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
    ], [SPLIT_ACTION]);
    const finding = splitFinding(report);
    const record = finding.supportingEvidence.find((e) => e.formulaId === 'SPLIT.ACTION_RECORD')!;
    expect(record.explanation).toContain('first trading day on or after the ex-date in the price data is 2026-03-10');
    expect(record.explanation).not.toContain('cannot be proven');
  });

  it('P10 non-degenerate gap keeps the cannot-be-proven wording (control)', async () => {
    const report = await workerReport([
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-11,25,25,25,25,25,400,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
      'X,not-a-date,50,50,50,50,50,200,EUR',
    ], [SPLIT_ACTION]);
    const finding = splitFinding(report);
    const record = finding.supportingEvidence.find((e) => e.formulaId === 'SPLIT.ACTION_RECORD')!;
    expect(record.explanation).toContain('first surviving usable price row');
    expect(record.explanation).toContain('cannot be proven');
  });
});

describe('R12 coordinator probes: D-03 expected-median disclosure boundary', () => {
  const preOnly = [
    price('2026-03-07', 80, 2, undefined), price('2026-03-08', 100, 3, undefined),
    price('2026-03-09', 120, 4, undefined),
  ];

  it('P11 pre-only UNADJUSTED discloses the common-basis assumption', () => {
    const report = coreReport(preOnly, [splitAction(4n, 1n, undefined)]);
    const finding = splitFinding(report);
    expect(finding.hypothesis).toContain('expected post-split median close 25');
    expect(report.limitations.join(' ')).toContain(ASSUMPTION);
  });

  it('P12 pre-only SPLIT_ADJUSTED discloses the common-basis assumption', () => {
    const report = coreReport(preOnly, [splitAction(4n, 1n, undefined)], { ...CONFIG, priceBasis: 'SPLIT_ADJUSTED' });
    const finding = splitFinding(report);
    expect(finding.hypothesis).toContain('expected post-split median close 100');
    expect(report.limitations.join(' ')).toContain(ASSUMPTION);
  });

  it('P13 post-only presents no derived value and needs no disclosure (control)', () => {
    const postOnly = [
      price('2026-03-10', 25, 2, undefined), price('2026-03-11', 25, 3, undefined),
      price('2026-03-12', 25, 4, undefined),
    ];
    const report = coreReport(postOnly, [splitAction(4n, 1n, undefined)]);
    const finding = splitFinding(report);
    expect(finding.hypothesis).not.toContain('expected post-split median close');
    expect(report.limitations.join(' ')).not.toContain(ASSUMPTION);
  });

  it('P14 declared-currency pre-only needs no disclosure (control)', () => {
    const declared = preOnly.map((row) => ({ ...row, currency: 'EUR' }));
    const report = coreReport(declared, [splitAction(4n, 1n, 'EUR')]);
    const finding = splitFinding(report);
    expect(finding.hypothesis).toContain('expected post-split median close 25');
    expect(report.limitations.join(' ')).not.toContain(ASSUMPTION);
  });
});

describe('R12 coordinator probes: D-04 zero-row conflict naming', () => {
  it('P15 ordinary conflict reason names only participating rows', () => {
    const report = coreReport(
      [price('2026-03-09', 100, 2, 'EUR'), price('2026-03-10', 97, 3, 'EUR')],
      [
        action('cash_dividend', 2, 2, 'EUR'),
        action('cash_dividend', 1, 3, 'USD'),
        action('cash_dividend', 0, 4, 'GBP'),
      ],
    );
    const finding = distFinding(report);
    expect(finding.hypothesis).toContain('conflicting currencies');
    expect(finding.hypothesis).toContain('actions:actions.csv:2 (EUR)');
    expect(finding.hypothesis).toContain('actions:actions.csv:3 (USD)');
    expect(finding.hypothesis).not.toContain('GBP');
  });

  it('P16 joint interval: zero row excluded from every conflict channel', () => {
    const report = coreReport(
      [price('2026-03-09', 100, 2, 'EUR'), price('2026-03-13', 94, 3, 'EUR')],
      [
        action('cash_dividend', 2, 2, 'EUR', '2026-03-10'),
        action('cash_dividend', 1, 3, 'USD', '2026-03-11'),
        action('cash_dividend', 0, 4, 'GBP', '2026-03-11'),
      ],
    );
    for (const exDate of ['2026-03-10', '2026-03-11']) {
      const finding = distFinding(report, exDate);
      const allText = [
        finding.hypothesis,
        ...finding.supportingEvidence.map((e) => `${e.observed ?? ''} ${e.explanation}`),
        ...finding.counterEvidence.map((e) => `${e.observed ?? ''} ${e.explanation}`),
        ...finding.missingEvidence,
      ].join('\n');
      expect(allText).not.toContain('actions:actions.csv:4 (GBP)');
      expect(allText).not.toContain('(GBP)');
    }
  });
});

describe('R12 coordinator probes: D-05/D-06 gap wording', () => {
  it('P17 recorded gap uses surviving-row label, no single-day claim', async () => {
    const report = await workerReport([
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-10,50,50,50,bad,50,200,EUR',
      'X,2026-03-11,25,25,25,25,25,400,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
    ], [SPLIT_ACTION]);
    const finding = splitFinding(report);
    expect(finding.hypothesis).toContain('surviving-row ratio 4');
    expect(finding.hypothesis).not.toContain('single-day ratio');
  });

  it('P18 zero ratio plus gap: surviving-row label and cannot-be-judged qualification combine', () => {
    // Core layer: zero closes are dropped by Worker validation, so the
    // zero-median + gap combination is constructed at the core API with
    // a structured dropped price row dated on the ex-date.
    const report = runAudit(
      {
        prices: [
          price('2026-03-07', 0, 2, 'EUR'), price('2026-03-08', 0, 3, 'EUR'),
          price('2026-03-09', 100, 4, 'EUR'), price('2026-03-11', 50, 6, 'EUR'),
          price('2026-03-12', 50, 7, 'EUR'), price('2026-03-13', 50, 8, 'EUR'),
        ],
        actions: [splitAction(2n, 1n, 'EUR')],
        intraday: [],
        manifest: [],
        droppedPrices: [{
          role: 'prices', file: 'prices:prices.csv', row: 5, code: 'INVALID_NUMBER',
          symbol: 'X', date: '2026-03-10',
          reliableSymbol: true, reliableDate: true, reliableActionType: false,
        }],
      },
      CONFIG, [], { createdAt: '2026-01-01T00:00:00Z' },
    );
    const finding = splitFinding(report);
    expect(finding.hypothesis).toContain('surviving-row ratio');
    expect(finding.hypothesis).toContain('cannot be judged as a split factor');
    expect(finding.hypothesis).not.toContain('single-day ratio');
    expect(finding.missingEvidence.join(' ')).not.toContain('prevents computing');
  });

  it('P19 mixed gap single anchor: dual clauses and gap rows referenced', async () => {
    const report = await workerReport([
      'X,2026-03-06,100,100,100,100,100,100,EUR',
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-10,50,50,50,bad,50,200,EUR',
      'X,2026-03-11,25,25,25,25,25,400,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
      'X,not-a-date,50,50,50,50,50,200,EUR',
    ], []);
    const finding = report.findings.find((f) => f.category === 'SPLIT')!;
    const ratio = finding.supportingEvidence.find(
      (e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
    )!;
    expect(ratio.explanation).toContain('spanning dropped price data dated 2026-03-10');
    expect(ratio.explanation).toContain('may fall in this gap');
    expect(ratio.rowRefs.some((r) => r.file === 'prices:prices.csv' && r.row === 6)).toBe(true);
    expect(ratio.rowRefs.some((r) => r.file === 'prices:prices.csv' && r.row === 10)).toBe(true);
  });

  it('P20 single anchor without gap emits no SINGLE_DAY_RATIO evidence (control)', async () => {
    const report = await workerReport([
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-10,25,25,25,25,25,400,EUR',
      'X,2026-03-11,25,25,25,25,25,400,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
    ], []);
    const finding = report.findings.find((f) => f.category === 'SPLIT')!;
    expect(finding.supportingEvidence.some(
      (e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
    )).toBe(false);
    expect(finding.hypothesis).toContain('split-like ratio of 4 on 2026-03-10');
  });

  it('P21 mixed gap multi-anchor: first anchor dual clauses with merge note', async () => {
    const report = await workerReport([
      'X,2026-03-06,100,100,100,100,100,100,EUR',
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-10,50,50,50,bad,50,200,EUR',
      'X,2026-03-11,50,50,50,50,50,200,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
      'X,2026-03-14,25,25,25,25,25,400,EUR',
      'X,not-a-date,50,50,50,50,50,200,EUR',
    ], []);
    const finding = report.findings.find((f) => f.category === 'SPLIT')!;
    const ratios = finding.supportingEvidence.filter(
      (e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
    );
    expect(ratios.length).toBe(2);
    expect(ratios[0]!.explanation).toContain('spanning dropped price data dated 2026-03-10');
    expect(ratios[0]!.explanation).toContain('may fall in this gap');
    expect(ratios[0]!.explanation).toContain('Adjacent split-like jumps');
    expect(finding.hypothesis).toContain('split-like ratio of 2 on 2026-03-11');
    expect(finding.hypothesis).toContain('further split-like ratio of 2 on 2026-03-12');
  });

  it('P23 candidate (Astra C-01): single-anchor dated move uses the anchor ratio, not the window median', async () => {
    const report = await workerReport([
      'X,2026-03-06,100,100,100,100,100,100,EUR',
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,106,106,106,106,106,100,EUR',
      'X,2026-03-10,50,50,50,bad,50,200,EUR',
      'X,2026-03-11,25,25,25,25,25,400,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
      'X,2026-03-14,25,25,25,25,25,400,EUR',
    ], []);
    const finding = report.findings.find((f) => f.category === 'SPLIT')!;
    const anchor = finding.supportingEvidence.find(
      (e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
    )!;
    expect(anchor.observed).toBe('4.24');
    // The dated movement on 2026-03-11 is 106 -> 25 (ratio 4.24); the
    // hypothesis must not date the window-median ratio 4 as that move.
    expect(finding.hypothesis).not.toContain('ratio of 4 on 2026-03-11');
  });

  it('P24 candidate (C-01 scope): single-anchor dated move without a gap also uses the anchor ratio', async () => {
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
    const finding = report.findings.find((f) => f.category === 'SPLIT')!;
    expect(finding.hypothesis).not.toContain('ratio of 4 on 2026-03-10');
  });

  it('P25 candidate (Astra C-02): an unscored leg is not characterized as split-like', async () => {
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
    const finding = report.findings.find((f) => f.category === 'SPLIT')!;
    expect(finding.hypothesis).toContain('combined window ratio of 4');
    expect(finding.hypothesis).not.toContain('split-like ratio of 0.909');
  });

  it('P26 candidate (Astra C-03): recorded ratio spanning a pre-ex-date dropped row is not single-day', async () => {
    const report = await workerReport([
      'X,2026-03-06,100,100,100,100,100,100,EUR',
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,bad,100,100,EUR',
      'X,2026-03-10,25,25,25,25,25,400,EUR',
      'X,2026-03-11,25,25,25,25,25,400,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
    ], [SPLIT_ACTION]);
    const finding = splitFinding(report);
    const record = finding.supportingEvidence.find((e) => e.formulaId === 'SPLIT.ACTION_RECORD')!;
    expect(record.explanation).toContain('first trading day on or after the ex-date in the price data is 2026-03-10');
    // The anchor ratio is measured 2026-03-08 -> 2026-03-10 across the
    // dropped 2026-03-09 observation, so it is not a single-day ratio.
    expect(finding.hypothesis).not.toContain('single-day ratio');
  });

  it('P22 determinism: mixed-gap multi-anchor report serializes byte-identically twice', async () => {
    const prices = [
      'X,2026-03-06,100,100,100,100,100,100,EUR',
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-10,50,50,50,bad,50,200,EUR',
      'X,2026-03-11,50,50,50,50,50,200,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
      'X,not-a-date,50,50,50,50,50,200,EUR',
    ];
    const first = await workerReport(prices, []);
    const second = await workerReport(prices, []);
    // The Worker injects the wall clock as created_at; findings content
    // must be byte-identical apart from that injected timestamp.
    const stripClock = (text: string) => text.replace(/"created_at": "[^"]*"/, '"created_at": "T"');
    expect(stripClock(serializeReport(first))).toBe(stripClock(serializeReport(second)));
  });
});
