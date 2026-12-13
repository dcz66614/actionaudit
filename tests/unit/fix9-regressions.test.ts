import { describe, expect, it } from 'vitest';
import Decimal from 'decimal.js';
import { runAudit } from '../../src/core/audit';
import { checkDistributionEvents } from '../../src/core/distribution-audit';
import {
  DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditInput, type AuditReport, type CorporateAction,
  type DroppedRow, type IntradayBar, type PriceRow,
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

async function workerReport(prices: PriceRow[], actionLines: string[] = []) {
  const encoder = new TextEncoder();
  const responses: WorkerResponse[] = [];
  await handleAuditRequest({
    type: 'AUDIT', requestId: 'fix9-currency', config: CONFIG,
    files: [
      {
        role: 'prices', fileName: 'prices.csv',
        bytes: encoder.encode([
          'symbol,date,open,high,low,close,adj_close,volume,currency',
          ...prices.map((p) => [p.symbol, p.date, p.open, p.high, p.low, p.close, p.adjClose, p.volume, p.currency].join(',')),
        ].join('\n')).buffer,
      },
      {
        role: 'actions', fileName: 'actions.csv',
        bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actionLines].join('\n')).buffer,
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
    symbol: 'X', date, currency, open: value, high: value, low: value, close: value, adjClose: value,
    volume: BigInt(100 / close), sourceFile: 'prices:prices.csv', sourceRow,
  };
}

function mergedPrices(interiorCurrency: string | undefined): PriceRow[] {
  return [100, 100, 100, 50, 25, 25, 25].map((close, index) =>
    price(`2026-03-${String(index + 7).padStart(2, '0')}`, close, index + 2, index === 3 ? interiorCurrency : 'EUR'));
}

function splitFinding(report: AuditReport) {
  const findings = report.findings.filter((finding) => finding.category === 'SPLIT' && finding.eventDate === EVENT_DATE);
  expect(findings).toHaveLength(1);
  return findings[0]!;
}

function corePrices(): PriceRow[] {
  return [
    { ...price('2026-03-09', 100, 2, 'EUR'), adjClose: new Decimal(98) },
    price('2026-03-13', 100, 3, 'EUR'),
  ];
}

function action(
  actionType: CorporateAction['actionType'], amount: number, sourceRow: number, currency: string | undefined,
): CorporateAction {
  return {
    symbol: 'X', exDate: EVENT_DATE, actionType, currency, cashAmount: new Decimal(amount),
    sourceFile: 'actions:actions.csv', sourceRow,
  };
}

describe('fix9-1 merged split window currency basis', () => {
  it.each([
    { currency: undefined, label: 'undeclared' },
    { currency: 'USD', label: 'USD' },
  ])('withholds both ratios when the interior price row is $label', async ({ currency, label }) => {
    const prices = mergedPrices(currency);
    // Worker validation drops declared currency conflicts before the split audit.
    const report = currency === undefined
      ? await workerReport(prices)
      : runAudit({ prices, actions: [], intraday: [], manifest: [] }, CONFIG, [], { createdAt: '2026-01-01T00:00:00Z' });
    const finding = splitFinding(report);
    const evidence = [...finding.supportingEvidence, ...finding.counterEvidence];

    expect(finding.status).toBe('INDETERMINATE');
    expect(finding.code).toBeUndefined();
    const formulaIds = evidence.map(({ formulaId }) => formulaId);
    expect(formulaIds).not.toContain('SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO');
    expect(formulaIds).not.toContain('SPLIT.HYPOTHESIS.PRICE_RATIO');
    const blocker = evidence.find(({ formulaId }) => formulaId === 'SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN');
    expect(blocker?.observed).toContain(`prices:prices.csv:5 (${label})`);
    expect(blocker?.rowRefs).toContainEqual({ file: 'prices:prices.csv', row: 5 });
  });

  it('gates the hypothesis through the Worker when validation drops the USD interior row', async () => {
    const finding = splitFinding(await workerReport(mergedPrices('USD')));
    const evidence = [...finding.supportingEvidence, ...finding.counterEvidence];

    expect(finding.status).toBe('INDETERMINATE');
    expect(finding.code).toBeUndefined();
    const formulaIds = evidence.map(({ formulaId }) => formulaId);
    expect(formulaIds).not.toContain('SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO');
    expect(formulaIds).not.toContain('SPLIT.HYPOTHESIS.PRICE_RATIO');
    const blocker = evidence.find(({ formulaId }) => formulaId === 'SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN');
    expect(blocker?.observed).toContain('prices:prices.csv:5 (dropped before the audit: CURRENCY_CONFLICT)');
    expect(blocker?.rowRefs).toContainEqual({ file: 'prices:prices.csv', row: 5 });
    expect(finding.hypothesis).toContain('first observed on trading day 2026-03-11');
  });

  it('gates a recorded split window when validation drops a conflicting post row', async () => {
    const prices = [
      price('2026-03-07', 100, 2, 'EUR'), price('2026-03-08', 100, 3, 'EUR'),
      price('2026-03-09', 100, 4, 'EUR'), price('2026-03-10', 50, 5, 'EUR'),
      price('2026-03-11', 50, 6, 'USD'), price('2026-03-12', 50, 7, 'EUR'),
    ];
    const finding = splitFinding(await workerReport(prices, ['X,2026-03-10,stock_split,,2,1,EUR']));
    const evidence = [...finding.supportingEvidence, ...finding.counterEvidence];

    expect(finding.status).toBe('INDETERMINATE');
    expect(evidence.map(({ formulaId }) => formulaId)).not.toContain('SPLIT.PRICE_FACTOR');
    const blocker = evidence.find(({ formulaId }) => formulaId === 'SPLIT.CURRENCY_BASIS_UNPROVEN');
    expect(blocker?.observed).toContain('prices:prices.csv:6 (dropped before the audit: CURRENCY_CONFLICT)');
  });

  it('reports both single-day ratios for a merged window in EUR', async () => {
    const finding = splitFinding(await workerReport(mergedPrices('EUR')));

    expect(finding.status).toBe('SUSPECTED_ANOMALY');
    expect(finding.code).toBe('SPLIT_LIKE_JUMP_NO_RECORD');
    expect(finding.supportingEvidence.filter(({ formulaId }) => formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO')
      .map(({ observed }) => observed)).toEqual(['2', '2']);
    expect(finding.supportingEvidence.find(({ formulaId }) => formulaId === 'SPLIT.HYPOTHESIS.PRICE_RATIO')
      ?.observed).toBe('4');
  });
});

describe('fix9-1 distribution interpretation currency dependencies', () => {
  it.each([
    { currency: undefined, label: 'undeclared', presentation: 'undeclared 3' },
    { currency: 'USD', label: 'USD', presentation: '3' },
  ])('retains TOTAL and withholds multipliers when the ROC currency is $label', ({ currency, presentation }) => {
    const [check] = checkDistributionEvents(corePrices(), [
      action('cash_dividend', 2, 2, 'EUR'), action('return_of_capital', 3, 3, currency),
    ], CONFIG);
    const total = check!.interpretations.find(({ kind }) => kind === 'TOTAL');

    expect(total?.distributionAmount?.toString()).toBe('2');
    expect(check!.categoryPresentations.returnOfCapital).toBe(presentation);
    expect(check!.interpretations.map(({ theoreticalMultiplier }) => theoreticalMultiplier))
      .toEqual([undefined, undefined, undefined, undefined]);
    expect(check!.conclusion).toBe('INDETERMINATE');
  });

  it('retains TOTAL and withholds UNKNOWN_COUNTED with an undeclared unknown cash distribution', () => {
    const [check] = checkDistributionEvents(corePrices(), [
      action('cash_dividend', 2, 2, 'EUR'), action('unknown_cash_distribution', 3, 3, undefined),
    ], CONFIG);
    const total = check!.interpretations.find(({ kind }) => kind === 'TOTAL');
    const unknownCounted = check!.interpretations.find(({ kind }) => kind === 'UNKNOWN_COUNTED');

    expect(total?.distributionAmount?.toString()).toBe('2');
    expect(unknownCounted).toBeDefined();
    expect(unknownCounted?.distributionAmount).toBeUndefined();
  });

  it('withholds TOTAL when the cash dividend currency is undeclared', () => {
    const [check] = checkDistributionEvents(corePrices(), [
      action('cash_dividend', 2, 2, undefined), action('return_of_capital', 3, 3, 'EUR'),
    ], CONFIG);
    const total = check!.interpretations.find(({ kind }) => kind === 'TOTAL');

    expect(total).toBeDefined();
    expect(total?.distributionAmount).toBeUndefined();
  });
});

function coreReport(input: Partial<AuditInput>): AuditReport {
  return runAudit(
    { prices: [], actions: [], intraday: [], manifest: [], ...input },
    CONFIG, [], { createdAt: '2026-01-01T00:00:00Z' },
  );
}

const currencyAssumption = 'the audit assumes a common currency basis for those rows';

describe('fix9-2 F-04 common currency basis disclosure', () => {
  it.each([
    { currency: undefined, assumed: true },
    { currency: 'EUR', assumed: false },
  ])('sets disclosure to $assumed for a consistent distribution with currency $currency', ({ currency, assumed }) => {
    const report = coreReport({
      prices: corePrices().map((row) => ({ ...row, currency })),
      actions: [action('cash_dividend', 2, 2, currency), action('capital_gain_distribution', 1, 3, currency)],
    });
    const finding = report.findings.find(({ category }) => category === 'DISTRIBUTION')!;
    expect(finding.status).toBe('CONSISTENT');
    expect(report.limitations.filter((limitation) => limitation.includes(currencyAssumption)))
      .toHaveLength(assumed ? 1 : 0);
    expect(finding.missingEvidence).toEqual([
      assumed
        ? 'The distribution inputs and semantics declarations are complete apart from currency declarations: '
          + 'no currency is declared for the compared rows, so this check assumes a common currency basis.'
        : 'The distribution inputs and semantics declarations are complete.',
    ]);
  });

  it.each([true, false])('discloses an all-undeclared split window with a judged ratio (recorded: %s)', (recorded) => {
    const report = coreReport({
      prices: [100, 100, 100, 50, 50, 50].map((close, i) =>
        price(`2026-03-${String(i + 7).padStart(2, '0')}`, close, i + 2, undefined)),
      actions: recorded ? [{
        symbol: 'X', exDate: EVENT_DATE, actionType: 'stock_split', splitNum: 2n, splitDen: 1n,
        sourceFile: 'actions:actions.csv', sourceRow: 2,
      }] : [],
    });
    const finding = splitFinding(report);
    expect(report.limitations.filter((limitation) => limitation.includes(currencyAssumption))).toHaveLength(1);
    expect(finding.supportingEvidence).toContainEqual(expect.objectContaining({
      formulaId: recorded ? 'SPLIT.PRICE_FACTOR' : 'SPLIT.HYPOTHESIS.PRICE_RATIO', observed: '2',
    }));
    expect(finding.missingEvidence).toContain(recorded
      ? 'The window and basis declarations are complete apart from currency declarations: '
        + 'no currency is declared for the window price rows, so this check assumes a common currency basis.'
      : 'No currency is declared for the window price rows; the window price ratios assume a common currency basis.');
  });

  it('omits the limitation when all amounts are withheld and there is no multi-row subtotal', () => {
    const prices = corePrices().map((row) => ({ ...row, currency: undefined }));
    const actions = [{ ...action('cash_dividend', 2, 2, undefined), cashAmount: undefined }];
    const [check] = checkDistributionEvents(prices, actions, CONFIG);
    expect(check!.interpretations.every(({ distributionAmount, theoreticalMultiplier }) =>
      distributionAmount === undefined && theoreticalMultiplier === undefined)).toBe(true);
    expect(check!.categoryPresentations.cashDividend).toBe('unknown');
    expect(coreReport({ prices, actions }).limitations).toEqual(coreReport({}).limitations);
  });

  it('discloses reliance when only a usable multi-row subtotal can be presented', () => {
    const prices = corePrices().map((row) => ({ ...row, currency: undefined }));
    const actions = [
      action('cash_dividend', 1, 2, undefined), action('cash_dividend', 2, 3, undefined),
      { ...action('cash_dividend', 0, 4, undefined), cashAmount: undefined },
    ];
    const [check] = checkDistributionEvents(prices, actions, CONFIG);
    expect(check!.interpretations.every(({ distributionAmount }) => distributionAmount === undefined)).toBe(true);
    expect(check!.categoryPresentations.cashDividend).toBe('unknown (usable subtotal 3)');
    expect(coreReport({ prices, actions }).limitations.join(' ')).toContain(currencyAssumption);
  });

  it('omits the split assumption when a dropped currency conflict gates an otherwise undeclared window', () => {
    const report = coreReport({
      prices: mergedPrices('EUR').map((row) => ({ ...row, currency: undefined })),
      droppedPrices: [{
        role: 'prices', file: 'prices:prices.csv', row: 9, code: 'CURRENCY_CONFLICT',
        symbol: 'X', date: '2026-03-11', reliableSymbol: true, reliableDate: true, reliableActionType: false,
      }],
    });
    const finding = splitFinding(report);
    expect(finding.status).toBe('INDETERMINATE');
    expect(finding.missingEvidence.join(' ')).not.toContain('assume a common currency basis');
    expect(report.limitations.join(' ')).not.toContain(currencyAssumption);
  });
});

describe('fix9-2 F-03 currency-invariant zero cash amounts', () => {
  it('subtracts an undeclared zero capital gain from EUR cash', () => {
    const [check] = checkDistributionEvents(corePrices(), [
      action('cash_dividend', 2, 2, 'EUR'), action('capital_gain_distribution', 0, 3, undefined),
    ], CONFIG);
    expect(check!.ordinaryComputable).toBe(true);
    expect(check!.ordinaryAmount.toString()).toBe('2');
    expect(check!.categoryPresentations).toMatchObject({ cashDividend: '2', capitalGain: '0' });
  });

  it('can derive an ordinary amount from undeclared zero cash and a EUR capital gain', () => {
    const [check] = checkDistributionEvents(corePrices(), [
      action('cash_dividend', 0, 2, undefined), action('capital_gain_distribution', 1, 3, 'EUR'),
    ], CONFIG);
    expect(check!.ordinaryComputable).toBe(true);
    expect(check!.ordinaryAmount.toString()).toBe('-1');
  });

  it('computes the TOTAL multiplier with EUR prices and an undeclared zero return of capital', () => {
    const [check] = checkDistributionEvents(corePrices(), [
      action('cash_dividend', 2, 2, 'EUR'), action('return_of_capital', 0, 3, undefined),
    ], CONFIG);
    expect(check!.currencyBasisProven).toBe(true);
    expect(check!.interpretations.find(({ kind }) => kind === 'TOTAL')?.theoreticalMultiplier?.toString()).toBe('0.98');
  });

  it('names the nonzero undeclared capital gain as a blocker and excludes the zero row', () => {
    const [check] = checkDistributionEvents(corePrices(), [
      action('cash_dividend', 2, 2, 'EUR'), action('capital_gain_distribution', 1, 3, undefined),
      action('return_of_capital', 0, 4, undefined),
    ], CONFIG);
    expect(check!.ordinaryComputable).toBe(false);
    expect(check!.missingEvidence.join(' ')).toContain('Currency is not declared for amount row actions:actions.csv:3');
    expect(check!.missingEvidence.join(' ')).not.toContain('actions:actions.csv:4');
  });

  it('assumes a common basis when the only declaration is on a zero action', () => {
    const prices = corePrices().map((row) => ({ ...row, currency: undefined }));
    const actions = [action('cash_dividend', 2, 2, undefined), action('capital_gain_distribution', 0, 3, 'EUR')];
    const [check] = checkDistributionEvents(prices, actions, CONFIG);
    expect(check!.currencyBasisProven).toBe(true);
    expect(check!.commonCurrencyBasisAssumed).toBe(true);
  });
});

describe('fix9-2 F-05 session evidence number agreement', () => {
  const daily = price(EVENT_DATE, 50, 2, 'EUR');
  const bar: IntradayBar = {
    symbol: daily.symbol, sessionDate: EVENT_DATE, timestamp: '2026-03-10T15:30:00-04:00', session: 'regular',
    open: daily.open, high: daily.high, low: daily.low, close: daily.close, volume: daily.volume,
    sourceFile: 'intraday:intraday.csv', sourceRow: 2,
  };
  const droppedIntraday: DroppedRow = {
    role: 'intraday', file: bar.sourceFile, row: 3, code: 'INVALID_NUMBER',
    symbol: bar.symbol, sessionDate: EVENT_DATE,
    reliableSymbol: true, reliableDate: true, reliableActionType: false,
  };

  it.each([
    { count: 1, subject: '1 intraday row', verb: 'was' },
    { count: 2, subject: '2 intraday rows', verb: 'were' },
  ])('uses "$subject" and "$verb" for dropped intraday rows', ({ count, subject, verb }) => {
    const report = coreReport({
      prices: [daily], intraday: [bar],
      droppedIntraday: Array.from({ length: count }, (_, i) => ({ ...droppedIntraday, row: i + 3 })),
    });
    const finding = report.findings.find(({ category }) => category === 'SESSION')!;
    const text = JSON.stringify(finding);
    expect(text).toContain(`${subject} for this session date ${verb} dropped`);
    expect(finding.hypothesis).toContain(`${subject} ${verb} dropped before the audit.`);
    expect(text).not.toContain('row(s)');
  });

  it('uses singular agreement for one dropped daily price row and one unknown bar', () => {
    const report = coreReport({
      prices: [daily], intraday: [bar, { ...bar, session: 'unknown', sourceRow: 3 }],
      droppedPrices: [{
        role: 'prices', file: daily.sourceFile, row: 3, code: 'INVALID_NUMBER',
        symbol: daily.symbol, date: EVENT_DATE, reliableSymbol: true, reliableDate: true, reliableActionType: false,
      }],
    });
    const finding = report.findings.find(({ category }) => category === 'SESSION')!;
    const text = JSON.stringify(finding);
    expect(text).toContain('1 daily price row for this session date was dropped');
    expect(finding.hypothesis).toContain('1 daily price row was dropped before the audit.');
    expect(text).toContain('1 bar labelled unknown');
    expect(text).toContain('1 bar carries the unknown session label');
    expect(text).not.toContain('row(s)');
  });
});

describe('fix9-2 F-06 merged split record wording', () => {
  it.each([undefined, 'USD'])('describes the record and price move neutrally for a %s interior currency', (currency) => {
    const finding = splitFinding(coreReport({ prices: mergedPrices(currency) }));
    const text = [...finding.missingEvidence, ...finding.counterEvidence.map(({ explanation }) => explanation)].join(' ');
    expect(finding.status).toBe('INDETERMINATE');
    expect(text).not.toContain('suspected split');
    expect(text).not.toContain('the jump');
    expect(text).toContain('A corporate action record for this event is missing.');
    expect(text).toContain('cannot be judged until the price currency basis is proven');
    expect(text).toContain('the observed price move cannot be confirmed as a split');
  });

  it('retains the original record wording when the price currency basis is proven', () => {
    const finding = splitFinding(coreReport({ prices: mergedPrices('EUR') }));
    expect(finding.missingEvidence).toContain('A corporate action record for the suspected split is missing.');
  });
});
