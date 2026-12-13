import { describe, expect, it } from 'vitest';
import Decimal from 'decimal.js';
import { checkDistributionEvents } from '../../src/core/distribution-audit';
import { checkSessions } from '../../src/core/session-audit';
import { runAudit } from '../../src/core/audit';
import { serializeReport } from '../../src/io/export';
import {
  DEFAULT_AUDIT_CONFIG, type AuditConfig, type CorporateAction,
  type DroppedRow, type IntradayBar, type PriceRow,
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

async function workerReport(prices: string[], actions: string[], intraday?: string[]) {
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
  if (intraday !== undefined) {
    files.push({
      role: 'intraday', fileName: 'intraday.csv',
      bytes: encoder.encode(['symbol,session_date,timestamp,session,open,high,low,close,volume', ...intraday].join('\n')).buffer,
    });
  }
  const responses: WorkerResponse[] = [];
  await handleAuditRequest({ type: 'AUDIT', requestId: 'r9', config: CONFIG, files }, (r) => responses.push(r));
  const result = responses.find((r) => r.type === 'RESULT');
  if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
  return result.report;
}

function corePrices(currency: string | null = 'EUR'): PriceRow[] {
  return ['2026-03-09', '2026-03-13'].map((date, index) => ({
    symbol: 'X', date, currency: currency ?? undefined,
    open: new Decimal(100), high: new Decimal(100), low: new Decimal(100), close: new Decimal(100),
    adjClose: new Decimal(index === 0 ? 98 : 100), volume: 1n,
    sourceFile: 'prices:prices.csv', sourceRow: index + 2,
  }));
}

function action(
  actionType: CorporateAction['actionType'], amount: number | undefined, sourceRow: number,
  currency: string | null = 'EUR', exDate = EVENT_DATE,
): CorporateAction {
  return {
    symbol: 'X', exDate, actionType, currency: currency ?? undefined,
    cashAmount: amount === undefined ? undefined : new Decimal(amount),
    sourceFile: 'actions:actions.csv', sourceRow,
  };
}

describe('R9 coordinator repro: candidate defects (failure = defect reproduced)', () => {
  it('F-01 merged-jump interior price row with undeclared currency gates the hypothesis', async () => {
    const closes = [100, 100, 100, 50, 25, 25, 25];
    const prices = closes.map((v, i) =>
      `X,2026-03-${String(i + 7).padStart(2, '0')},${v},${v},${v},${v},${v},${100 / v},${i === 3 ? '' : 'EUR'}`);
    const report = await workerReport(prices, []);
    const finding = report.findings.find((f) => f.category === 'SPLIT' && f.eventDate === EVENT_DATE)!;
    expect(finding.status).toBe('INDETERMINATE');
    expect(finding.code).toBeUndefined();
    const all = [...finding.supportingEvidence, ...finding.counterEvidence];
    expect(all.find((e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO')).toBeUndefined();
    expect(all.find((e) => e.formulaId === 'SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN')).toBeDefined();
  });

  it('F-01b merged-jump interior price row in USD gates the hypothesis', async () => {
    const closes = [100, 100, 100, 50, 25, 25, 25];
    const prices = closes.map((v, i) =>
      `X,2026-03-${String(i + 7).padStart(2, '0')},${v},${v},${v},${v},${v},${100 / v},${i === 3 ? 'USD' : 'EUR'}`);
    const report = await workerReport(prices, []);
    const finding = report.findings.find((f) => f.category === 'SPLIT' && f.eventDate === EVENT_DATE)!;
    expect(finding.status).toBe('INDETERMINATE');
    expect(finding.code).toBeUndefined();
    const all = [...finding.supportingEvidence, ...finding.counterEvidence];
    expect(all.find((e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO')).toBeUndefined();
  });

  it('F-02 an undeclared-currency ROC row does not void the TOTAL amount (no dependency)', () => {
    const check = checkDistributionEvents(corePrices(), [
      action('cash_dividend', 2, 2), action('return_of_capital', 3, 3 , null),
    ], CONFIG)[0]!;
    const total = check.interpretations.find((i) => i.kind === 'TOTAL')!;
    expect(total.distributionAmount?.toString()).toBe('2');
    expect(check.categoryPresentations.returnOfCapital).toBe('undeclared 3');
  });

  it('F-02b an undeclared-currency unknown-distribution row does not void the TOTAL amount', () => {
    const check = checkDistributionEvents(corePrices(), [
      action('cash_dividend', 2, 2), action('unknown_cash_distribution', 3, 3 , null),
    ], CONFIG)[0]!;
    const total = check.interpretations.find((i) => i.kind === 'TOTAL')!;
    expect(total.distributionAmount?.toString()).toBe('2');
    const counted = check.interpretations.find((i) => i.kind === 'UNKNOWN_COUNTED')!;
    expect(counted.distributionAmount).toBeUndefined();
  });

  it('F-03 a zero capital-gain amount is currency-invariant for subtraction', () => {
    const check = checkDistributionEvents(corePrices(), [
      action('cash_dividend', 2, 2), action('capital_gain_distribution', 0, 3 , null),
    ], CONFIG)[0]!;
    expect(check.ordinaryComputable).toBe(true);
    expect(check.ordinaryAmount.toString()).toBe('2');
  });

  it('F-04 the all-undeclared common-basis assumption is disclosed in the report', async () => {
    const prices = [
      'X,2026-03-09,100,100,100,100,98,1,',
      'X,2026-03-13,100,100,100,100,100,1,',
    ];
    const report = await workerReport(prices, [
      'X,2026-03-10,cash_dividend,2,,,',
      'X,2026-03-10,capital_gain_distribution,1,,,',
    ]);
    const finding = report.findings.find((f) => f.category === 'DISTRIBUTION')!;
    expect(finding.status).toBe('CONSISTENT');
    const disclosure = [...report.limitations, ...finding.missingEvidence].join(' ');
    expect(disclosure).toMatch(/undeclared currenc|common.*currency basis|currency.*assum/i);
  });

  it('F-05 a single dropped intraday row uses singular wording in session evidence', () => {
    const daily: PriceRow = {
      symbol: 'SYNTH', date: EVENT_DATE, open: new Decimal(100), high: new Decimal(103),
      low: new Decimal(99), close: new Decimal(102), adjClose: new Decimal(102), volume: 50000n,
      currency: 'USD', sourceFile: 'prices.csv', sourceRow: 2,
    };
    const bar: IntradayBar = {
      symbol: 'SYNTH', sessionDate: EVENT_DATE, timestamp: '2026-03-10T15:30:00-04:00',
      session: 'regular', open: new Decimal(101), high: new Decimal(103), low: new Decimal(100),
      close: new Decimal(102), volume: 50000n, sourceFile: 'intraday.csv', sourceRow: 2,
    };
    const dropped = {
      role: 'intraday', file: 'intraday:intraday.csv', row: 3, code: 'INVALID_NUMBER',
      symbol: 'SYNTH', sessionDate: EVENT_DATE,
      reliableSymbol: true, reliableDate: true, reliableActionType: false,
    } as unknown as DroppedRow;
    const check = checkSessions([daily], [bar], CONFIG, [dropped])[0]!;
    const text = [...check.supportingEvidence, ...check.counterEvidence]
      .map((e) => `${e.observed} ${e.explanation}`).join(' ') + check.missingEvidence.join(' ');
    expect(text).not.toMatch(/1 (dropped )?intraday row\(s\)[^.]*were dropped/);
    expect(text).not.toMatch(/1 (dropped )?daily price row\(s\)[^.]*were dropped/);
  });

  it('F-06 an unproven-currency hypothesis does not presuppose a suspected split', async () => {
    const dates = ['2026-03-05', '2026-03-06', '2026-03-09', EVENT_DATE, '2026-03-11', '2026-03-12'];
    const prices = dates.map((date, i) => {
      const close = i < 3 ? 100 : 50;
      return `X,${date},${close},${close},${close},${close},${close},${i < 3 ? 1 : 2},${i === 1 ? '' : 'EUR'}`;
    });
    const report = await workerReport(prices, []);
    const finding = report.findings.find((f) => f.category === 'SPLIT' && f.eventDate === EVENT_DATE)!;
    expect(finding.status).toBe('INDETERMINATE');
    expect(finding.missingEvidence.join(' ')).not.toContain('suspected split');
  });
});

describe('R9 coordinator controls (expected to pass)', () => {
  it('C1 undeclared prices gate the comparison but keep the internal subtraction', () => {
    const check = checkDistributionEvents(corePrices(null), [
      action('cash_dividend', 2, 2), action('capital_gain_distribution', 1, 3),
    ], CONFIG)[0]!;
    expect(check.conclusion).toBe('INDETERMINATE');
    expect(check.ordinaryComputable).toBe(true);
    expect(check.ordinaryAmount.toString()).toBe('1');
    expect(check.missingEvidence.join(' ')).toMatch(/price row\(s\) prices:prices\.csv:2/);
  });

  it('C2 internally comparable EUR amounts vs USD prices prove the contradiction only', () => {
    const check = checkDistributionEvents(corePrices('USD'), [
      action('cash_dividend', 2, 2), action('capital_gain_distribution', 3, 3),
    ], CONFIG)[0]!;
    expect(check.conclusion).toBe('INDETERMINATE');
    expect(check.counterEvidence.map((e) => e.formulaId)).toContain('DIST.FIELD_SEMANTICS_CONTRADICTION');
    expect(check.interpretations.every((i) => i.theoreticalMultiplier === undefined)).toBe(true);
  });

  it('C3 a symbol-unreliable row reliably dated in-interval retains this-date amounts', () => {
    const split: CorporateAction = {
      ...action('stock_split', undefined, 7), splitNum: 2n, splitDen: 1n,
    };
    const dropped = {
      role: 'actions', file: 'actions:actions.csv', row: 8, code: 'UNKNOWN_ACTION_TYPE',
      exDate: '2026-03-11', reliableSymbol: false, reliableDate: true, reliableActionType: false,
    } as unknown as DroppedRow;
    const check = checkDistributionEvents(corePrices(), [
      action('cash_dividend', 2, 2), split,
    ], CONFIG, [dropped])[0]!;
    expect(check.interpretations.find((i) => i.kind === 'TOTAL')?.distributionAmount?.toString()).toBe('2');
    expect(check.interpretations.every((i) => i.theoreticalMultiplier === undefined)).toBe(true);
    const record = check.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
    expect(record.observed).not.toContain('usable records only');
  });

  it('C4 serialization is byte-identical across runs with mixed-currency breakdowns', () => {
    const input = {
      prices: corePrices(),
      actions: [
        action('cash_dividend', 2, 2, 'USD'), action('cash_dividend', 3, 3, 'EUR'),
        action('cash_dividend', 1, 4 , null), action('return_of_capital', 5, 5, 'USD'),
      ],
      intraday: [], manifest: [],
    };
    const a = serializeReport(runAudit(input, CONFIG, [], { createdAt: '2026-01-01T00:00:00Z' }));
    const b = serializeReport(runAudit(input, CONFIG, [], { createdAt: '2026-01-01T00:00:00Z' }));
    expect(a).toBe(b);
    expect(a).toContain('EUR 3 + USD 2 + undeclared 1');
  });

  it('C5 a reliable cash dropped row does not make the stripped factor unknown', () => {
    const split: CorporateAction = {
      ...action('stock_split', undefined, 7), splitNum: 2n, splitDen: 1n,
    };
    const dropped = {
      role: 'actions', file: 'actions:actions.csv', row: 8, code: 'INVALID_NUMBER',
      symbol: 'X', exDate: EVENT_DATE, actionType: 'cash_dividend',
      reliableSymbol: true, reliableDate: true, reliableActionType: true,
    } as unknown as DroppedRow;
    const check = checkDistributionEvents(corePrices(), [
      action('cash_dividend', 2, 2), split,
    ], CONFIG, [dropped])[0]!;
    expect(check.mDistribution?.toString()).toBe('1.96');
    const stripped = check.supportingEvidence.find((e) => e.formulaId === 'DIST.SPLIT_FACTOR_STRIPPED')!;
    expect(stripped.observed).toBe('1.96');
  });

  it('C6 a missing ROC amount retains the TOTAL amount but withholds the multiplier', () => {
    const check = checkDistributionEvents(corePrices(), [
      action('cash_dividend', 2, 2), action('return_of_capital', undefined, 3),
    ], CONFIG)[0]!;
    const total = check.interpretations.find((i) => i.kind === 'TOTAL')!;
    expect(total.distributionAmount?.toString()).toBe('2');
    expect(total.theoreticalMultiplier).toBeUndefined();
    expect(check.categoryPresentations.returnOfCapital).toBe('unknown');
  });
});
