import { describe, expect, it } from 'vitest';
import Decimal from 'decimal.js';
import { checkDistributionEvents } from '../../src/core/distribution-audit';
import { distributionFindingDrafts } from '../../src/core/evidence';
import {
  DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditFinding, type CorporateAction,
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
const SPLIT_ACTION = 'X,2026-03-10,stock_split,,2,1,';

function distributionPrices(previousCurrency = 'EUR', exCurrency = previousCurrency): string[] {
  return [
    `X,2026-03-09,100,100,100,100,98,1,${previousCurrency}`,
    `X,2026-03-13,100,100,100,100,100,1,${exCurrency}`,
  ];
}

function splitPrices(currencies: string[]): string[] {
  return ['2026-03-05', '2026-03-06', '2026-03-09', EVENT_DATE, '2026-03-11', '2026-03-12']
    .map((date, index) => {
      const close = index < 3 ? 100 : 50;
      return `X,${date},${close},${close},${close},${close},${close},${index < 3 ? 1 : 2},${currencies[index] ?? ''}`;
    });
}

async function findingFor(
  actions: string[], prices = distributionPrices(),
  category: AuditFinding['category'] = 'DISTRIBUTION',
  dividendsFieldSemantics = CONFIG.dividendsFieldSemantics,
): Promise<AuditFinding> {
  const encoder = new TextEncoder();
  const request: WorkerRequest = {
    type: 'AUDIT',
    requestId: 'fix8-currency',
    config: { ...CONFIG, dividendsFieldSemantics },
    files: [
      {
        role: 'prices', fileName: 'prices.csv',
        bytes: encoder.encode([
          'symbol,date,open,high,low,close,adj_close,volume,currency', ...prices,
        ].join('\n')).buffer,
      },
      {
        role: 'actions', fileName: 'actions.csv',
        bytes: encoder.encode([
          'symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions,
        ].join('\n')).buffer,
      },
    ],
  };
  const responses: WorkerResponse[] = [];
  await handleAuditRequest(request, (response) => responses.push(response));
  const result = responses.find((response) => response.type === 'RESULT');
  if (!result) throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
  const findings = result.report.findings.filter((finding) =>
    finding.category === category && finding.symbol === 'X' && finding.eventDate === EVENT_DATE);
  expect(findings).toHaveLength(1);
  return findings[0]!;
}

function evidence(finding: AuditFinding, formulaId: string) {
  return [...finding.supportingEvidence, ...finding.counterEvidence].find((item) => item.formulaId === formulaId);
}

function expectWithheldMultiplier(finding: AuditFinding) {
  expect(finding.hypothesis).not.toContain('total-distribution expectation');
  expect(evidence(finding, 'DIST.MULTIPLIER_MATCH')).toBeUndefined();
  expect(evidence(finding, 'DIST.MULTIPLIER_MISMATCH')).toBeUndefined();
}

describe('fix8-1 distribution currency basis', () => {
  it.each([
    { cash: 2, gain: 3, direction: 'contradiction' },
    { cash: 2, gain: 1, direction: 'CONSISTENT' },
    { cash: 4, gain: 1, direction: 'CONFIRMED_INCONSISTENCY' },
  ])('withholds $direction with an undeclared cash participant', async ({ cash, gain }) => {
    const finding = await findingFor([
      `X,2026-03-10,cash_dividend,${cash},,,`,
      `X,2026-03-10,capital_gain_distribution,${gain},,,EUR`,
    ]);

    expect(finding.status).toBe('INDETERMINATE');
    expect(evidence(finding, 'DIST.FIELD_SEMANTICS_CONTRADICTION')).toBeUndefined();
    expectWithheldMultiplier(finding);
    const reason = 'not computable (currency not declared for actions:actions.csv:2)';
    const record = evidence(finding, 'DIST.ACTION_RECORD');
    expect(record?.observed).toContain(`cashDividend=undeclared ${cash}, ordinary=${reason}`);
    expect(record?.explanation).toMatch(/actions:actions\.csv:2.*common pricing basis cannot be proven.*the ordinary amount cannot be derived by subtraction/);
    expect(finding.hypothesis).toContain(`ordinary ${reason}`);
    expect(finding.missingEvidence.join(' ')).toMatch(/amount row actions:actions\.csv:2.*common pricing basis/);
  });

  it.each([
    { basis: 'all undeclared', currency: '' },
    { basis: 'declared consistent', currency: 'EUR' },
  ])('can confirm a match on the $basis basis', async ({ currency }) => {
    const finding = await findingFor([
      `X,2026-03-10,cash_dividend,2,,,${currency}`,
      `X,2026-03-10,capital_gain_distribution,1,,,${currency}`,
    ], distributionPrices(currency));

    expect(finding.status).toBe('CONSISTENT');
    expect(finding.hypothesis).toContain('total-distribution expectation 0.98 (ordinary 1, capital gain 1)');
    expect(evidence(finding, 'DIST.ACTION_RECORD')?.observed).toBe(
      'cashDividend=2, ordinary=1, capitalGain=1, returnOfCapital=0, unknown=0',
    );
    expect(evidence(finding, 'DIST.MULTIPLIER_MATCH')).toMatchObject({ observed: '0.98', expected: '0.98' });
  });

  it.each([
    { field: 'cashDividend', category: 'cash_dividend' },
    { field: 'returnOfCapital', category: 'return_of_capital' },
    { field: 'capitalGain', category: 'capital_gain_distribution' },
    { field: 'unknown', category: 'unknown_cash_distribution' },
  ])('shows a currency breakdown for mixed $category amounts', async ({ field, category }) => {
    const finding = await findingFor([
      `X,2026-03-10,${category},2,,,USD`,
      `X,2026-03-10,${category},3,,,EUR`,
    ], distributionPrices('USD'), 'DISTRIBUTION', 'ORDINARY_ONLY');

    expect(finding.status).toBe('INDETERMINATE');
    expectWithheldMultiplier(finding);
    const record = evidence(finding, 'DIST.ACTION_RECORD');
    expect(record?.observed.split(', ')).toContain(`${field}=EUR 3 + USD 2`);
    expect(record?.observed).not.toContain(`${field}=5`);
    if (field === 'cashDividend') {
      expect(record?.observed).toContain('ordinary=not computable (conflicting currencies: actions:actions.csv:2 (USD), actions:actions.csv:3 (EUR))');
      expect(finding.hypothesis).toContain('ordinary not computable (conflicting currencies: actions:actions.csv:2 (USD), actions:actions.csv:3 (EUR))');
    }
    if (field === 'returnOfCapital') {
      expect(evidence(finding, 'DIST.RETURN_OF_CAPITAL')?.observed).toBe('EUR 3 + USD 2');
    }
    if (field === 'capitalGain') {
      expect(finding.hypothesis).toContain('capital gain EUR 3 + USD 2');
    }
  });

  it('withholds the price comparison when an endpoint price is undeclared', async () => {
    const finding = await findingFor([
      'X,2026-03-10,cash_dividend,2,,,EUR',
    ], distributionPrices('EUR', ''));

    expect(finding.status).toBe('INDETERMINATE');
    expect(evidence(finding, 'DIST.ACTION_RECORD')?.observed).toContain('cashDividend=2, ordinary=2,');
    expect(finding.missingEvidence.join(' ')).toMatch(/price row prices:prices\.csv:3.*common pricing basis/);
    expectWithheldMultiplier(finding);
  });

  it('retains the contradiction for comparable EUR amounts even when prices are USD', async () => {
    const finding = await findingFor([
      'X,2026-03-10,cash_dividend,2,,,EUR',
      'X,2026-03-10,capital_gain_distribution,3,,,EUR',
      'X,2026-03-11,cash_dividend,4,,,EUR',
    ], distributionPrices('USD'));

    expect(finding.status).toBe('INDETERMINATE');
    expect(evidence(finding, 'DIST.FIELD_SEMANTICS_CONTRADICTION')?.observed)
      .toBe('cashDividend=2, capitalGain=3, derivedOrdinary=-1');
    expect(evidence(finding, 'DIST.INTERVAL_JOINT')?.observed)
      .toBe('2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=4, multiplier=unknown');
    expect(finding.missingEvidence).toContain(
      'Conflicting currencies prevent comparing amounts with prices: actions:actions.csv:2 (EUR), '
      + 'actions:actions.csv:3 (EUR), actions:actions.csv:4 (EUR), prices:prices.csv:2 (USD), prices:prices.csv:3 (USD).',
    );
    expectWithheldMultiplier(finding);
  });

  it('keeps internally comparable joint amounts and withholds partial amounts and multipliers', async () => {
    const finding = await findingFor([
      'X,2026-03-10,cash_dividend,2,,,',
      'X,2026-03-11,cash_dividend,4,,,EUR',
    ]);

    expect(finding.status).toBe('INDETERMINATE');
    const joint = evidence(finding, 'DIST.INTERVAL_JOINT');
    expect(joint?.observed)
      .toBe('2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=4, multiplier=unknown');
    expect(joint?.explanation)
      .toContain('Undeclared currencies prevent proving a common pricing basis for amounts and prices.');
    expectWithheldMultiplier(finding);
  });
});

describe('fix8-1 split price currency basis', () => {
  it.each([
    { kind: 'recorded', actions: [SPLIT_ACTION], formula: 'SPLIT.CURRENCY_BASIS_UNPROVEN' },
    { kind: 'recordless', actions: [], formula: 'SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN' },
  ])('withholds the median ratio for a $kind split window with partial currency', async ({ kind, actions, formula }) => {
    const finding = await findingFor(actions, splitPrices(['EUR', '', 'EUR', 'EUR', 'EUR', 'EUR']), 'SPLIT');

    expect(finding.status).toBe('INDETERMINATE');
    expect(finding.hypothesis).toContain('price currency basis is unproven');
    expect(finding.hypothesis).not.toMatch(/ratio (?:is|of) 2|candidate 2:1|expected post-split median close/);
    const blocker = finding.counterEvidence.find((item) => item.formulaId === formula);
    expect(blocker?.observed).toBe('prices:prices.csv:3 (undeclared)');
    expect(blocker?.rowRefs).toEqual([{ file: 'prices:prices.csv', row: 3 }]);
    expect(finding.missingEvidence.join(' ')).toContain('prices:prices.csv:3 (undeclared)');
    expect(finding.supportingEvidence.map((item) => item.formulaId))
      .not.toContain(kind === 'recorded' ? 'SPLIT.PRICE_FACTOR' : 'SPLIT.HYPOTHESIS.PRICE_RATIO');
  });

  it.each([
    { kind: 'recorded', actions: [SPLIT_ACTION], status: 'CONSISTENT', hypothesis: 'window-median close ratio is 2' },
    { kind: 'recordless', actions: [], status: 'SUSPECTED_ANOMALY', hypothesis: 'split-like ratio of 2' },
  ])('can judge an all-undeclared $kind split window', async ({ actions, status, hypothesis }) => {
    const finding = await findingFor(actions, splitPrices([]), 'SPLIT');

    expect(finding.status).toBe(status);
    expect(finding.hypothesis).toContain(hypothesis);
    expect(finding.counterEvidence.map((item) => item.formulaId).join(' ')).not.toContain('CURRENCY_BASIS_UNPROVEN');
  });
});

describe('fix8-2 distribution amount and split-factor completeness', () => {
  const corePrices: PriceRow[] = ['2026-03-09', '2026-03-13'].map((date, index) => ({
    symbol: 'X', date, currency: 'EUR',
    open: new Decimal(100), high: new Decimal(100), low: new Decimal(100), close: new Decimal(100),
    adjClose: new Decimal(index === 0 ? 98 : 100), volume: 1n,
    sourceFile: 'prices:prices.csv', sourceRow: index + 2,
  }));

  function action(
    actionType: CorporateAction['actionType'], amount: number | undefined, sourceRow: number, currency = 'EUR',
  ): CorporateAction {
    return {
      symbol: 'X', exDate: EVENT_DATE, actionType, currency,
      cashAmount: amount === undefined ? undefined : new Decimal(amount),
      sourceFile: 'actions:actions.csv', sourceRow,
    };
  }

  function droppedAction(actionType?: DroppedRow['actionType']): DroppedRow {
    return {
      role: 'actions', file: 'actions:actions.csv', row: 8,
      code: actionType === undefined ? 'UNKNOWN_ACTION_TYPE' : 'INVALID_NUMBER',
      symbol: 'X', exDate: EVENT_DATE, actionType,
      reliableSymbol: true, reliableDate: true, reliableActionType: actionType !== undefined,
    };
  }

  function checkFor(
    actions: CorporateAction[], dropped: DroppedRow[] = [],
    dividendsFieldSemantics = CONFIG.dividendsFieldSemantics,
  ) {
    return checkDistributionEvents(corePrices, actions, { ...CONFIG, dividendsFieldSemantics }, dropped)[0]!;
  }

  it.each([
    {
      cash: undefined, gain: 3, semantics: 'INCLUDES_CAPITAL_GAINS', missingRow: 2,
      missingType: 'cash_dividend', total: 'cash total', cashText: 'unknown', gainText: '3',
    },
    {
      cash: 4, gain: undefined, semantics: 'INCLUDES_CAPITAL_GAINS', missingRow: 3,
      missingType: 'capital_gain_distribution', total: 'capital-gain total', cashText: '4', gainText: 'unknown',
    },
    {
      cash: undefined, gain: 3, semantics: 'ORDINARY_ONLY', missingRow: 2,
      missingType: 'cash_dividend', total: 'cash total', cashText: 'unknown', gainText: '3',
    },
  ] as const)('G-03 reports missing $missingType under $semantics', ({
    cash, gain, semantics, missingRow, missingType, total, cashText, gainText,
  }) => {
    const check = checkFor([action('cash_dividend', cash, 2), action('capital_gain_distribution', gain, 3)], [], semantics);
    const reason = `not computable (missing amount for actions:actions.csv:${missingRow})`;
    expect(check.categoryPresentations).toMatchObject({ cashDividend: cashText, capitalGain: gainText });
    expect(check.ordinaryComputable).toBe(false);
    expect(check.ordinaryAmount.toString()).toBe('0');
    expect(check.ordinaryUncomputableReason).toBe(reason);
    const record = check.supportingEvidence.find(({ formulaId }) => formulaId === 'DIST.ACTION_RECORD');
    expect(record?.observed).toContain(`cashDividend=${cashText}, ordinary=${reason}, capitalGain=${gainText},`);
    expect(record?.explanation).toContain(
      `A usable ${missingType} record (actions:actions.csv:${missingRow}) is missing its cash amount, so the ${total} is unknown.`,
    );
    const [finding] = distributionFindingDrafts([check]);
    expect(finding?.hypothesis).toContain(`(ordinary ${reason}, capital gain ${gainText})`);
    expect(check.interpretations.map(({ distributionAmount }) => distributionAmount))
      .toEqual([undefined, undefined, undefined, undefined]);
  });

  it.each([
    { extraCash: [], subtotal: '2' },
    { extraCash: [action('cash_dividend', 3, 4, 'USD')], subtotal: 'EUR 2 + USD 3' },
  ])('G-03 qualifies the usable cash subtotal $subtotal when a row has no amount', ({ extraCash, subtotal }) => {
    const check = checkFor([
      action('cash_dividend', 2, 2), action('cash_dividend', undefined, 3, 'GBP'), ...extraCash,
    ]);
    expect(check.categoryPresentations.cashDividend).toBe(`unknown (usable subtotal ${subtotal})`);
    expect(check.ordinaryUncomputableReason).toBe('not computable (missing amount for actions:actions.csv:3)');
  });

  it.each([
    { scenario: 'a dropped cash row', cash: 4, dropped: [droppedAction('cash_dividend')] },
    { scenario: 'a negated INCLUDES theory', cash: 2, dropped: [] },
    { scenario: 'a dropped unknown-type row', cash: 4, dropped: [droppedAction()] },
  ])('G-04 withholds all interpretation amounts with $scenario', ({ cash, dropped }) => {
    const check = checkFor([action('cash_dividend', cash, 2), action('capital_gain_distribution', 3, 3)], dropped);
    expect(check.interpretations.map(({ distributionAmount }) => distributionAmount))
      .toEqual([undefined, undefined, undefined, undefined]);
    if (cash === 2) {
      expect(check.counterEvidence.map(({ formulaId }) => formulaId)).toContain('DIST.FIELD_SEMANTICS_CONTRADICTION');
    }
  });

  it('G-04 retains TOTAL D with only a dropped ROC row', () => {
    const check = checkFor([
      action('cash_dividend', 4, 2), action('capital_gain_distribution', 3, 3),
    ], [droppedAction('return_of_capital')]);
    const total = check.interpretations.find(({ kind }) => kind === 'TOTAL');
    expect(total?.distributionAmount?.toString()).toBe('4');
    expect(total?.theoreticalMultiplier).toBeUndefined();
    expect(check.conclusion).toBe('INDETERMINATE');
  });

  it('G-04 withholds only the dependent amounts when one event lacks a capital-gain amount under ORDINARY_ONLY', () => {
    const check = checkFor([
      action('cash_dividend', 4, 2),
      { ...action('capital_gain_distribution', undefined, 3), exDate: '2026-03-11' },
    ], [], 'ORDINARY_ONLY');
    expect(check.intervalExDates).toEqual([EVENT_DATE, '2026-03-11']);
    expect(check.interpretations.map(({ kind, distributionAmount }) => [kind, distributionAmount?.toString()])).toEqual([
      ['ORDINARY_ONLY', '4'], ['TOTAL', undefined], ['DOUBLE_COUNT', undefined], ['UNKNOWN_COUNTED', undefined],
    ]);
  });

  it('G-05 reports an unknown stripped multiplier when a mistyped row could be another split', async () => {
    const finding = await findingFor([
      'X,2026-03-10,cash_dividend,2,,,EUR', 'X,2026-03-10,mistyped,1,,,EUR', SPLIT_ACTION,
    ]);
    expect(finding.status).toBe('INDETERMINATE');
    expect(JSON.stringify(finding)).not.toContain('1.96');
    expect(evidence(finding, 'DIST.SPLIT_FACTOR_STRIPPED')).toMatchObject({
      observed: 'unknown',
      explanation: expect.stringContaining('actions:actions.csv:3'),
      rowRefs: expect.arrayContaining([{ file: 'actions:actions.csv', row: 3 }]),
    });
    expect(finding.missingEvidence).toContain(
      'The split factor is unknown: dropped row with unknown type (actions:actions.csv:3) may be split records in the interval.',
    );
  });

  it.each([
    { scenario: 'mistyped row outside the interval', dropped: 'X,2026-03-08,mistyped,1,,,EUR', status: 'CONFIRMED_INCONSISTENCY' },
    { scenario: 'reliably cash-typed dropped row', dropped: 'X,2026-03-10,cash_dividend,bad,,,EUR', status: 'INDETERMINATE' },
  ])('G-05 retains a numeric stripped multiplier with a $scenario', async ({ dropped, status }) => {
    const finding = await findingFor(['X,2026-03-10,cash_dividend,2,,,EUR', dropped, SPLIT_ACTION]);
    expect(finding.status).toBe(status);
    expect(evidence(finding, 'DIST.SPLIT_FACTOR_STRIPPED')?.observed).toBe('1.96');
    expect(finding.hypothesis).toContain('after stripping the in-interval split factor 1.96');
    expect(finding.missingEvidence.join(' ')).not.toContain('The split factor is unknown');
  });

  it('G-05 breaks the cumulative observed chain across a possible dropped split', () => {
    const prices = [...corePrices, { ...corePrices[1]!, date: '2026-03-16', sourceRow: 4 }];
    const checks = checkDistributionEvents(prices, [
      action('cash_dividend', 2, 2),
      { ...action('stock_split', undefined, 3), splitNum: 2n, splitDen: 1n },
      { ...action('cash_dividend', 2, 4), exDate: '2026-03-16' },
    ], CONFIG, [droppedAction()]);
    expect(checks[0]?.mObserved?.toString()).toBe('0.98');
    expect(checks[0]?.mDistribution).toBeUndefined();
    expect(checks[1]?.mDistribution?.toString()).toBe('1');
    expect(checks.map(({ cumulativeObservedMultiplier }) => cumulativeObservedMultiplier)).toEqual([undefined, undefined]);
  });

  it.each([
    { count: 1, wording: '1 dropped action row falls in the interval and was dropped' },
    { count: 2, wording: '2 dropped action rows fall in the interval and were dropped' },
  ])('G-07 uses matching verbs for $count dropped action rows', async ({ count, wording }) => {
    const finding = await findingFor([
      'X,2026-03-10,cash_dividend,2,,,EUR',
      ...Array.from({ length: count }, () => 'X,2026-03-10,cash_dividend,bad,,,EUR'),
    ]);
    expect(evidence(finding, 'DIST.DROPPED_ACTION')?.explanation).toContain(wording);
    expect(finding.missingEvidence.join(' ')).toContain(wording);
  });

  it('G-06 computes ordinary as zero and TOTAL D as cash when cash equals capital gain', () => {
    const check = checkFor([action('cash_dividend', 2, 2), action('capital_gain_distribution', 2, 3)]);
    expect(check.ordinaryAmount.toString()).toBe('0');
    expect(check.interpretations.find(({ kind }) => kind === 'TOTAL')?.distributionAmount?.toString()).toBe('2');
  });
});
