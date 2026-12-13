import Decimal from 'decimal.js';
import { describe, expect, it } from 'vitest';
import { decimalToString } from '../../src/core/decimal';
import {
  SPLIT_WINDOW_SIZE,
  checkSplitEvent,
  checkSplitEvents,
  cumulativeSplitFactors,
  priceWindows,
  splitFactor,
} from '../../src/core/split-audit';
import { DEFAULT_AUDIT_CONFIG, type AuditConfig, type PriceRow } from '../../src/core/types';
import { loadFixture, runOracleOnCsvs } from './fixture-helpers';

const str = (value: Decimal | undefined) => (value === undefined ? undefined : decimalToString(value));

function priceRow(date: string, close: string, volume: bigint, sourceRow: number): PriceRow {
  const c = new Decimal(close);
  return {
    symbol: 'SYNTH', date, open: c, high: c, low: c, close: c,
    adjClose: c, volume, currency: 'USD', sourceFile: 'prices.csv', sourceRow,
  };
}

const UNADJUSTED: AuditConfig = {
  ...DEFAULT_AUDIT_CONFIG, priceBasis: 'UNADJUSTED', volumeBasis: 'UNADJUSTED',
};

describe('split factor math (T005)', () => {
  it('computes rational factors for 2:1, 3:2, and reverse splits', () => {
    const two = splitFactor(2n, 1n);
    expect(str(two.ratio)).toBe('2');
    expect(str(two.priceFactor)).toBe('0.5');
    expect(str(two.volumeFactor)).toBe('2');

    const threeTwo = splitFactor(3n, 2n);
    expect(str(threeTwo.ratio)).toBe('1.5');
    expect(str(threeTwo.priceFactor)).toBe('0.6666666666666666666666666667');
    expect(str(threeTwo.volumeFactor)).toBe('1.5');

    const reverse = splitFactor(1n, 5n);
    expect(str(reverse.ratio)).toBe('0.2');
    expect(str(reverse.priceFactor)).toBe('5');
    expect(str(reverse.volumeFactor)).toBe('0.2');
  });

  it('keeps price and volume factors reciprocal within decimal precision', () => {
    const pairs: [bigint, bigint][] = [
      [2n, 1n], [3n, 1n], [3n, 2n], [4n, 3n], [1n, 5n], [7n, 3n], [20n, 1n], [1n, 20n],
    ];
    for (const [num, den] of pairs) {
      const factor = splitFactor(num, den);
      const product = factor.priceFactor.mul(factor.volumeFactor);
      expect(product.minus(1).abs().lte(new Decimal('1e-27')), `${num}/${den}`).toBe(true);
    }
    const cumulative = cumulativeSplitFactors([splitFactor(2n, 1n), splitFactor(3n, 2n)]);
    // Sequential 28-digit multiplication, matching the Python oracle exactly:
    // 0.5 * 0.6666666666666666666666666667 rounds to ...334, not 1/3's ...333.
    expect(str(cumulative.priceFactor)).toBe('0.3333333333333333333333333334');
    expect(str(cumulative.volumeFactor)).toBe('3');
    expect(cumulative.priceFactor.mul(cumulative.volumeFactor).minus(1).abs().lte(new Decimal('1e-27'))).toBe(true);
  });

  it('uses at most five trading days on each side of the window', () => {
    expect(SPLIT_WINDOW_SIZE).toBe(5);
    const rows = [
      priceRow('2026-03-02', '999', 1n, 2),
      priceRow('2026-03-03', '999', 1n, 3),
      priceRow('2026-03-04', '100', 1000000n, 4),
      priceRow('2026-03-05', '100', 1000000n, 5),
      priceRow('2026-03-06', '100', 1000000n, 6),
      priceRow('2026-03-07', '100', 1000000n, 7),
      priceRow('2026-03-08', '100', 1000000n, 8),
      priceRow('2026-03-09', '50', 2000000n, 9),
    ];
    const { pre, post } = priceWindows(rows, '2026-03-09');
    expect(pre.map((row) => row.date)).toEqual([
      '2026-03-04', '2026-03-05', '2026-03-06', '2026-03-07', '2026-03-08',
    ]);
    expect(post.map((row) => row.date)).toEqual(['2026-03-09']);
  });
});

describe('split event checks against fixtures and oracle (T005)', () => {
  it('AA-01: clean 2:1 split is CONSISTENT and matches the oracle', () => {
    const fixture = loadFixture('AA-01');
    const checks = checkSplitEvents(fixture.prices, fixture.actions, fixture.config);
    expect(checks).toHaveLength(1);
    const check = checks[0]!;
    const expected = fixture.expected as {
      splits: { ratio: string; priceFactor: string; volumeFactor: string }[];
      splitWindow: Record<string, string>;
    };
    expect(str(check.factor.ratio)).toBe(expected.splits[0]!.ratio);
    expect(str(check.factor.priceFactor)).toBe(expected.splits[0]!.priceFactor);
    expect(str(check.factor.volumeFactor)).toBe(expected.splits[0]!.volumeFactor);
    expect(str(check.preMedianClose)).toBe(expected.splitWindow.preMedianClose);
    expect(str(check.postMedianClose)).toBe(expected.splitWindow.postMedianClose);
    expect(str(check.price.observedRatio)).toBe(expected.splitWindow.priceRatio);
    expect(str(check.volume.observedRatio)).toBe(expected.splitWindow.volumeRatio);
    expect(str(check.expectedPostClose)).toBe(expected.splitWindow.expectedPostCloseUnadjusted);
    expect(check.price.supported).toBe(true);
    expect(check.volume.supported).toBe(true);
    expect(check.conclusion).toBe('CONSISTENT');
    expect(check.actionRef).toEqual({ file: 'actions.csv', row: 2 });
    expect(check.preRowRefs.map((ref) => ref.row)).toEqual([2, 3, 4]);
    expect(check.postRowRefs.map((ref) => ref.row)).toEqual([5, 6, 7]);
    expect(check.supportingEvidence.length).toBeGreaterThan(0);
    expect(check.alternatives.length).toBeGreaterThan(0);
    expect(check.missingEvidence.length).toBeGreaterThan(0);
  });

  it('AA-02: split-adjusted history is CONSISTENT under the declared basis', () => {
    const fixture = loadFixture('AA-02');
    const check = checkSplitEvents(fixture.prices, fixture.actions, fixture.config)[0]!;
    expect(str(check.price.expectedRatio)).toBe('1');
    expect(str(check.price.observedRatio)).toBe('1');
    expect(check.price.supported).toBe(true);
    expect(check.volume.supported).toBe(true);
    expect(check.conclusion).toBe('CONSISTENT');

    // The same adjusted history contradicts an UNADJUSTED declaration.
    const contradicted = checkSplitEvent(fixture.prices, fixture.actions[0]!, UNADJUSTED);
    expect(contradicted.price.supported).toBe(false);
    expect(contradicted.conclusion).toBe('CONFIRMED_INCONSISTENCY');
  });

  it('UNKNOWN price basis reports observed ratios but never CONSISTENT', () => {
    const fixture = loadFixture('AA-01');
    const check = checkSplitEvent(fixture.prices, fixture.actions[0]!, {
      ...fixture.config, priceBasis: 'UNKNOWN',
    });
    expect(str(check.price.observedRatio)).toBe('2');
    expect(check.price.expectedRatio).toBeUndefined();
    expect(check.price.supported).toBeUndefined();
    expect(check.conclusion).toBe('INDETERMINATE');
  });

  it('UNKNOWN volume basis never yields CONSISTENT even when price checks out', () => {
    const fixture = loadFixture('AA-01');
    const check = checkSplitEvent(fixture.prices, fixture.actions[0]!, {
      ...fixture.config, volumeBasis: 'UNKNOWN',
    });
    expect(check.price.supported).toBe(true);
    expect(check.volume.supported).toBeUndefined();
    expect(check.conclusion).toBe('INDETERMINATE');
    expect(check.missingEvidence.join(' ')).toMatch(/volume basis/i);
  });

  it('zero pre-split median volume downgrades to INDETERMINATE', () => {
    const fixture = loadFixture('AA-01');
    const zeroVolume = fixture.prices.map((row) =>
      row.date < '2026-03-09' ? { ...row, volume: 0n } : row,
    );
    const check = checkSplitEvent(zeroVolume, fixture.actions[0]!, fixture.config);
    expect(check.price.supported).toBe(true);
    expect(check.volume.observedRatio).toBeUndefined();
    expect(check.conclusion).toBe('INDETERMINATE');
  });

  it('confirms an inconsistency when the observed ratio matches a different concrete factor (R-07)', () => {
    const fixture = loadFixture('AA-01');
    // Post-split closes stay at 100: the observed ratio 1.0 matches the
    // no-split-effect candidate while refuting the recorded 2:1 factor, so
    // the data deterministically follow a different concrete factor.
    const unadjusted = fixture.prices.map((row) =>
      row.date >= '2026-03-09' ? { ...row, close: new Decimal('100') } : row,
    );
    const check = checkSplitEvent(unadjusted, fixture.actions[0]!, fixture.config);
    expect(check.price.supported).toBe(false);
    expect(check.conclusion).toBe('CONFIRMED_INCONSISTENCY');
    expect(check.counterEvidence.some(
      (item) => item.formulaId === 'SPLIT.ALTERNATIVE_FACTOR_MATCH',
    )).toBe(true);
  });

  it('only suspects an anomaly when the deviation matches no concrete factor (R-07)', () => {
    const fixture = loadFixture('AA-01');
    // Post-split closes at 60 (split plus a market rally): ratio 1.667
    // deviates from 2 beyond tolerance but matches no candidate factor, so
    // market movement remains a reasonable explanation.
    const rallied = fixture.prices.map((row) =>
      row.date >= '2026-03-09' ? { ...row, close: new Decimal('60') } : row,
    );
    const check = checkSplitEvent(rallied, fixture.actions[0]!, fixture.config);
    expect(check.price.supported).toBe(false);
    expect(check.conclusion).toBe('SUSPECTED_ANOMALY');
    expect(check.counterEvidence.some(
      (item) => item.formulaId === 'SPLIT.PRICE_DEVIATION_UNCONFIRMED',
    )).toBe(true);
  });

  it('downgrades to SUSPECTED when only the weak volume evidence contradicts', () => {
    const fixture = loadFixture('AA-01');
    const flatVolume = fixture.prices.map((row) =>
      row.date >= '2026-03-09' ? { ...row, volume: 1000000n } : row,
    );
    const check = checkSplitEvent(flatVolume, fixture.actions[0]!, fixture.config);
    expect(check.price.supported).toBe(true);
    expect(check.volume.supported).toBe(false);
    expect(check.conclusion).toBe('SUSPECTED_ANOMALY');
  });

  it('is INDETERMINATE when the event has no post window', () => {
    const fixture = loadFixture('AA-01');
    const lateAction = { ...fixture.actions[0]!, exDate: '2026-04-01' };
    const check = checkSplitEvent(fixture.prices, lateAction, fixture.config);
    expect(check.conclusion).toBe('INDETERMINATE');
    expect(check.missingEvidence.join(' ')).toMatch(/window|窗口/i);
  });

  it('matches oracle cumulative factors across multiple events', () => {
    // Five rows per segment keep each event's 5-day window inside its own segment.
    const segment = (dates: string[], close: string, volume: string) =>
      dates.map((date) => `SYNTH,${date},${close},${close},${close},${close},${close},${volume},USD`);
    const pricesCsv = [
      'symbol,date,open,high,low,close,adj_close,volume,currency',
      ...segment(['2026-03-02', '2026-03-03', '2026-03-04', '2026-03-05', '2026-03-06'], '120', '1000'),
      ...segment(['2026-03-09', '2026-03-10', '2026-03-11', '2026-03-12', '2026-03-13'], '60', '2000'),
      ...segment(['2026-03-16', '2026-03-17', '2026-03-18', '2026-03-19', '2026-03-20'], '40', '3000'),
      '',
    ].join('\n');
    const actionsCsv = [
      'symbol,ex_date,action_type,cash_amount,currency,split_num,split_den,source_ref',
      'SYNTH,2026-03-09,stock_split,,,2,1,multi',
      'SYNTH,2026-03-16,stock_split,,,3,2,multi',
      '',
    ].join('\n');
    const oracle = runOracleOnCsvs({ 'prices.csv': pricesCsv, 'actions.csv': actionsCsv }) as {
      cumulativePriceFactor: string;
      cumulativeVolumeFactor: string;
      cumulativeBySymbol: Record<string, { cumulativePriceFactor: string; cumulativeVolumeFactor: string }>;
      splits: { priceFactor: string; volumeFactor: string }[];
      splitWindows: { exDate: string; priceRatio: string; volumeRatio: string }[];
    };
    const cumulative = cumulativeSplitFactors([splitFactor(2n, 1n), splitFactor(3n, 2n)]);
    expect(str(cumulative.priceFactor)).toBe(oracle.cumulativePriceFactor);
    expect(str(cumulative.volumeFactor)).toBe(oracle.cumulativeVolumeFactor);
    expect(str(splitFactor(3n, 2n).priceFactor)).toBe(oracle.splits[1]!.priceFactor);
    // R-18: per-symbol cumulative factors and per-split windows.
    expect(oracle.cumulativeBySymbol.SYNTH).toEqual({
      cumulativePriceFactor: oracle.cumulativePriceFactor,
      cumulativeVolumeFactor: oracle.cumulativeVolumeFactor,
    });
    expect(oracle.splitWindows.map((window) => window.exDate)).toEqual(['2026-03-09', '2026-03-16']);
    expect(oracle.splitWindows.map((window) => window.priceRatio)).toEqual(['2', '1.5']);

    const segmentRows = (dates: string[], close: string, volume: bigint, firstRow: number) =>
      dates.map((date, index) => priceRow(date, close, volume, firstRow + index));
    const rows = [
      ...segmentRows(['2026-03-02', '2026-03-03', '2026-03-04', '2026-03-05', '2026-03-06'], '120', 1000n, 2),
      ...segmentRows(['2026-03-09', '2026-03-10', '2026-03-11', '2026-03-12', '2026-03-13'], '60', 2000n, 7),
      ...segmentRows(['2026-03-16', '2026-03-17', '2026-03-18', '2026-03-19', '2026-03-20'], '40', 3000n, 12),
    ];
    const actions = [
      {
        symbol: 'SYNTH', exDate: '2026-03-09', actionType: 'stock_split' as const,
        splitNum: 2n, splitDen: 1n, sourceFile: 'actions.csv', sourceRow: 2,
      },
      {
        symbol: 'SYNTH', exDate: '2026-03-16', actionType: 'stock_split' as const,
        splitNum: 3n, splitDen: 2n, sourceFile: 'actions.csv', sourceRow: 3,
      },
    ];
    const checks = checkSplitEvents(rows, actions, UNADJUSTED);
    expect(checks.map((check) => check.conclusion)).toEqual(['CONSISTENT', 'CONSISTENT']);
    // TS window ratios equal the oracle's isolated per-split windows.
    expect(checks.map((check) => str(check.price.observedRatio))).toEqual(
      oracle.splitWindows.map((window) => window.priceRatio),
    );
    expect(checks.map((check) => str(check.volume.observedRatio))).toEqual(
      oracle.splitWindows.map((window) => window.volumeRatio),
    );
  });

  it('accumulates split factors per symbol in line with the oracle (R-18)', () => {
    const pricesCsv = [
      'symbol,date,open,high,low,close,adj_close,volume,currency',
      'AAA,2026-03-02,100,100,100,100,100,1000,USD',
      'AAA,2026-03-03,100,100,100,100,100,1000,USD',
      'AAA,2026-03-04,50,50,50,50,50,2000,USD',
      'AAA,2026-03-05,50,50,50,50,50,2000,USD',
      'BBB,2026-03-02,90,90,90,90,90,900,USD',
      'BBB,2026-03-03,90,90,90,90,90,900,USD',
      'BBB,2026-03-04,30,30,30,30,30,2700,USD',
      'BBB,2026-03-05,30,30,30,30,30,2700,USD',
      'BBB,2026-03-06,15,15,15,15,15,5400,USD',
      'BBB,2026-03-09,15,15,15,15,15,5400,USD',
      '',
    ].join('\n');
    const actionsCsv = [
      'symbol,ex_date,action_type,cash_amount,currency,split_num,split_den,source_ref',
      'AAA,2026-03-04,stock_split,,,2,1,multi',
      'BBB,2026-03-04,stock_split,,,3,1,multi',
      'BBB,2026-03-06,stock_split,,,2,1,multi',
      '',
    ].join('\n');
    const oracle = runOracleOnCsvs({ 'prices.csv': pricesCsv, 'actions.csv': actionsCsv }) as {
      cumulativeBySymbol: Record<string, { cumulativePriceFactor: string; cumulativeVolumeFactor: string }>;
    };
    // AAA: one 2:1 split. BBB: 3:1 then 2:1. A single global product
    // (the pre-R-18 oracle) would report 1/12 for both symbols.
    expect(oracle.cumulativeBySymbol.AAA).toEqual({
      cumulativePriceFactor: '0.5', cumulativeVolumeFactor: '2',
    });
    expect(oracle.cumulativeBySymbol.BBB).toEqual({
      cumulativePriceFactor: '0.1666666666666666666666666666', cumulativeVolumeFactor: '6',
    });
    const aaa = cumulativeSplitFactors([splitFactor(2n, 1n)]);
    const bbb = cumulativeSplitFactors([splitFactor(3n, 1n), splitFactor(2n, 1n)]);
    expect(str(aaa.priceFactor)).toBe(oracle.cumulativeBySymbol.AAA!.cumulativePriceFactor);
    expect(str(bbb.priceFactor)).toBe(oracle.cumulativeBySymbol.BBB!.cumulativePriceFactor);
    expect(str(bbb.volumeFactor)).toBe(oracle.cumulativeBySymbol.BBB!.cumulativeVolumeFactor);
  });

  it('matches the oracle on a reverse split', () => {
    const pricesCsv = [
      'symbol,date,open,high,low,close,adj_close,volume,currency',
      'SYNTH,2026-03-02,10,10,10,10,10,5000,USD',
      'SYNTH,2026-03-03,10,10,10,10,10,5000,USD',
      'SYNTH,2026-03-04,50,50,50,50,50,1000,USD',
      'SYNTH,2026-03-05,50,50,50,50,50,1000,USD',
      '',
    ].join('\n');
    const actionsCsv = [
      'symbol,ex_date,action_type,cash_amount,currency,split_num,split_den,source_ref',
      'SYNTH,2026-03-04,reverse_split,,,1,5,reverse',
      '',
    ].join('\n');
    const oracle = runOracleOnCsvs({ 'prices.csv': pricesCsv, 'actions.csv': actionsCsv }) as {
      splits: { ratio: string; priceFactor: string; volumeFactor: string }[];
      splitWindow: { priceRatio: string; volumeRatio: string };
    };
    const factor = splitFactor(1n, 5n);
    expect(str(factor.ratio)).toBe(oracle.splits[0]!.ratio);
    expect(str(factor.priceFactor)).toBe(oracle.splits[0]!.priceFactor);
    expect(str(factor.volumeFactor)).toBe(oracle.splits[0]!.volumeFactor);

    const rows = [
      priceRow('2026-03-02', '10', 5000n, 2),
      priceRow('2026-03-03', '10', 5000n, 3),
      priceRow('2026-03-04', '50', 1000n, 4),
      priceRow('2026-03-05', '50', 1000n, 5),
    ];
    const check = checkSplitEvent(rows, {
      symbol: 'SYNTH', exDate: '2026-03-04', actionType: 'reverse_split',
      splitNum: 1n, splitDen: 5n, sourceFile: 'actions.csv', sourceRow: 2,
    }, UNADJUSTED);
    expect(str(check.price.observedRatio)).toBe(oracle.splitWindow.priceRatio);
    expect(str(check.volume.observedRatio)).toBe(oracle.splitWindow.volumeRatio);
    expect(check.conclusion).toBe('CONSISTENT');
  });

  it('is deterministic across repeated runs', () => {
    const fixture = loadFixture('AA-01');
    const summarize = () =>
      checkSplitEvents(fixture.prices, fixture.actions, fixture.config).map((check) => ({
        conclusion: check.conclusion,
        priceRatio: str(check.price.observedRatio),
        volumeRatio: str(check.volume.observedRatio),
        preMedianClose: str(check.preMedianClose),
        postMedianClose: str(check.postMedianClose),
      }));
    expect(summarize()).toEqual(summarize());
  });
});
