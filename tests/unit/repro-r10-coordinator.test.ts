import { describe, expect, it } from 'vitest';
import Decimal from 'decimal.js';
import { checkDistributionEvents } from '../../src/core/distribution-audit';
import { checkSplitEvent } from '../../src/core/split-audit';
import { runAudit } from '../../src/core/audit';
import { serializeReport } from '../../src/io/export';
import {
  DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction,
  type DroppedRow, type PriceRow,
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

async function workerReport(prices: string[], actions: string[]) {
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
  await handleAuditRequest({ type: 'AUDIT', requestId: 'r10', config: CONFIG, files }, (r) => responses.push(r));
  const result = responses.find((r) => r.type === 'RESULT');
  if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
  return result.report;
}

function price(date: string, close: number, sourceRow: number, currency: string | undefined, adjClose?: number): PriceRow {
  const value = new Decimal(close);
  return {
    symbol: 'X', date, currency, open: value, high: value, low: value, close: value,
    adjClose: new Decimal(adjClose ?? close), volume: 100n,
    sourceFile: 'prices:prices.csv', sourceRow,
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

const splitPrices = (exDateRow: string) => [
  'X,2026-03-07,100,100,100,100,100,100,EUR',
  'X,2026-03-08,100,100,100,100,100,100,EUR',
  'X,2026-03-09,100,100,100,100,100,100,EUR',
  exDateRow,
  'X,2026-03-11,25,25,25,25,25,400,EUR',
  'X,2026-03-12,25,25,25,25,25,400,EUR',
  'X,2026-03-13,25,25,25,25,25,400,EUR',
];
const splitActionLine = 'X,2026-03-10,stock_split,,4,1,EUR';

describe('R10 coordinator repro: candidate defects (failure = defect reproduced)', () => {
  it('E-01a recorded split ACTION_RECORD qualifies the first trading day after a currency-conflict drop', async () => {
    const report = await workerReport(
      splitPrices('X,2026-03-10,50,50,50,50,50,200,USD'), [splitActionLine],
    );
    const finding = report.findings.find((f) => f.category === 'SPLIT' && f.eventDate === EVENT_DATE)!;
    expect(finding.status).toBe('INDETERMINATE');
    const record = finding.supportingEvidence.find((e) => e.formulaId === 'SPLIT.ACTION_RECORD')!;
    // The supplied price data contains a March 10 observation; the evidence
    // must not call March 11 the first trading day in the price data.
    expect(record.explanation).not.toContain('first trading day on or after the ex-date in the price data is 2026-03-11');
    expect(record.explanation).toMatch(/surviving|usable|dropped/);
  });

  it('E-01b recorded split ACTION_RECORD qualifies the first trading day after a bad-numeric drop', async () => {
    const report = await workerReport(
      splitPrices('X,2026-03-10,50,50,50,bad,50,200,EUR'), [splitActionLine],
    );
    const finding = report.findings.find((f) => f.category === 'SPLIT' && f.eventDate === EVENT_DATE)!;
    const record = finding.supportingEvidence.find((e) => e.formulaId === 'SPLIT.ACTION_RECORD')!;
    expect(record.explanation).not.toContain('first trading day on or after the ex-date in the price data is 2026-03-11');
    expect(record.explanation).toMatch(/surviving|usable|dropped/);
  });

  it('E-02 a joint finding names the sibling unknown category instead of claiming completeness', async () => {
    const report = await workerReport(
      ['X,2026-03-09,100,100,100,100,98,100,EUR', 'X,2026-03-13,100,100,100,100,100,100,EUR'],
      ['X,2026-03-10,cash_dividend,2,,,EUR', 'X,2026-03-11,unknown_cash_distribution,1,,,EUR'],
    );
    const finding = distFinding(report);
    expect(finding.status).toBe('INDETERMINATE');
    expect(finding.missingEvidence.join(' ')).not.toContain('declarations are complete');
    expect(finding.missingEvidence.join(' ')).toMatch(/unknown/);
    expect(finding.missingEvidence.join(' ')).toContain('2026-03-11');
  });

  it('E-03 a displayed joint per-event multiplier discloses the common-basis assumption', () => {
    const prices = [price('2026-03-09', 100, 2, undefined, 98), price('2026-03-13', 100, 3, undefined)];
    const report = coreReport(prices, [
      action('cash_dividend', 2, 2, undefined),
      action('cash_dividend', undefined, 3, undefined, '2026-03-11'),
    ]);
    const finding = distFinding(report);
    expect(JSON.stringify(finding)).toContain('multiplier=0.98');
    const disclosed = report.limitations.join(' ').includes(ASSUMPTION)
      || finding.missingEvidence.join(' ').includes('common currency basis');
    expect(disclosed).toBe(true);
  });

  it('E-03b a displayed joint per-event D under UNKNOWN semantics discloses the assumption', () => {
    const config = { ...CONFIG, dividendsFieldSemantics: 'UNKNOWN' as const };
    const prices = [price('2026-03-09', 100, 2, undefined, 98), price('2026-03-13', 100, 3, undefined)];
    const report = coreReport(prices, [
      action('cash_dividend', 2, 2, undefined),
      action('capital_gain_distribution', 1, 3, undefined),
      action('cash_dividend', undefined, 4, undefined, '2026-03-11'),
    ], config);
    const finding = distFinding(report);
    expect(JSON.stringify(finding)).toContain('2026-03-10: D=3');
    const disclosed = report.limitations.join(' ').includes(ASSUMPTION)
      || finding.missingEvidence.join(' ').includes('common currency basis');
    expect(disclosed).toBe(true);
  });

  it('E-04 a declared currency conflict identifies the conflicting rows', () => {
    const eurPrices = [price('2026-03-09', 100, 2, 'EUR', 98), price('2026-03-13', 100, 3, 'EUR')];
    const usdEndpoint = [price('2026-03-09', 100, 2, 'EUR', 98), price('2026-03-13', 100, 3, 'USD')];
    const a = distFinding(coreReport(eurPrices, [action('cash_dividend', 2, 2, 'USD')]));
    const b = distFinding(coreReport(usdEndpoint, [action('cash_dividend', 2, 2, 'EUR')]));
    // Audit A: the USD participant is the action row; audit B: the endpoint price.
    expect(a.missingEvidence.join(' ')).toContain('actions:actions.csv:2');
    expect(b.missingEvidence.join(' ')).toContain('prices:prices.csv:3');
    expect(a.missingEvidence.join(' ')).toContain('USD');
    expect(b.missingEvidence.join(' ')).toContain('USD');
  });

  it('X-01 two undeclared cash rows are not summed into a proven undeclared subtotal', () => {
    const prices = [price('2026-03-09', 100, 2, 'EUR', 98), price('2026-03-13', 100, 3, 'EUR')];
    const report = coreReport(prices, [
      action('cash_dividend', 2, 2, 'EUR'),
      action('cash_dividend', 1, 3, undefined),
      action('cash_dividend', 1, 4, undefined),
    ]);
    const finding = distFinding(report);
    expect(finding.status).toBe('INDETERMINATE');
    const record = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
    // Two rows with undeclared currency are not a proven same-currency group;
    // presenting their sum as "undeclared 2" states an unproven total.
    expect(record.observed).not.toContain('undeclared 2');
  });

  it('X-02 a zero pre-split median still discloses common-basis reliance (core API)', () => {
    const prices = [
      price('2026-03-07', 0, 2, undefined), price('2026-03-08', 0, 3, undefined),
      price('2026-03-09', 100, 4, undefined), price('2026-03-10', 50, 5, undefined),
      price('2026-03-11', 50, 6, undefined), price('2026-03-12', 50, 7, undefined),
    ];
    const split: CorporateAction = {
      symbol: 'X', exDate: EVENT_DATE, actionType: 'stock_split', splitNum: 2n, splitDen: 1n,
      sourceFile: 'actions:actions.csv', sourceRow: 2,
    };
    const check = checkSplitEvent(prices, split, CONFIG);
    expect(check.expectedPostClose).toBeUndefined();
    expect(check.price.observedRatio).toBeUndefined();
    const report = coreReport(prices, [split]);
    const finding = report.findings.find((f) => f.category === 'SPLIT')!;
    // The hypothesis presents the median ratio computed from the undeclared
    // window rows, so the report must disclose the common-basis assumption.
    expect(finding.hypothesis).toContain('window-median close ratio is 0');
    const disclosed = report.limitations.join(' ').includes(ASSUMPTION)
      || finding.missingEvidence.join(' ').includes('common currency basis');
    expect(disclosed).toBe(true);
  });

  it('X-03 a merged single-day ratio spanning a dropped-row gap does not claim a single day', async () => {
    const prices = [
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-10,50,50,50,bad,50,200,EUR',
      'X,2026-03-11,50,50,50,50,50,200,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
      'X,2026-03-14,25,25,25,25,25,400,EUR',
    ];
    const report = await workerReport(prices, []);
    const finding = report.findings.find((f) => f.category === 'SPLIT')!;
    const singleDay = finding.supportingEvidence.filter((e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO');
    expect(singleDay.length).toBeGreaterThan(0);
    // The first ratio spans March 9 -> March 11 across the dropped March 10
    // row; calling it a single-day ratio without qualification overstates it.
    const gapRatio = singleDay.find((e) => e.explanation.includes('2026-03-11'))!;
    expect(gapRatio.explanation).toMatch(/dropped|gap|surviving/);
  });
});

describe('R10 coordinator controls (expected to pass)', () => {
  it('C1 Worker conflict interior drop gates the merged hypothesis and dates the event to the drop', async () => {
    const report = await workerReport(
      splitPrices('X,2026-03-10,50,50,50,50,50,200,USD'), [],
    );
    const finding = report.findings.find((f) => f.category === 'SPLIT')!;
    expect(finding.status).toBe('INDETERMINATE');
    expect(finding.eventDate).toBe('2026-03-10');
    expect(finding.hypothesis).toContain('first observed on trading day 2026-03-11');
    expect(JSON.stringify(finding)).toContain('CURRENCY_CONFLICT');
    expect(finding.supportingEvidence.some((e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO')).toBe(false);
  });

  it('C2 a sibling proven-negative contradiction is named in the joint evidence', () => {
    const prices = [price('2026-03-09', 100, 2, 'EUR', 98), price('2026-03-13', 100, 3, 'EUR')];
    const report = coreReport(prices, [
      action('cash_dividend', 2, 2, 'EUR'),
      action('cash_dividend', 2, 3, 'EUR', '2026-03-11'),
      action('capital_gain_distribution', 3, 4, 'EUR', '2026-03-11'),
    ]);
    const finding = distFinding(report);
    expect(finding.status).toBe('INDETERMINATE');
    const joint = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.INTERVAL_JOINT')!;
    expect(joint.explanation).toContain('negated for ex-date 2026-03-11');
    const sibling = distFinding(report, '2026-03-11');
    expect(sibling.counterEvidence.some((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')).toBe(true);
  });

  it('C3 a currency-conflict price drop inside the distribution interval downgrades and is named', async () => {
    const report = await workerReport(
      [
        'X,2026-03-09,100,100,100,100,98,100,EUR',
        'X,2026-03-10,100,100,100,100,100,100,USD',
        'X,2026-03-13,100,100,100,100,100,100,EUR',
      ],
      ['X,2026-03-10,cash_dividend,2,,,EUR'],
    );
    const finding = distFinding(report);
    expect(finding.status).toBe('INDETERMINATE');
    expect(finding.missingEvidence.join(' ')).toContain('CURRENCY_CONFLICT');
    expect(finding.counterEvidence.some((e) => e.formulaId === 'DIST.DROPPED_PRICE_ROW')).toBe(true);
  });

  it('C4 a reliably typed split dropped for a bad ratio makes the stripped factor unknown', () => {
    const prices = [price('2026-03-09', 100, 2, 'EUR', 49), price('2026-03-13', 50, 3, 'EUR', 50)];
    const droppedSplit: DroppedRow = {
      role: 'actions', file: 'actions:actions.csv', row: 3, code: 'INVALID_SPLIT_RATIO',
      symbol: 'X', exDate: EVENT_DATE, actionType: 'stock_split',
      reliableSymbol: true, reliableDate: true, reliableActionType: true,
    };
    const checks = checkDistributionEvents(
      prices, [action('cash_dividend', 2, 2, 'EUR')], CONFIG, [droppedSplit], [],
    );
    expect(checks).toHaveLength(1);
    expect(checks[0]!.mDistribution).toBeUndefined();
    expect(checks[0]!.missingEvidence.join(' ')).toContain('split factor is unknown');
    expect(checks[0]!.conclusion).toBe('INDETERMINATE');
  });

  it('C5 an all-undeclared CONSISTENT distribution discloses the assumption and qualifies completeness', () => {
    const prices = [price('2026-03-09', 100, 2, undefined, 98), price('2026-03-13', 100, 3, undefined)];
    const report = coreReport(prices, [action('cash_dividend', 2, 2, undefined)]);
    const finding = distFinding(report);
    expect(finding.status).toBe('CONSISTENT');
    expect(report.limitations.join(' ')).toContain(ASSUMPTION);
    expect(finding.missingEvidence.join(' ')).toContain('complete apart from currency declarations');
  });

  it('C6 serialization is byte-identical across runs on the joint-unknown scenario', () => {
    const prices = [price('2026-03-09', 100, 2, 'EUR', 98), price('2026-03-13', 100, 3, 'EUR')];
    const actions = [
      action('cash_dividend', 2, 2, 'EUR'),
      action('unknown_cash_distribution', 1, 3, 'EUR', '2026-03-11'),
    ];
    const a = serializeReport(coreReport(prices, actions));
    const b = serializeReport(coreReport(prices, actions));
    expect(a).toBe(b);
  });
});
