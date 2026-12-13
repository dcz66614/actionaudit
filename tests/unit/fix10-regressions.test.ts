import { describe, expect, it } from 'vitest';
import Decimal from 'decimal.js';
import { runAudit } from '../../src/core/audit';
import { checkSplitEvent } from '../../src/core/split-audit';
import {
  DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction,
  type DroppedRow, type PriceRow,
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
const SIBLING_DATE = '2026-03-11';
const PRICE_FILE = 'prices:prices.csv';
const ACTION_FILE = 'actions:actions.csv';
const OWN_UNKNOWN = 'The type of the unknown cash distribution is undeclared.';
const COMPLETE = 'The distribution inputs and semantics declarations are complete.';

async function workerReport(prices: string[], actions: string[]) {
  const encoder = new TextEncoder();
  const responses: WorkerResponse[] = [];
  await handleAuditRequest({
    type: 'AUDIT', requestId: 'fix10-evidence', config: CONFIG,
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

function price(date: string, close: number, sourceRow: number, adjClose = close): PriceRow {
  const value = new Decimal(close);
  return {
    symbol: 'X', date, currency: 'EUR', open: value, high: value, low: value, close: value,
    adjClose: new Decimal(adjClose), volume: BigInt(10_000 / close), sourceFile: PRICE_FILE, sourceRow,
  };
}

function action(
  actionType: CorporateAction['actionType'], amount: number | undefined, sourceRow: number, exDate = EVENT_DATE,
): CorporateAction {
  return {
    symbol: 'X', exDate, actionType, currency: 'EUR',
    cashAmount: amount === undefined ? undefined : new Decimal(amount), sourceFile: ACTION_FILE, sourceRow,
  };
}

function coreReport(prices: PriceRow[], actions: CorporateAction[]): AuditReport {
  return runAudit({ prices, actions, intraday: [], manifest: [] }, CONFIG, [], { createdAt: '2026-01-01T00:00:00Z' });
}

function finding(report: AuditReport, category: 'SPLIT' | 'DISTRIBUTION', date = EVENT_DATE) {
  const matches = report.findings.filter((entry) => entry.category === category && entry.eventDate === date);
  expect(matches).toHaveLength(1);
  return matches[0]!;
}

function splitPrices(exDateRow: string) {
  return [
    'X,2026-03-07,100,100,100,100,100,100,EUR',
    'X,2026-03-08,100,100,100,100,100,100,EUR',
    'X,2026-03-09,100,100,100,100,100,100,EUR',
    exDateRow,
    'X,2026-03-11,25,25,25,25,25,400,EUR',
    'X,2026-03-12,25,25,25,25,25,400,EUR',
    'X,2026-03-13,25,25,25,25,25,400,EUR',
  ];
}

const splitActionLine = 'X,2026-03-10,stock_split,,4,1,EUR';
const splitRecord: CorporateAction = { ...action('stock_split', undefined, 2), splitNum: 4n, splitDen: 1n };
const droppedPrice: DroppedRow = {
  role: 'prices', file: PRICE_FILE, row: 5, code: 'INVALID_NUMBER', symbol: 'X', date: EVENT_DATE,
  reliableSymbol: true, reliableDate: true, reliableActionType: false,
};

function actionRecord({ supportingEvidence }: Pick<ReturnType<typeof checkSplitEvent>, 'supportingEvidence'>) {
  const evidence = supportingEvidence.find(({ formulaId }) => formulaId === 'SPLIT.ACTION_RECORD');
  expect(evidence).toBeDefined();
  return evidence!;
}

describe('fix10-1 E-01 recorded split observations', () => {
  it.each([
    { reason: 'bad numeric', row: 'X,2026-03-10,50,50,50,bad,50,200,EUR', code: 'INVALID_NUMBER' },
    { reason: 'currency conflict', row: 'X,2026-03-10,50,50,50,50,50,200,USD', code: 'CURRENCY_CONFLICT' },
  ])('qualifies the Worker action record and hypothesis after a $reason drop', async ({ row, code }) => {
    const split = finding(await workerReport(splitPrices(row), [splitActionLine]), 'SPLIT');
    const record = actionRecord(split);

    expect(split.status).toBe('INDETERMINATE');
    expect(split.missingEvidence.join(' ')).toContain(code);
    expect(record.explanation).toContain('The first surviving usable price row on or after the ex-date is 2026-03-11.');
    expect(record.explanation).toContain('Dropped price data dated 2026-03-10 (prices:prices.csv:5) falls between');
    expect(record.explanation).toContain('the first trading day in the supplied price data cannot be proven');
    expect(record.rowRefs).toEqual([{ file: ACTION_FILE, row: 2 }, { file: PRICE_FILE, row: 5 }]);
    expect(split.hypothesis).toContain(
      'first observed in the surviving price rows on trading day 2026-03-11; '
      + 'dropped price data dated 2026-03-10 (prices:prices.csv:5) falls between the ex-date and that row',
    );
  });

  it('preserves the original action record sentence when no rows were dropped', async () => {
    const prices = splitPrices('X,2026-03-10,25,25,25,25,25,400,EUR');
    const record = actionRecord(finding(await workerReport(prices, [splitActionLine]), 'SPLIT'));

    expect(record.explanation).toBe('The corporate action record declares a stock_split ex-date 2026-03-10. '
      + 'The first trading day on or after the ex-date in the price data is 2026-03-10.');
    expect(record.rowRefs).toEqual([{ file: ACTION_FILE, row: 2 }]);
  });

  it('qualifies the core action record for a certain price drop in the gap', () => {
    const prices = [price('2026-03-09', 100, 4), price(SIBLING_DATE, 25, 6)];
    const record = actionRecord(checkSplitEvent(prices, splitRecord, CONFIG, [droppedPrice]));

    expect(record.explanation).toContain('The first surviving usable price row on or after the ex-date is 2026-03-11.');
    expect(record.explanation).toContain('Dropped price data dated 2026-03-10 (prices:prices.csv:5) falls between');
    expect(record.rowRefs).toEqual([{ file: ACTION_FILE, row: 2 }, { file: PRICE_FILE, row: 5 }]);
  });

  it('qualifies the core action record when the gap has only a possible price drop', () => {
    const prices = [price('2026-03-09', 100, 4), price(SIBLING_DATE, 25, 6)];
    const record = actionRecord(checkSplitEvent(prices, splitRecord, CONFIG, [
      { ...droppedPrice, symbol: undefined, reliableSymbol: false },
    ]));

    expect(record.explanation).toContain('Dropped price data with unknown attribution (prices:prices.csv:5) may fall between');
    expect(record.rowRefs).toEqual([{ file: ACTION_FILE, row: 2 }, { file: PRICE_FILE, row: 5 }]);
  });

  it('names definite and possible price drops together and excludes reliably out-of-gap rows', () => {
    const prices = [price('2026-03-09', 100, 4), price('2026-03-12', 25, 8)];
    const record = actionRecord(checkSplitEvent(prices, splitRecord, CONFIG, [
      { ...droppedPrice, date: SIBLING_DATE, row: 6 },
      { ...droppedPrice, date: '2026-03-13', row: 9, reliableSymbol: false },
      droppedPrice,
      { ...droppedPrice, date: undefined, row: 7, reliableDate: false },
    ]));

    expect(record.explanation).toContain(
      'Dropped price data dated 2026-03-10, 2026-03-11 (prices:prices.csv:5, prices:prices.csv:6) '
      + 'fall between the ex-date and that row, and dropped price data with unknown attribution (prices:prices.csv:7) '
      + 'may fall between the ex-date and that row',
    );
    expect(record.rowRefs).toHaveLength(4);
    expect(record.rowRefs).not.toContainEqual({ file: PRICE_FILE, row: 9 });
  });
});

const distributionPrices = [price('2026-03-09', 100, 2, 98), price('2026-03-13', 100, 3)];

describe('fix10-1 E-02 joint distribution completeness', () => {
  it('names a sibling unknown in Worker findings and preserves its own unknown sentence', async () => {
    const report = await workerReport(
      ['X,2026-03-09,100,100,100,100,98,100,EUR', 'X,2026-03-13,100,100,100,100,100,100,EUR'],
      ['X,2026-03-10,cash_dividend,2,,,EUR', 'X,2026-03-11,unknown_cash_distribution,1,,,EUR'],
    );
    const cash = finding(report, 'DISTRIBUTION');

    expect(cash.status).toBe('INDETERMINATE');
    expect(cash.missingEvidence).toEqual([
      'An unknown cash distribution on ex-date 2026-03-11 (actions:actions.csv:3) shares this observation interval; '
      + 'its type is undeclared, so the joint conclusion for this finding cannot be completed.',
    ]);
    expect(finding(report, 'DISTRIBUTION', SIBLING_DATE).missingEvidence).toEqual([OWN_UNKNOWN]);
  });

  it('identifies a sibling unknown row even when its amount is missing', () => {
    const report = coreReport(distributionPrices, [
      action('cash_dividend', 2, 2), action('unknown_cash_distribution', undefined, 3, SIBLING_DATE),
    ]);
    const missing = finding(report, 'DISTRIBUTION').missingEvidence;

    expect(missing.join(' ')).toContain('An unknown cash distribution on ex-date 2026-03-11 (actions:actions.csv:3)');
    expect(missing).not.toContain(COMPLETE);
  });

  it('keeps only the original unknown-category sentence for a non-joint finding', () => {
    const report = coreReport(distributionPrices, [action('unknown_cash_distribution', 1, 2)]);

    expect(finding(report, 'DISTRIBUTION').missingEvidence).toEqual([OWN_UNKNOWN]);
  });

  it('keeps complete inputs and names a sibling proven-negative contradiction in joint evidence', () => {
    const report = coreReport(distributionPrices, [
      action('cash_dividend', 2, 2), action('cash_dividend', 2, 3, SIBLING_DATE),
      action('capital_gain_distribution', 3, 4, SIBLING_DATE),
    ]);
    const cash = finding(report, 'DISTRIBUTION');
    const joint = cash.supportingEvidence.find(({ formulaId }) => formulaId === 'DIST.INTERVAL_JOINT');
    const sibling = finding(report, 'DISTRIBUTION', SIBLING_DATE);

    expect(joint?.explanation).toContain('negated for ex-date 2026-03-11');
    expect(cash.missingEvidence).toEqual([COMPLETE]);
    expect(sibling.counterEvidence.map(({ formulaId }) => formulaId)).toContain('DIST.FIELD_SEMANTICS_CONTRADICTION');
  });
});

const ASSUMPTION = 'assumes a common currency basis';
const undeclaredDistributionPrices = distributionPrices.map((row) => ({ ...row, currency: undefined }));

describe('fix10-2 E-03 joint per-event currency assumption', () => {
  it.each([
    { semantics: 'INCLUDES_CAPITAL_GAINS', completeAmount: 'D=2, multiplier=0.98' },
    { semantics: 'UNKNOWN', completeAmount: 'D=3, multiplier=0.97' },
    { semantics: 'INCLUDES_CAPITAL_GAINS', completeAmount: undefined },
  ] as const)('reports joint amounts and reliance under $semantics ($completeAmount)', ({ semantics, completeAmount }) => {
    const actions = [
      action('cash_dividend', completeAmount === undefined ? undefined : 2, 2),
      action('cash_dividend', undefined, 3, SIBLING_DATE),
      ...(semantics === 'UNKNOWN' ? [action('capital_gain_distribution', 1, 4)] : []),
    ].map((row) => ({ ...row, currency: undefined }));
    const report = runAudit(
      { prices: undeclaredDistributionPrices, actions, intraday: [], manifest: [] },
      { ...CONFIG, dividendsFieldSemantics: semantics }, [], { createdAt: '2026-01-01T00:00:00Z' },
    );
    const joint = finding(report, 'DISTRIBUTION').supportingEvidence.find(({ formulaId }) => formulaId === 'DIST.INTERVAL_JOINT');
    const unknown = 'D=unknown, multiplier=unknown';
    expect(joint?.observed).toBe(`${EVENT_DATE}: ${completeAmount ?? unknown}; ${SIBLING_DATE}: ${unknown}`);
    if (completeAmount === undefined) {
      expect(report.limitations.join(' ')).not.toContain(ASSUMPTION);
    } else {
      expect(report.limitations.join(' ')).toContain(ASSUMPTION);
    }
  });
});

describe('fix10-2 E-04 currency conflict identities', () => {
  it('distinguishes a conflicting action currency from a conflicting endpoint price currency', () => {
    const cash = action('cash_dividend', 2, 2);
    const [previous, endpoint] = distributionPrices;
    const a = finding(coreReport(distributionPrices, [{ ...cash, currency: 'USD' }]), 'DISTRIBUTION');
    const b = finding(coreReport([previous!, { ...endpoint!, currency: 'USD' }], [cash]), 'DISTRIBUTION');
    const prefix = 'Conflicting currencies prevent comparing amounts with prices: ';

    expect(a.missingEvidence).toContain(prefix
      + 'actions:actions.csv:2 (USD), prices:prices.csv:2 (EUR), prices:prices.csv:3 (EUR).');
    expect(b.missingEvidence).toContain(prefix
      + 'actions:actions.csv:2 (EUR), prices:prices.csv:2 (EUR), prices:prices.csv:3 (USD).');
    expect(a.missingEvidence).not.toEqual(b.missingEvidence);
  });

  it('lists only ordinary component rows in the ordinary reason and lists all participants in the joint evidence', () => {
    const report = coreReport(distributionPrices, [
      { ...action('cash_dividend', 2, 2), currency: 'USD' },
      action('capital_gain_distribution', 1, 3),
      action('cash_dividend', 2, 4, SIBLING_DATE),
    ]);
    const cash = finding(report, 'DISTRIBUTION');
    const record = cash.supportingEvidence.find(({ formulaId }) => formulaId === 'DIST.ACTION_RECORD');
    const joint = cash.supportingEvidence.find(({ formulaId }) => formulaId === 'DIST.INTERVAL_JOINT');
    expect(record?.observed).toBe(
      'cashDividend=2, ordinary=not computable (conflicting currencies: actions:actions.csv:2 (USD), '
      + 'actions:actions.csv:3 (EUR)), capitalGain=1, returnOfCapital=0, unknown=0',
    );
    expect(joint?.explanation).toContain(
      'Conflicting currencies prevent comparing amounts with prices. '
      + 'The conflicting rows are actions:actions.csv:2 (USD), actions:actions.csv:3 (EUR), '
      + 'actions:actions.csv:4 (EUR), prices:prices.csv:2 (EUR), prices:prices.csv:3 (EUR).',
    );
  });
});

describe('fix10-2 E-05 category currency breakdown', () => {
  it.each([
    { components: [[1, undefined], [1, undefined]], breakdown: 'EUR 2 + undeclared 1 + undeclared 1' },
    { components: [[1, 'USD'], [2, 'USD']], breakdown: 'EUR 2 + USD 3' },
    { components: [[1, undefined]], breakdown: 'EUR 2 + undeclared 1' },
    { components: [[2, undefined], [1, undefined]], breakdown: 'EUR 2 + undeclared 2 + undeclared 1' },
  ] as const)('presents $breakdown', ({ components, breakdown }) => {
    const report = coreReport(distributionPrices, [
      action('cash_dividend', 2, 2),
      ...components.map(([amount, currency], index) => ({ ...action('cash_dividend', amount, index + 3), currency })),
    ]);
    const record = finding(report, 'DISTRIBUTION').supportingEvidence.find(({ formulaId }) => formulaId === 'DIST.ACTION_RECORD');
    expect(record?.observed).toContain(`cashDividend=${breakdown}, ordinary=`);
    if (breakdown === 'EUR 2 + undeclared 1 + undeclared 1') {
      expect(record?.observed).not.toContain('undeclared 2');
    }
  });
});

describe('fix10-2 E-06 unusable recorded split medians', () => {
  it.each([
    { zeroSide: 'pre', currency: undefined, closes: [0, 0, 100, 50, 50, 50] },
    { zeroSide: 'post', currency: undefined, closes: [100, 100, 100, 50, 0, 0] },
    { zeroSide: 'pre', currency: 'EUR', closes: [0, 0, 100, 50, 50, 50] },
  ] as const)('withholds the price check for a zero $zeroSide median ($currency)', ({ zeroSide, currency, closes }) => {
    const prices = closes.map((close, index) => ({
      ...price(`2026-03-${String(index + 7).padStart(2, '0')}`, 100, index + 2),
      close: new Decimal(close), currency,
    }));
    const record = { ...splitRecord, splitNum: 2n, currency };
    const check = checkSplitEvent(prices, record, CONFIG);
    const report = coreReport(prices, [record]);
    const split = finding(report, 'SPLIT');

    expect(check.price.observedRatio).toBeUndefined();
    expect(check.price.supported).toBeUndefined();
    if (zeroSide === 'pre') {
      expect(check.expectedPostClose).toBeUndefined();
    } else {
      expect(check.expectedPostClose?.toString()).toBe('50');
    }
    expect(check.conclusion).toBe('INDETERMINATE');
    expect(split.status).toBe('INDETERMINATE');
    expect(split.missingEvidence).toContain(
      `A zero ${zeroSide}-split median close is not a usable price observation, so the price ratio cannot be judged.`,
    );
    expect(check.commonCurrencyBasisAssumed).toBe(currency === undefined);
    if (currency === undefined) {
      expect(report.limitations.join(' ')).toContain(ASSUMPTION);
    } else {
      expect(report.limitations.join(' ')).not.toContain(ASSUMPTION);
    }
    if (zeroSide === 'pre') {
      expect(split.hypothesis).toContain('window-median close ratio is 0');
      expect(split.hypothesis).toContain('not a usable price observation');
    }
  });
});

describe('fix10-2 E-07 merged split anchor gaps', () => {
  const mergedPrices = [
    'X,2026-03-07,100,100,100,100,100,100,EUR',
    'X,2026-03-08,100,100,100,100,100,100,EUR',
    'X,2026-03-09,100,100,100,100,100,100,EUR',
    'X,2026-03-11,50,50,50,50,50,200,EUR',
    'X,2026-03-12,25,25,25,25,25,400,EUR',
    'X,2026-03-13,25,25,25,25,25,400,EUR',
    'X,2026-03-14,25,25,25,25,25,400,EUR',
  ];
  const mergeNote = 'adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above).';
  const ratios = (split: ReturnType<typeof finding>) => split.supportingEvidence
    .filter(({ formulaId }) => formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO')
    .map(({ explanation }) => explanation);

  it('names the bad-numeric drop in both the first ratio and the hypothesis', async () => {
    const prices = [...mergedPrices];
    prices.splice(3, 0, 'X,2026-03-10,50,50,50,bad,50,200,EUR');
    const split = finding(await workerReport(prices, []), 'SPLIT', SIBLING_DATE);
    expect(ratios(split)).toEqual([
      'Close ratio into 2026-03-11 from the previous surviving row dated 2026-03-09, '
      + `spanning dropped price data dated 2026-03-10 (prices:prices.csv:5); ${mergeNote}`,
      `Single-day close ratio into 2026-03-12; ${mergeNote}`,
    ]);
    expect(split.hypothesis).toContain(
      'Dropped price data dated 2026-03-10 (prices:prices.csv:5) falls between the previous surviving row '
      + 'and 2026-03-11, so the first day of the move cannot be proven.',
    );
  });

  it('qualifies the ratio and hypothesis when a dropped price row has no reliable date', async () => {
    const prices = [...mergedPrices];
    prices.splice(3, 0, 'X,bad-date,50,50,50,50,50,200,EUR');
    const split = finding(await workerReport(prices, []), 'SPLIT', SIBLING_DATE);
    expect(ratios(split)[0]).toBe(
      'Close ratio into 2026-03-11 from the previous surviving row dated 2026-03-09; '
      + 'dropped price data with unknown attribution (prices:prices.csv:5) may fall in this gap. '
      + 'Adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above).',
    );
    expect(split.hypothesis).toContain(
      'Dropped price data with unknown attribution (prices:prices.csv:5) may fall between the previous surviving row '
      + 'and 2026-03-11, so the first day of the move cannot be proven.',
    );
  });

  it('keeps both original ratio explanations and omits a gap note when there are no drops', async () => {
    const split = finding(await workerReport(mergedPrices, []), 'SPLIT', SIBLING_DATE);
    expect(ratios(split)).toEqual([
      `Single-day close ratio into 2026-03-11; ${mergeNote}`,
      `Single-day close ratio into 2026-03-12; ${mergeNote}`,
    ]);
    expect(split.hypothesis).not.toMatch(/dropped price data|first day of the move cannot be proven/i);
  });
});
