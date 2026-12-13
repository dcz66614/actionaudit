import Decimal from 'decimal.js';
import { describe, expect, it } from 'vitest';
import { decimalToString } from '../../src/core/decimal';
import {
  aggregateSessionBars,
  checkSessions,
  type SessionAggregate,
} from '../../src/core/session-audit';
import {
  DEFAULT_AUDIT_CONFIG,
  type IntradayBar,
  type PriceRow,
  type SessionLabel,
} from '../../src/core/types';
import { loadFixture } from './fixture-helpers';

const str = (value: Decimal | undefined) => (value === undefined ? undefined : decimalToString(value));

// R-08: a verified session conclusion needs both bases declared; tests
// asserting CONSISTENT/CONFIRMED use this declared config, while
// DEFAULT_AUDIT_CONFIG (both UNKNOWN) exercises the downgrade.
const DECLARED = {
  ...DEFAULT_AUDIT_CONFIG,
  priceBasis: 'UNADJUSTED' as const,
  volumeBasis: 'UNADJUSTED' as const,
};

function aggregateStrings(aggregate: SessionAggregate | undefined) {
  if (aggregate === undefined) return undefined;
  return {
    open: str(aggregate.open),
    high: str(aggregate.high),
    low: str(aggregate.low),
    close: str(aggregate.close),
    volume: aggregate.volume.toString(),
  };
}

function bar(
  timestamp: string,
  session: SessionLabel,
  open: string,
  high: string,
  low: string,
  close: string,
  volume: bigint,
  sourceRow: number,
  sessionDate = '2026-03-10',
): IntradayBar {
  return {
    symbol: 'SYNTH',
    sessionDate,
    timestamp,
    session,
    open: new Decimal(open),
    high: new Decimal(high),
    low: new Decimal(low),
    close: new Decimal(close),
    volume,
    sourceFile: 'intraday.csv',
    sourceRow,
  };
}

function dailyRow(
  open: string, high: string, low: string, close: string, volume: bigint,
  date = '2026-03-10', sourceRow = 2,
): PriceRow {
  return {
    symbol: 'SYNTH', date,
    open: new Decimal(open), high: new Decimal(high), low: new Decimal(low),
    close: new Decimal(close), adjClose: new Decimal(close), volume,
    currency: 'USD', sourceFile: 'prices.csv', sourceRow,
  };
}

describe('session aggregation (T008)', () => {
  it('aggregates first open, max high, min low, last close, summed volume in time order', () => {
    const bars = [
      bar('2026-03-10T15:30:00-04:00', 'regular', '101', '103', '100', '102', 50000n, 3),
      bar('2026-03-10T09:30:00-04:00', 'regular', '100', '102', '99', '101', 100000n, 2),
    ];
    const aggregate = aggregateSessionBars(bars)!;
    expect(aggregateStrings(aggregate)).toEqual({
      open: '100', high: '103', low: '99', close: '102', volume: '150000',
    });
    expect(aggregate.rowRefs).toEqual([
      { file: 'intraday.csv', row: 2 },
      { file: 'intraday.csv', row: 3 },
    ]);
    expect(aggregateSessionBars([])).toBeUndefined();
  });

  it('orders bars by actual instant when UTC offsets differ', () => {
    // 10:00+01:00 is 09:00Z, which precedes 09:30-04:00 (13:30Z) in time
    // even though its string form sorts later.
    const bars = [
      bar('2026-03-10T09:30:00-04:00', 'regular', '200', '201', '199', '200', 10n, 3),
      bar('2026-03-10T10:00:00+01:00', 'regular', '100', '101', '99', '100', 10n, 2),
    ];
    const aggregate = aggregateSessionBars(bars)!;
    expect(str(aggregate.open)).toBe('100');
    expect(str(aggregate.close)).toBe('200');
  });

  it('keeps file order for bars sharing an instant', () => {
    const bars = [
      bar('2026-03-10T09:30:00-04:00', 'regular', '100', '101', '99', '100', 10n, 2),
      bar('2026-03-10T09:30:00-04:00', 'regular', '105', '106', '104', '105', 10n, 3),
    ];
    const aggregate = aggregateSessionBars(bars)!;
    expect(str(aggregate.open)).toBe('100');
    expect(str(aggregate.close)).toBe('105');
  });
});

describe('session checks against fixtures and oracle (T008)', () => {
  it('AA-07: regular-only matches daily while all-session differs -> contamination suspected', () => {
    const fixture = loadFixture('AA-07');
    const checks = checkSessions(fixture.prices, fixture.intraday, fixture.config);
    expect(checks).toHaveLength(1);
    const check = checks[0]!;
    const expected = (fixture.expected as { sessions: Record<string, unknown>[] }).sessions[0]!;
    expect(aggregateStrings(check.regularOnly)).toEqual(expected.regularOnly);
    expect(aggregateStrings(check.allSessions)).toEqual(expected.allSessions);
    expect(check.unknownBarCount).toBe(expected.unknownBarCount);
    expect(check.regularMatchesDaily).toBe(true);
    expect(check.allMatchesDaily).toBe(false);
    expect(check.conclusion).toBe('SUSPECTED_ANOMALY');
    expect(check.category).toBe('SESSION');
    expect(check.code).toBe('SESSION_CONTAMINATION_SUSPECTED');
    expect(check.regularOnly!.rowRefs.map((ref) => ref.row)).toEqual([3, 4]);
    expect(check.allSessions!.rowRefs.map((ref) => ref.row)).toEqual([2, 3, 4, 5]);
    expect(check.dailyRowRef).toEqual({ file: 'prices.csv', row: 3 });
    expect(check.supportingEvidence.length).toBeGreaterThan(0);
    expect(check.counterEvidence.length).toBeGreaterThan(0);
    expect(check.alternatives.length).toBeGreaterThan(0);
    expect(check.missingEvidence.length).toBeGreaterThan(0);
  });

  it('AA-08: an unknown session label blocks any verified conclusion', () => {
    const fixture = loadFixture('AA-08');
    const check = checkSessions(fixture.prices, fixture.intraday, fixture.config)[0]!;
    const expected = (fixture.expected as { sessions: Record<string, unknown>[] }).sessions[0]!;
    expect(aggregateStrings(check.regularOnly)).toEqual(expected.regularOnly);
    expect(check.unknownBarCount).toBe(1);
    expect(check.unknownRowRefs).toEqual([{ file: 'intraday.csv', row: 3 }]);
    expect(check.regularMatchesDaily).toBe(true);
    expect(check.conclusion).toBe('INDETERMINATE');
    expect(check.missingEvidence.join(' ')).toMatch(/unknown/i);
  });

  it('is CONSISTENT when both tracks match the daily bar within tolerance', () => {
    const bars = [
      bar('2026-03-10T09:30:00-04:00', 'regular', '100', '102', '99', '101', 100000n, 2),
      bar('2026-03-10T15:30:00-04:00', 'regular', '101', '103', '100', '102', 50000n, 3),
    ];
    const check = checkSessions(
      [dailyRow('100', '103', '99', '102', 150000n)], bars, DECLARED,
    )[0]!;
    expect(check.regularMatchesDaily).toBe(true);
    expect(check.allMatchesDaily).toBe(true);
    expect(check.conclusion).toBe('CONSISTENT');
    expect(check.code).toBeUndefined();

    // R-08: the same numeric match under UNKNOWN bases stays conditional.
    const undeclared = checkSessions(
      [dailyRow('100', '103', '99', '102', 150000n)], bars, DEFAULT_AUDIT_CONFIG,
    )[0]!;
    expect(undeclared.regularMatchesDaily).toBe(true);
    expect(undeclared.conclusion).toBe('INDETERMINATE');
    expect(undeclared.missingEvidence.join(' ')).toMatch(/basis is undeclared/i);
  });

  it('suspects contamination when the daily bar matches all-session but not regular-only', () => {
    const bars = [
      bar('2026-03-10T08:00:00-04:00', 'pre', '98', '99', '97', '98.5', 10000n, 2),
      bar('2026-03-10T09:30:00-04:00', 'regular', '100', '102', '99', '101', 100000n, 3),
      bar('2026-03-10T15:30:00-04:00', 'regular', '101', '103', '100', '102', 50000n, 4),
    ];
    const check = checkSessions(
      [dailyRow('98', '103', '97', '102', 160000n)], bars, DEFAULT_AUDIT_CONFIG,
    )[0]!;
    expect(check.regularMatchesDaily).toBe(false);
    expect(check.allMatchesDaily).toBe(true);
    expect(check.conclusion).toBe('SUSPECTED_ANOMALY');
    expect(check.code).toBe('SESSION_CONTAMINATION_SUSPECTED');
  });

  it('confirms inconsistency when the daily bar matches neither track', () => {
    const bars = [
      bar('2026-03-10T09:30:00-04:00', 'regular', '100', '102', '99', '101', 100000n, 2),
      bar('2026-03-10T15:30:00-04:00', 'regular', '101', '103', '100', '102', 50000n, 3),
    ];
    const check = checkSessions(
      [dailyRow('100', '110', '99', '102', 150000n)], bars, DECLARED,
    )[0]!;
    expect(check.regularMatchesDaily).toBe(false);
    expect(check.allMatchesDaily).toBe(false);
    expect(check.conclusion).toBe('CONFIRMED_INCONSISTENCY');
    const highField = check.fieldComparisons.find((field) => field.field === 'high')!;
    expect(highField.regularWithinTolerance).toBe(false);
    expect(str(highField.dailyValue)).toBe('110');

    // R-08: with an UNKNOWN basis the same mismatch cannot be confirmed.
    const undeclared = checkSessions(
      [dailyRow('100', '110', '99', '102', 150000n)], bars, DEFAULT_AUDIT_CONFIG,
    )[0]!;
    expect(undeclared.conclusion).toBe('SUSPECTED_ANOMALY');
  });

  it('downgrades when the daily bar is missing', () => {
    const bars = [
      bar('2026-03-10T09:30:00-04:00', 'regular', '100', '102', '99', '101', 100000n, 2),
    ];
    const check = checkSessions([], bars, DEFAULT_AUDIT_CONFIG)[0]!;
    expect(check.conclusion).toBe('INDETERMINATE');
    expect(check.regularMatchesDaily).toBeUndefined();
    expect(check.missingEvidence.join(' ')).toMatch(/daily/i);
  });

  it('downgrades when no regular-session bars exist', () => {
    const bars = [
      bar('2026-03-10T08:00:00-04:00', 'pre', '98', '99', '97', '98.5', 10000n, 2),
      bar('2026-03-10T16:30:00-04:00', 'post', '102', '105', '101', '104', 20000n, 3),
    ];
    const check = checkSessions(
      [dailyRow('100', '103', '99', '102', 150000n)], bars, DEFAULT_AUDIT_CONFIG,
    )[0]!;
    expect(check.regularOnly).toBeUndefined();
    expect(check.conclusion).toBe('INDETERMINATE');
    expect(check.missingEvidence.join(' ')).toMatch(/regular/i);
  });

  it('applies session tolerances: tiny deviations match, larger ones do not', () => {
    const bars = [
      bar('2026-03-10T09:30:00-04:00', 'regular', '100', '102', '99', '101', 100000n, 2),
      bar('2026-03-10T15:30:00-04:00', 'regular', '101', '103', '100', '102', 50000n, 3),
    ];
    const within = checkSessions(
      [dailyRow('100', '103.05', '99', '102', 150500n)], bars, DECLARED,
    )[0]!;
    expect(within.conclusion).toBe('CONSISTENT');
    const beyond = checkSessions(
      [dailyRow('100', '103.05', '99', '102', 152000n)], bars, DECLARED,
    )[0]!;
    expect(beyond.conclusion).toBe('CONFIRMED_INCONSISTENCY');
  });

  it('is invariant to intraday input order', () => {
    const fixture = loadFixture('AA-07');
    const shuffled = [...fixture.intraday].reverse();
    const summarize = (bars: IntradayBar[]) =>
      checkSessions(fixture.prices, bars, fixture.config).map((check) => ({
        conclusion: check.conclusion,
        code: check.code,
        regularOnly: aggregateStrings(check.regularOnly),
        allSessions: aggregateStrings(check.allSessions),
        regularRefs: check.regularOnly!.rowRefs,
        allRefs: check.allSessions!.rowRefs,
      }));
    expect(summarize(shuffled)).toEqual(summarize(fixture.intraday));
  });

  it('groups by symbol and session date independently', () => {
    const bars = [
      bar('2026-03-10T09:30:00-04:00', 'regular', '100', '102', '99', '101', 100000n, 2),
      bar('2026-03-11T09:30:00-04:00', 'regular', '50', '52', '49', '51', 20000n, 3, '2026-03-11'),
    ];
    const prices = [
      dailyRow('100', '102', '99', '101', 100000n, '2026-03-10', 2),
      dailyRow('50', '52', '49', '51', 20000n, '2026-03-11', 3),
    ];
    const checks = checkSessions(prices, bars, DECLARED);
    expect(checks.map((check) => check.sessionDate)).toEqual(['2026-03-10', '2026-03-11']);
    expect(checks.map((check) => check.conclusion)).toEqual(['CONSISTENT', 'CONSISTENT']);
  });
});
