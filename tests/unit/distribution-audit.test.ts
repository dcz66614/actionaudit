import Decimal from 'decimal.js';
import { describe, expect, it } from 'vitest';
import { decimalToString } from '../../src/core/decimal';
import {
  checkDistributionEvents,
  type DistributionCheck,
  type DistributionInterpretationKind,
} from '../../src/core/distribution-audit';
import {
  DEFAULT_AUDIT_CONFIG,
  type AuditConfig,
  type CorporateAction,
  type PriceRow,
} from '../../src/core/types';
import { loadFixture, runOracleOnCsvs } from './fixture-helpers';

const str = (value: Decimal | undefined) => (value === undefined ? undefined : decimalToString(value));

function interpretation(check: DistributionCheck, kind: DistributionInterpretationKind) {
  return check.interpretations.find((item) => item.kind === kind)!;
}

function priceRow(
  date: string, close: string, adjClose: string | undefined, sourceRow: number,
  currency = 'USD',
): PriceRow {
  const c = new Decimal(close);
  return {
    symbol: 'SYNTH', date, open: c, high: c, low: c, close: c,
    adjClose: adjClose === undefined ? undefined : new Decimal(adjClose),
    volume: 1000000n, currency, sourceFile: 'prices.csv', sourceRow,
  };
}

function cashAction(
  exDate: string,
  actionType: CorporateAction['actionType'],
  amount: string,
  sourceRow: number,
  currency = 'USD',
): CorporateAction {
  return {
    symbol: 'SYNTH', exDate, actionType, cashAmount: new Decimal(amount), currency,
    sourceFile: 'actions.csv', sourceRow,
  };
}

const TOTAL_RETURN_ORDINARY: AuditConfig = {
  ...DEFAULT_AUDIT_CONFIG,
  priceBasis: 'UNADJUSTED',
  volumeBasis: 'UNADJUSTED',
  adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
  dividendsFieldSemantics: 'ORDINARY_ONLY',
};

describe('distribution checks against fixtures and oracle (T007)', () => {
  it('AA-04: ordinary dividend matches the oracle and is CONSISTENT', () => {
    const fixture = loadFixture('AA-04');
    const checks = checkDistributionEvents(fixture.prices, fixture.actions, fixture.config);
    expect(checks).toHaveLength(1);
    const check = checks[0]!;
    const expected = (fixture.expected as { distributions: Record<string, string>[] }).distributions[0]!;
    expect(str(check.prevClose)).toBe(expected.prevClose);
    expect(str(check.fPrev)).toBe(expected.fPrev);
    expect(str(check.fEx)).toBe(expected.fEx);
    expect(str(check.mObserved)).toBe(expected.mObserved);
    expect(str(check.ordinaryAmount)).toBe(expected.ordinaryAmount);
    expect(str(interpretation(check, 'ORDINARY_ONLY').theoreticalMultiplier)).toBe(expected.mOrdinary);
    expect(str(interpretation(check, 'TOTAL').theoreticalMultiplier)).toBe(expected.mTotal);
    expect(str(interpretation(check, 'DOUBLE_COUNT').theoreticalMultiplier)).toBe(expected.mDoubleCount);
    expect(str(interpretation(check, 'UNKNOWN_COUNTED').theoreticalMultiplier)).toBe(expected.mUnknownCounted);
    expect(str(interpretation(check, 'ORDINARY_ONLY').residual)).toBe(expected.residualOrdinary);
    expect(interpretation(check, 'ORDINARY_ONLY').matches).toBe(true);
    expect(check.conclusion).toBe('CONSISTENT');
    expect(check.prevRowRef).toEqual({ file: 'prices.csv', row: 3 });
    expect(check.exRowRef).toEqual({ file: 'prices.csv', row: 4 });
    expect(check.supportingEvidence.length).toBeGreaterThan(0);
    expect(check.counterEvidence.length).toBeGreaterThan(0);
    expect(check.alternatives.length).toBeGreaterThan(0);
    expect(check.missingEvidence.length).toBeGreaterThan(0);
  });

  it('AA-05: capital-gain ambiguity stays INDETERMINATE under UNKNOWN semantics', () => {
    const fixture = loadFixture('AA-05');
    const check = checkDistributionEvents(fixture.prices, fixture.actions, fixture.config)[0]!;
    const expected = (fixture.expected as { distributions: Record<string, string>[] }).distributions[0]!;
    expect(str(check.mObserved)).toBe(expected.mObserved);
    expect(str(check.capitalGainAmount)).toBe(expected.capitalGainAmount);
    expect(str(interpretation(check, 'ORDINARY_ONLY').residual)).toBe(expected.residualOrdinary);
    expect(str(interpretation(check, 'TOTAL').residual)).toBe(expected.residualTotal);
    expect(str(interpretation(check, 'DOUBLE_COUNT').residual)).toBe(expected.residualDoubleCount);
    expect(interpretation(check, 'TOTAL').matches).toBe(true);
    expect(interpretation(check, 'ORDINARY_ONLY').matches).toBe(false);
    expect(interpretation(check, 'DOUBLE_COUNT').matches).toBe(false);
    expect(check.conclusion).toBe('INDETERMINATE');
    expect(check.conditionalNote).toMatch(/total/i);
  });

  it('AA-05 data is CONSISTENT under ORDINARY_ONLY: the field semantics do not narrow the total-return expectation', () => {
    const fixture = loadFixture('AA-05');
    const check = checkDistributionEvents(fixture.prices, fixture.actions, {
      ...fixture.config, dividendsFieldSemantics: 'ORDINARY_ONLY',
    })[0]!;
    // Book §6.3: ORDINARY_ONLY declares the Dividends field content, not the
    // adjustment scope. Under TOTAL_RETURN_ADJUSTED the expected multiplier
    // counts the total distribution once, and AA-05 observed matches it.
    expect(interpretation(check, 'TOTAL').matches).toBe(true);
    expect(check.conclusion).toBe('CONSISTENT');
    expect(check.code).toBeUndefined();
  });

  it('flags an unadjusted capital gain under both field-semantics declarations', () => {
    const prices = [
      priceRow('2026-06-12', '100', '98.8', 2),
      priceRow('2026-06-15', '100', '100', 3),
    ];
    // R-06: cash_dividend transcribes the Dividends field, so the
    // INCLUDES_CAPITAL_GAINS arm records the field total 4.20
    // (ordinary 1.20 + capital gain 3.00), from which the audit derives
    // the ordinary amount 1.20.
    const arms = [
      {
        dividendsFieldSemantics: 'ORDINARY_ONLY' as const,
        actions: [
          cashAction('2026-06-15', 'cash_dividend', '1.20', 2),
          cashAction('2026-06-15', 'capital_gain_distribution', '3.00', 3),
        ],
      },
      {
        dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS' as const,
        actions: [
          cashAction('2026-06-15', 'cash_dividend', '4.20', 2),
          cashAction('2026-06-15', 'capital_gain_distribution', '3.00', 3),
        ],
      },
    ];
    for (const { dividendsFieldSemantics, actions } of arms) {
      const check = checkDistributionEvents(prices, actions, {
        ...TOTAL_RETURN_ORDINARY, dividendsFieldSemantics,
      })[0]!;
      expect(str(check.mObserved)).toBe('0.988');
      expect(interpretation(check, 'ORDINARY_ONLY').matches).toBe(true);
      expect(interpretation(check, 'TOTAL').matches).toBe(false);
      expect(check.conclusion).toBe('CONFIRMED_INCONSISTENCY');
      expect(check.code).toBe('CAPITAL_GAIN_NOT_ADJUSTED');
      const entry = check.counterEvidence.find(
        (item) => item.formulaId === 'DIST.CAPITAL_GAIN_NOT_ADJUSTED',
      );
      expect(entry).toBeDefined();
      expect(entry!.observed).toBe('0.988');
      expect(entry!.expected).toBe('0.958');
      expect(entry!.rowRefs.length).toBeGreaterThan(0);
      expect(entry!.explanation).toMatch(/capital-gain/i);
    }
  });

  it('flags a double-counted capital gain under ORDINARY_ONLY as well', () => {
    const prices = [
      priceRow('2026-06-12', '100', '92.8', 2),
      priceRow('2026-06-15', '100', '100', 3),
    ];
    const actions = [
      cashAction('2026-06-15', 'cash_dividend', '1.20', 2),
      cashAction('2026-06-15', 'capital_gain_distribution', '3.00', 3),
    ];
    const check = checkDistributionEvents(prices, actions, TOTAL_RETURN_ORDINARY)[0]!;
    expect(str(check.mObserved)).toBe('0.928');
    expect(interpretation(check, 'DOUBLE_COUNT').matches).toBe(true);
    expect(interpretation(check, 'TOTAL').matches).toBe(false);
    expect(check.conclusion).toBe('CONFIRMED_INCONSISTENCY');
    expect(check.code).toBe('CAPITAL_GAIN_DOUBLE_COUNT');
  });

  it('treats a zero capital gain as ordinary equals total under INCLUDES_CAPITAL_GAINS', () => {
    const fixture = loadFixture('AA-04');
    const check = checkDistributionEvents(fixture.prices, fixture.actions, {
      ...fixture.config, dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
    })[0]!;
    expect(str(check.capitalGainAmount)).toBe('0');
    expect(interpretation(check, 'ORDINARY_ONLY').matches).toBe(true);
    expect(interpretation(check, 'TOTAL').matches).toBe(true);
    expect(check.conclusion).toBe('CONSISTENT');
    expect(check.code).toBeUndefined();
  });

  it('stays CONSISTENT when a tiny capital gain puts TOTAL and DOUBLE_COUNT both within tolerance', () => {
    const prices = [
      priceRow('2026-06-12', '100', '98.7', 2),
      priceRow('2026-06-15', '100', '100', 3),
    ];
    // R-06: the INCLUDES arm records the field total 1.25 (= 1.20 + 0.05).
    const arms = [
      {
        dividendsFieldSemantics: 'ORDINARY_ONLY' as const,
        actions: [
          cashAction('2026-06-15', 'cash_dividend', '1.20', 2),
          cashAction('2026-06-15', 'capital_gain_distribution', '0.05', 3),
        ],
      },
      {
        dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS' as const,
        actions: [
          cashAction('2026-06-15', 'cash_dividend', '1.25', 2),
          cashAction('2026-06-15', 'capital_gain_distribution', '0.05', 3),
        ],
      },
    ];
    for (const { dividendsFieldSemantics, actions } of arms) {
      const check = checkDistributionEvents(prices, actions, {
        ...TOTAL_RETURN_ORDINARY, dividendsFieldSemantics,
      })[0]!;
      expect(str(check.mObserved)).toBe('0.987');
      // Matching is pure tolerance: TOTAL (0.9875) and DOUBLE_COUNT (0.987)
      // are both within 0.1% of the observation, so the total-return
      // expectation is supported and no double-count verdict may fire.
      expect(interpretation(check, 'TOTAL').matches).toBe(true);
      expect(interpretation(check, 'DOUBLE_COUNT').matches).toBe(true);
      expect(interpretation(check, 'ORDINARY_ONLY').matches).toBe(false);
      expect(check.conclusion).toBe('CONSISTENT');
      expect(check.code).toBeUndefined();
    }
  });

  it('field-style records are CONSISTENT under INCLUDES_CAPITAL_GAINS counted once (R-06)', () => {
    // AA-05 prices (m = 0.958) with field-style records: the Dividends
    // field total 4.20 already includes the 3.00 capital gain.
    const fixture = loadFixture('AA-05');
    const actions = [
      cashAction('2026-06-15', 'cash_dividend', '4.20', 2),
      cashAction('2026-06-15', 'capital_gain_distribution', '3.00', 3),
    ];
    const check = checkDistributionEvents(fixture.prices, actions, {
      ...fixture.config, dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
    })[0]!;
    expect(str(check.ordinaryAmount)).toBe('1.2');
    expect(check.conclusion).toBe('CONSISTENT');
    expect(interpretation(check, 'DOUBLE_COUNT').matches).toBe(false);
  });

  it('AA-05 literal records contradict an INCLUDES_CAPITAL_GAINS declaration (R-06)', () => {
    // AA-05 records cash_dividend 1.20 with a 3.00 capital gain; a field
    // that included the gain could not total less than the gain itself.
    const fixture = loadFixture('AA-05');
    const check = checkDistributionEvents(fixture.prices, fixture.actions, {
      ...fixture.config, dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
    })[0]!;
    expect(check.conclusion).toBe('INDETERMINATE');
    expect(check.counterEvidence.some(
      (item) => item.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION',
    )).toBe(true);
  });

  it('flags a double-counted capital gain under INCLUDES_CAPITAL_GAINS', () => {
    const prices = [
      priceRow('2026-06-12', '100', '92.8', 2),
      priceRow('2026-06-15', '100', '100', 3),
    ];
    // R-06 field-style records: Dividends field total 4.20 (includes the
    // 3.00 gain); the provider added the gain again (D = 7.20 -> 0.928).
    const actions = [
      cashAction('2026-06-15', 'cash_dividend', '4.20', 2),
      cashAction('2026-06-15', 'capital_gain_distribution', '3.00', 3),
    ];
    const check = checkDistributionEvents(prices, actions, {
      ...TOTAL_RETURN_ORDINARY, dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
    })[0]!;
    expect(str(check.mObserved)).toBe('0.928');
    expect(interpretation(check, 'DOUBLE_COUNT').matches).toBe(true);
    expect(check.conclusion).toBe('CONFIRMED_INCONSISTENCY');
    expect(check.code).toBe('CAPITAL_GAIN_DOUBLE_COUNT');
    expect(check.counterEvidence.map((item) => item.explanation).join(' ')).toMatch(/double/i);
  });

  it('AA-06: unknown distribution downgrades even when the counted interpretation matches', () => {
    const fixture = loadFixture('AA-06');
    const check = checkDistributionEvents(fixture.prices, fixture.actions, fixture.config)[0]!;
    const expected = (fixture.expected as { distributions: Record<string, string>[] }).distributions[0]!;
    expect(str(check.unknownAmount)).toBe(expected.unknownAmount);
    expect(check.hasUnknownDistribution).toBe(true);
    expect(interpretation(check, 'UNKNOWN_COUNTED').matches).toBe(true);
    expect(check.conclusion).toBe('INDETERMINATE');
  });

  it('unknown semantics downgrade 100%: never CONSISTENT, never CONFIRMED', () => {
    const fixture = loadFixture('AA-05');
    const variants: AuditConfig[] = [
      { ...fixture.config, adjCloseSemantics: 'UNKNOWN', dividendsFieldSemantics: 'ORDINARY_ONLY' },
      { ...fixture.config, adjCloseSemantics: 'UNKNOWN', dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS' },
      { ...fixture.config, adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED', dividendsFieldSemantics: 'UNKNOWN' },
      { ...fixture.config, adjCloseSemantics: 'PROVIDER_DEFINED', dividendsFieldSemantics: 'ORDINARY_ONLY' },
      { ...fixture.config, adjCloseSemantics: 'PROVIDER_DEFINED', dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS' },
      { ...fixture.config, adjCloseSemantics: 'PROVIDER_DEFINED', dividendsFieldSemantics: 'UNKNOWN' },
      { ...fixture.config, adjCloseSemantics: 'UNKNOWN', dividendsFieldSemantics: 'UNKNOWN' },
    ];
    for (const config of variants) {
      const check = checkDistributionEvents(fixture.prices, fixture.actions, config)[0]!;
      expect(check.conclusion).toBe('INDETERMINATE');
      expect(check.conditionalNote).toBeDefined();
    }
  });

  it('confirms inconsistency when the observed multiplier violates the declared semantics', () => {
    const prices = [
      priceRow('2026-04-14', '100', '95', 2),
      priceRow('2026-04-15', '100', '100', 3),
    ];
    const check = checkDistributionEvents(
      prices, [cashAction('2026-04-15', 'cash_dividend', '2.00', 2)], TOTAL_RETURN_ORDINARY,
    )[0]!;
    expect(interpretation(check, 'ORDINARY_ONLY').matches).toBe(false);
    expect(check.conclusion).toBe('CONFIRMED_INCONSISTENCY');
  });
});

describe('distribution downgrades and grouping (T007)', () => {
  it('is INDETERMINATE when adjClose is missing', () => {
    const prices = [
      priceRow('2026-04-14', '100', undefined, 2),
      priceRow('2026-04-15', '100', '100', 3),
    ];
    const check = checkDistributionEvents(
      prices, [cashAction('2026-04-15', 'cash_dividend', '2.00', 2)], TOTAL_RETURN_ORDINARY,
    )[0]!;
    expect(check.mObserved).toBeUndefined();
    expect(check.conclusion).toBe('INDETERMINATE');
    expect(check.missingEvidence.join(' ')).toMatch(/adj/i);
  });

  it('is INDETERMINATE when the previous close is missing', () => {
    const prices = [priceRow('2026-04-15', '100', '100', 2)];
    const check = checkDistributionEvents(
      prices, [cashAction('2026-04-15', 'cash_dividend', '2.00', 2)], TOTAL_RETURN_ORDINARY,
    )[0]!;
    expect(check.conclusion).toBe('INDETERMINATE');
    expect(check.missingEvidence.join(' ')).toMatch(/previous|prior/i);
  });

  it('is INDETERMINATE on a currency conflict', () => {
    const prices = [
      priceRow('2026-04-14', '100', '98', 2),
      priceRow('2026-04-15', '100', '100', 3),
    ];
    const check = checkDistributionEvents(
      prices, [cashAction('2026-04-15', 'cash_dividend', '2.00', 2, 'EUR')], TOTAL_RETURN_ORDINARY,
    )[0]!;
    expect(check.conclusion).toBe('INDETERMINATE');
    expect(check.missingEvidence.join(' ')).toMatch(/currenc/i);
  });

  it('does not equate return of capital with an ordinary dividend', () => {
    const prices = [
      priceRow('2026-04-14', '100', '98', 2),
      priceRow('2026-04-15', '100', '100', 3),
    ];
    const actions = [
      cashAction('2026-04-15', 'cash_dividend', '2.00', 2),
      cashAction('2026-04-15', 'return_of_capital', '1.00', 3),
    ];
    const check = checkDistributionEvents(prices, actions, TOTAL_RETURN_ORDINARY)[0]!;
    expect(str(check.returnOfCapitalAmount)).toBe('1');
    expect(str(interpretation(check, 'ORDINARY_ONLY').distributionAmount)).toBe('2');
    expect(str(interpretation(check, 'TOTAL').distributionAmount)).toBe('2');
    expect(check.conclusion).toBe('INDETERMINATE');
    const text = [
      ...check.supportingEvidence, ...check.counterEvidence,
    ].map((item) => item.explanation).join(' ') + check.missingEvidence.join(' ');
    expect(text).toMatch(/return of capital/i);
  });

  it('merges same-day distributions into one check', () => {
    const prices = [
      priceRow('2026-04-14', '100', '98', 2),
      priceRow('2026-04-15', '100', '100', 3),
    ];
    const actions = [
      cashAction('2026-04-15', 'cash_dividend', '1.00', 2),
      cashAction('2026-04-15', 'cash_dividend', '1.00', 3),
    ];
    const checks = checkDistributionEvents(prices, actions, TOTAL_RETURN_ORDINARY);
    expect(checks).toHaveLength(1);
    expect(str(checks[0]!.ordinaryAmount)).toBe('2');
    expect(checks[0]!.actionRefs).toHaveLength(2);
    expect(checks[0]!.conclusion).toBe('CONSISTENT');
  });

  it('accumulates multipliers across ex-dates in line with the oracle', () => {
    const pricesCsv = [
      'symbol,date,open,high,low,close,adj_close,volume,currency',
      'SYNTH,2026-04-13,100,100,100,100,98,1000000,USD',
      'SYNTH,2026-04-14,100,100,100,100,98,1000000,USD',
      'SYNTH,2026-04-15,100,100,100,100,100,1000000,USD',
      'SYNTH,2026-04-16,100,100,100,100,97,1000000,USD',
      'SYNTH,2026-04-17,100,100,100,100,100,1000000,USD',
      '',
    ].join('\n');
    const actionsCsv = [
      'symbol,ex_date,action_type,cash_amount,currency,split_num,split_den,source_ref',
      'SYNTH,2026-04-15,cash_dividend,2.00,USD,,,multi',
      'SYNTH,2026-04-17,cash_dividend,3.00,USD,,,multi',
      '',
    ].join('\n');
    const oracle = runOracleOnCsvs({ 'prices.csv': pricesCsv, 'actions.csv': actionsCsv }) as {
      distributions: {
        mObserved: string;
        mDistribution: string;
        mOrdinary: string;
        cumulativeObserved: string;
        cumulativeTheoreticalOrdinary: string;
      }[];
    };
    const prices = [
      priceRow('2026-04-13', '100', '98', 2),
      priceRow('2026-04-14', '100', '98', 3),
      priceRow('2026-04-15', '100', '100', 4),
      priceRow('2026-04-16', '100', '97', 5),
      priceRow('2026-04-17', '100', '100', 6),
    ];
    const actions = [
      cashAction('2026-04-15', 'cash_dividend', '2.00', 2),
      cashAction('2026-04-17', 'cash_dividend', '3.00', 3),
    ];
    const checks = checkDistributionEvents(prices, actions, TOTAL_RETURN_ORDINARY);
    expect(checks).toHaveLength(2);
    expect(checks.map((check) => str(check.mObserved))).toEqual(
      oracle.distributions.map((item) => item.mObserved),
    );
    expect(checks.map((check) => str(check.mDistribution))).toEqual(
      oracle.distributions.map((item) => item.mDistribution),
    );
    // R-18: cumulative values come from the oracle's own chain, not from
    // multiplying TypeScript-side multipliers in the test.
    expect(checks.map((check) => str(check.cumulativeObservedMultiplier))).toEqual(
      oracle.distributions.map((item) => item.cumulativeObserved),
    );
    expect(checks.map((check) => str(interpretation(check, 'ORDINARY_ONLY').cumulativeTheoreticalMultiplier)))
      .toEqual(oracle.distributions.map((item) => item.cumulativeTheoreticalOrdinary));
    expect(checks.map((check) => check.conclusion)).toEqual(['CONSISTENT', 'CONSISTENT']);
  });

  it('is deterministic across repeated runs', () => {
    const fixture = loadFixture('AA-05');
    const summarize = () =>
      checkDistributionEvents(fixture.prices, fixture.actions, fixture.config).map((check) => ({
        conclusion: check.conclusion,
        mObserved: str(check.mObserved),
        matches: check.interpretations.map((item) => item.matches),
      }));
    expect(summarize()).toEqual(summarize());
  });
});
