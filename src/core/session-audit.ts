import Decimal from 'decimal.js';
import { decimalFromBigInt, decimalToString, withinRelativeTolerance } from './decimal';
import {
  affectingCertainty, droppedRowIdentity, droppedSymbolExcluded,
  type AffectingDroppedRow,
  type AuditConfig, type AuditStatus, type DroppedRow, type EvidenceItem,
  type FindingCategory, type IntradayBar, type PriceRow, type RowRef,
} from './types';

// Book §6.4: intraday bars carry explicit pre/regular/post/unknown labels.
// regular_only aggregates regular bars; all_sessions aggregates pre+regular+
// post and excludes unknown. Labels are trusted as given, never inferred.

export interface SessionAggregate {
  open: Decimal;
  high: Decimal;
  low: Decimal;
  close: Decimal;
  volume: bigint;
  barCount: number;
  /** Contributing bars in time order, one ref per bar. */
  rowRefs: RowRef[];
}

export interface SessionFieldComparison {
  field: 'open' | 'high' | 'low' | 'close' | 'volume';
  regularValue?: Decimal;
  allValue?: Decimal;
  dailyValue?: Decimal;
  regularWithinTolerance?: boolean;
  allWithinTolerance?: boolean;
}

export interface SessionCheck {
  symbol: string;
  sessionDate: string;
  category: FindingCategory;
  code?: string;
  regularOnly?: SessionAggregate;
  allSessions?: SessionAggregate;
  dailyRowRef?: RowRef;
  unknownBarCount: number;
  unknownRowRefs: RowRef[];
  /** Intraday rows dropped before this check ran (R-04). */
  droppedBarCount: number;
  droppedRowRefs: RowRef[];
  /** Daily price rows dropped for this session date (fix-3 M-03). */
  droppedDailyCount: number;
  droppedPriceRefs: RowRef[];
  regularMatchesDaily?: boolean;
  allMatchesDaily?: boolean;
  fieldComparisons: SessionFieldComparison[];
  conclusion: AuditStatus;
  supportingEvidence: EvidenceItem[];
  counterEvidence: EvidenceItem[];
  alternatives: string[];
  missingEvidence: string[];
}

const KNOWN_SESSIONS = new Set(['pre', 'regular', 'post']);

/**
 * Fix-4 K-05 per-row coverage clauses for session evidence: rows
 * certainly belonging to this session date and rows that may belong
 * to it (attribution unknown) are stated separately, each tied to
 * its own rows, never collapsed into one may-belong claim.
 */
function sessionCoverageClauses(
  affecting: readonly AffectingDroppedRow[],
  certainClause: (rows: readonly AffectingDroppedRow[]) => string,
  possibleClause: (rows: readonly AffectingDroppedRow[]) => string,
): string {
  const certain = affecting.filter(({ certain: isCertain }) => isCertain);
  const possible = affecting.filter(({ certain: isCertain }) => !isCertain);
  const parts: string[] = [];
  if (certain.length > 0) parts.push(certainClause(certain));
  if (possible.length > 0) parts.push(possibleClause(possible));
  return parts.join('; ');
}

function rowCount(count: number, label: string): string {
  return `${count} ${label} ${count === 1 ? 'row' : 'rows'}`;
}

function wasOrWere(count: number): string {
  return count === 1 ? 'was' : 'were';
}

function rowList(rows: readonly AffectingDroppedRow[]): string {
  // Per-row file identity (fix-5 L-03): rows from different files
  // sharing a physical row number stay distinguishable in prose.
  return rows.map(({ entry }) => droppedRowIdentity(entry)).join(', ');
}

function compareText(a: string, b: string): number {
  if (a < b) return -1;
  return a === b ? 0 : 1;
}

function barRef(bar: IntradayBar): RowRef {
  return { file: bar.sourceFile, row: bar.sourceRow };
}

const TIMESTAMP_PARTS = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.(\d+))?)?)(Z|[+-]\d{2}:\d{2})$/;

interface InstantKey {
  /** Millisecond instant of the whole-second/millisecond part. */
  millis: number;
  /** Sub-millisecond remainder, padded to 6 digits (nanosecond scale). */
  remainder: string;
}

/**
 * R-10: Date.parse resolves only milliseconds, so sub-millisecond bars
 * (.0001 vs .0002) would tie and fall back to file order. The key pairs
 * the millisecond instant with the fractional remainder beyond the third
 * digit, padded to nanosecond scale and compared as a string — matching
 * the oracle's microsecond-aware ordering. Returns undefined when the
 * timestamp cannot be parsed, so callers downgrade instead of guessing.
 */
function instantKeyOf(timestamp: string): InstantKey | undefined {
  const match = TIMESTAMP_PARTS.exec(timestamp);
  if (match === null) return undefined;
  const millis = Date.parse(timestamp);
  if (Number.isNaN(millis)) return undefined;
  const fraction = match[2] ?? '';
  const remainder = fraction.slice(3, 9).padEnd(6, '0');
  return { millis, remainder };
}

/**
 * Orders bars by actual instant; bars sharing an instant keep file order
 * (sourceRow), matching the oracle's stable sort. Returns undefined when a
 * timestamp cannot be parsed, so callers downgrade instead of guessing.
 */
function orderBars(bars: readonly IntradayBar[]): IntradayBar[] | undefined {
  const decorated = bars.map((bar) => ({ bar, key: instantKeyOf(bar.timestamp) }));
  if (decorated.some(({ key }) => key === undefined)) return undefined;
  decorated.sort((a, b) =>
    a.key!.millis - b.key!.millis
    || compareText(a.key!.remainder, b.key!.remainder)
    || a.bar.sourceRow - b.bar.sourceRow);
  return decorated.map(({ bar }) => bar);
}

export function aggregateSessionBars(bars: readonly IntradayBar[]): SessionAggregate | undefined {
  const ordered = orderBars(bars);
  if (ordered === undefined || ordered.length === 0) return undefined;
  let high = ordered[0]!.high;
  let low = ordered[0]!.low;
  let volume = 0n;
  for (const bar of ordered) {
    if (bar.high.gt(high)) high = bar.high;
    if (bar.low.lt(low)) low = bar.low;
    volume += bar.volume;
  }
  return {
    open: ordered[0]!.open,
    high,
    low,
    close: ordered[ordered.length - 1]!.close,
    volume,
    barCount: ordered.length,
    rowRefs: ordered.map(barRef),
  };
}

function aggregateMatchesDaily(
  aggregate: SessionAggregate | undefined,
  daily: PriceRow | undefined,
  config: AuditConfig,
): boolean | undefined {
  if (aggregate === undefined || daily === undefined) return undefined;
  const priceFields: [Decimal, Decimal][] = [
    [aggregate.open, daily.open],
    [aggregate.high, daily.high],
    [aggregate.low, daily.low],
    [aggregate.close, daily.close],
  ];
  const pricesMatch = priceFields.every(([value, dailyValue]) =>
    withinRelativeTolerance(value, dailyValue, config.sessionPriceTolerancePct));
  const volumeMatches = withinRelativeTolerance(
    decimalFromBigInt(aggregate.volume),
    decimalFromBigInt(daily.volume),
    config.sessionVolumeTolerancePct,
  );
  return pricesMatch && volumeMatches;
}

function buildFieldComparisons(
  regularOnly: SessionAggregate | undefined,
  allSessions: SessionAggregate | undefined,
  daily: PriceRow | undefined,
  config: AuditConfig,
): SessionFieldComparison[] {
  const fields: SessionFieldComparison['field'][] = ['open', 'high', 'low', 'close', 'volume'];
  return fields.map((field) => {
    const tolerance = field === 'volume'
      ? config.sessionVolumeTolerancePct
      : config.sessionPriceTolerancePct;
    const valueOf = (source: SessionAggregate | PriceRow | undefined): Decimal | undefined => {
      if (source === undefined) return undefined;
      return field === 'volume' ? decimalFromBigInt(source.volume) : source[field];
    };
    const regularValue = valueOf(regularOnly);
    const allValue = valueOf(allSessions);
    const dailyValue = valueOf(daily);
    const comparison: SessionFieldComparison = { field, regularValue, allValue, dailyValue };
    if (regularValue !== undefined && dailyValue !== undefined) {
      comparison.regularWithinTolerance = withinRelativeTolerance(regularValue, dailyValue, tolerance);
    }
    if (allValue !== undefined && dailyValue !== undefined) {
      comparison.allWithinTolerance = withinRelativeTolerance(allValue, dailyValue, tolerance);
    }
    return comparison;
  });
}

function aggregateText(aggregate: SessionAggregate): string {
  return `open=${decimalToString(aggregate.open)}, high=${decimalToString(aggregate.high)}, `
    + `low=${decimalToString(aggregate.low)}, close=${decimalToString(aggregate.close)}, `
    + `volume=${aggregate.volume.toString()}`;
}

function buildCheck(
  symbol: string,
  sessionDate: string,
  bars: readonly IntradayBar[],
  daily: PriceRow | undefined,
  config: AuditConfig,
  droppedAffecting: readonly AffectingDroppedRow[] = [],
  droppedPricesAffecting: readonly AffectingDroppedRow[] = [],
  pricesUnavailableCode?: string,
): SessionCheck {
  const dropped = droppedAffecting.map(({ entry }) => entry);
  const droppedPrices = droppedPricesAffecting.map(({ entry }) => entry);
  const ordered = orderBars(bars);
  const regularBars = bars.filter((bar) => bar.session === 'regular');
  const knownBars = bars.filter((bar) => KNOWN_SESSIONS.has(bar.session));
  const unknownBars = bars.filter((bar) => bar.session === 'unknown');
  const unknownRowRefs = unknownBars.map(barRef);

  const regularOnly = ordered === undefined ? undefined : aggregateSessionBars(regularBars);
  const allSessions = ordered === undefined ? undefined : aggregateSessionBars(knownBars);
  const regularMatchesDaily = aggregateMatchesDaily(regularOnly, daily, config);
  const allMatchesDaily = aggregateMatchesDaily(allSessions, daily, config);
  const fieldComparisons = buildFieldComparisons(regularOnly, allSessions, daily, config);

  const droppedRowRefs = dropped.map((entry) => ({ file: entry.file, row: entry.row }));
  const droppedPriceRefs = droppedPrices.map((entry) => ({ file: entry.file, row: entry.row }));

  let conclusion: AuditStatus;
  let code: string | undefined;
  if (
    ordered === undefined
    || daily === undefined
    || regularOnly === undefined
    || unknownBars.length > 0
    || dropped.length > 0
    // Fix-3 M-03: a dropped daily bar for this session date (for
    // example a competing duplicate removed by validation) makes the
    // comparison benchmark ambiguous or missing, so the session
    // cannot be verified either way.
    || droppedPrices.length > 0
  ) {
    // Missing daily bar, missing regular bars, unparseable timestamps, or an
    // unknown label: no verified regular-session conclusion is possible.
    conclusion = 'INDETERMINATE';
  } else if (regularMatchesDaily === true && allMatchesDaily === true) {
    conclusion = 'CONSISTENT';
  } else if (regularMatchesDaily === true && allMatchesDaily === false) {
    conclusion = 'SUSPECTED_ANOMALY';
    code = 'SESSION_CONTAMINATION_SUSPECTED';
  } else if (regularMatchesDaily === false && allMatchesDaily === true) {
    conclusion = 'SUSPECTED_ANOMALY';
    code = 'SESSION_CONTAMINATION_SUSPECTED';
  } else {
    conclusion = 'CONFIRMED_INCONSISTENCY';
  }

  // R-08 (Plan §0.5): the comparison presumes the daily and intraday series
  // share declared price/volume bases. With either basis UNKNOWN a numeric
  // match stays conditional (INDETERMINATE) and a numeric mismatch cannot
  // be confirmed (SUSPECTED_ANOMALY); SUSPECTED outcomes are unchanged.
  const basisUnknown = config.priceBasis === 'UNKNOWN' || config.volumeBasis === 'UNKNOWN';
  if (basisUnknown && conclusion === 'CONSISTENT') {
    conclusion = 'INDETERMINATE';
  } else if (basisUnknown && conclusion === 'CONFIRMED_INCONSISTENCY') {
    conclusion = 'SUSPECTED_ANOMALY';
  }

  const supportingEvidence: EvidenceItem[] = [];
  const counterEvidence: EvidenceItem[] = [];
  if (regularOnly !== undefined) {
    supportingEvidence.push({
      formulaId: 'SESSION.REGULAR_AGGREGATE',
      observed: aggregateText(regularOnly),
      expected: daily !== undefined
        ? `open=${decimalToString(daily.open)}, high=${decimalToString(daily.high)}, `
          + `low=${decimalToString(daily.low)}, close=${decimalToString(daily.close)}, `
          + `volume=${daily.volume.toString()}`
        : undefined,
      rowRefs: regularOnly.rowRefs,
      explanation: regularMatchesDaily === true
        ? 'The regular-only aggregation matches the daily bar within session tolerances.'
        : 'The regular-only aggregation of the labelled regular bars.',
    });
  }
  if (allSessions !== undefined && regularOnly !== undefined
    && allSessions.barCount !== regularOnly.barCount) {
    // R-17: the text is generated from both comparison results, so it can
    // never claim the regular-only track differs when it matches (or the
    // reverse). Undefined comparisons make no comparative claim.
    const explanation = regularMatchesDaily === true && allMatchesDaily === true
      ? 'The all-session aggregation matches the daily bar, as does the regular-only aggregation; '
        + 'the pre/post bars do not change the daily values.'
      : regularMatchesDaily === true && allMatchesDaily === false
        ? 'The all-session aggregation (pre+regular+post) differs from the daily bar while the '
          + 'regular-only aggregation matches; including pre/post bars would change the daily values.'
        : regularMatchesDaily === false && allMatchesDaily === true
          ? 'The all-session aggregation matches the daily bar, while the regular-only aggregation '
            + 'differs; the daily bar appears to include pre/post bars.'
          : regularMatchesDaily === false && allMatchesDaily === false
            ? 'The all-session aggregation (pre+regular+post) differs from the daily bar, as does '
              + 'the regular-only aggregation; neither track reproduces the daily values.'
            : 'The all-session aggregation (pre+regular+post) of the labelled bars.';
    const evidence: EvidenceItem = {
      formulaId: 'SESSION.ALL_AGGREGATE',
      observed: aggregateText(allSessions),
      rowRefs: allSessions.rowRefs,
      explanation,
    };
    (code === 'SESSION_CONTAMINATION_SUSPECTED' ? counterEvidence : supportingEvidence).push(evidence);
  }
  // R-12: the compared daily row and any unknown-label bars are evidence
  // in their own right; their row refs must reach the finding.
  if (daily !== undefined) {
    supportingEvidence.push({
      formulaId: 'SESSION.DAILY_BAR',
      observed:
        `open=${decimalToString(daily.open)}, high=${decimalToString(daily.high)}, `
        + `low=${decimalToString(daily.low)}, close=${decimalToString(daily.close)}, `
        + `volume=${daily.volume.toString()}`,
      rowRefs: [{ file: daily.sourceFile, row: daily.sourceRow }],
      explanation: 'The daily bar the session aggregations are compared against.',
    });
  }
  if (unknownBars.length > 0) {
    counterEvidence.push({
      formulaId: 'SESSION.UNKNOWN_LABELS',
      observed: `${unknownBars.length} ${unknownBars.length === 1 ? 'bar' : 'bars'} labelled unknown`,
      rowRefs: unknownRowRefs,
      explanation:
        `${unknownBars.length === 1 ? 'A bar with the unknown session label is' : 'Bars with the unknown session label are'} `
        + `excluded from both aggregations; because ${unknownBars.length === 1 ? 'its' : 'their'} `
        + 'true session is undeclared, the regular-session reconstruction cannot be verified.',
    });
  }
  if (dropped.length > 0) {
    counterEvidence.push({
      formulaId: 'SESSION.DROPPED_ROWS',
      observed: dropped.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
      rowRefs: droppedRowRefs,
      explanation:
        sessionCoverageClauses(
          droppedAffecting,
          (rows) => `${rowCount(rows.length, 'intraday')} for this session date ${wasOrWere(rows.length)} dropped during parsing or `
            + `validation (for example a missing session label) (${rowList(rows)})`,
          (rows) => `${rowCount(rows.length, 'dropped intraday')} may belong to this session date `
            + `(attribution unknown) and ${wasOrWere(rows.length)} dropped during parsing or validation (${rowList(rows)})`,
        )
        + ', so the surviving bars cannot verify the regular-session reconstruction.',
    });
  }
  if (droppedPrices.length > 0) {
    counterEvidence.push({
      formulaId: 'SESSION.DROPPED_DAILY_BAR',
      observed: droppedPrices.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
      rowRefs: droppedPriceRefs,
      explanation:
        sessionCoverageClauses(
          droppedPricesAffecting,
          (rows) => `${rowCount(rows.length, 'daily price')} for this session date ${wasOrWere(rows.length)} dropped during `
            + `parsing or validation (${rowList(rows)})`,
          (rows) => `${rowCount(rows.length, 'dropped daily price')} may belong to this session date `
            + `(attribution unknown) and ${wasOrWere(rows.length)} dropped during parsing or validation (${rowList(rows)})`,
        )
        + ', so the daily bar identity is ambiguous or missing and the session comparison '
        + 'benchmark cannot be trusted.',
    });
  }
  if (regularMatchesDaily === false && allMatchesDaily === false && daily !== undefined) {
    const differing = fieldComparisons
      .filter((field) => field.regularWithinTolerance === false)
      .map((field) => field.field)
      .join(', ');
    counterEvidence.push({
      formulaId: 'SESSION.DAILY_MISMATCH',
      observed: differing,
      rowRefs: [{ file: daily.sourceFile, row: daily.sourceRow }],
      explanation:
        'The daily bar matches neither the regular-only nor the all-session '
        + `aggregation; differing fields: ${differing}.`,
    });
  }
  const fallbackRefs = droppedRowRefs.length > 0
    ? droppedRowRefs
    : droppedPriceRefs.length > 0
      ? droppedPriceRefs
      : bars.length > 0 ? [barRef(bars[0]!)] : [{ file: 'intraday.csv', row: 1 }];
  if (supportingEvidence.length === 0) {
    supportingEvidence.push({
      formulaId: 'SESSION.AGGREGATE_SCAN',
      observed: 'no regular-session aggregation available',
      rowRefs: fallbackRefs,
      explanation: 'No regular-session aggregation could be formed for this session date.',
    });
  }
  if (counterEvidence.length === 0) {
    counterEvidence.push({
      formulaId: 'SESSION.COUNTER_EVIDENCE_SCAN',
      observed: 'none',
      rowRefs: regularOnly?.rowRefs ?? fallbackRefs,
      explanation: 'The available session comparisons yielded no counter-evidence.',
    });
  }

  const missingEvidence: string[] = [];
  if (ordered === undefined) {
    missingEvidence.push('A bar timestamp cannot be parsed, so time ordering is unavailable.');
  }
  if (daily === undefined) {
    missingEvidence.push(`No daily bar for ${sessionDate} is available for comparison.`);
  }
  if (pricesUnavailableCode !== undefined) {
    missingEvidence.push(
      `The prices file is unavailable (${pricesUnavailableCode}); `
      + 'no daily price rows could be read for comparison.',
    );
  }
  if (droppedPrices.length > 0) {
    missingEvidence.push(
      sessionCoverageClauses(
        droppedPricesAffecting,
        (rows) => `${rowCount(rows.length, 'daily price')} for this session date ${wasOrWere(rows.length)} dropped before `
          + `the audit (${rows.map(({ entry }) => entry.code).join(', ')}) (${rowList(rows)})`,
        (rows) => `${rowCount(rows.length, 'dropped daily price')} may belong to this session date `
          + `(attribution unknown) and ${wasOrWere(rows.length)} dropped before the audit `
          + `(${rows.map(({ entry }) => entry.code).join(', ')}) (${rowList(rows)})`,
      )
      + '; the daily bar identity is ambiguous or missing.',
    );
  }
  if (regularOnly === undefined && ordered !== undefined) {
    missingEvidence.push('No bars are labelled regular for this session date.');
  }
  if (unknownBars.length > 0) {
    missingEvidence.push(
      `${unknownBars.length} ${unknownBars.length === 1 ? 'bar carries' : 'bars carry'} the unknown session label; `
      + 'the regular-session reconstruction cannot be verified.',
    );
  }
  if (dropped.length > 0) {
    missingEvidence.push(
      sessionCoverageClauses(
        droppedAffecting,
        (rows) => `${rowCount(rows.length, 'intraday')} for this session date ${wasOrWere(rows.length)} dropped before the audit `
          + `(${rows.map(({ entry }) => entry.code).join(', ')}) (${rowList(rows)})`,
        (rows) => `${rowCount(rows.length, 'dropped intraday')} may belong to this session date `
          + `(attribution unknown) and ${wasOrWere(rows.length)} dropped before the audit `
          + `(${rows.map(({ entry }) => entry.code).join(', ')}) (${rowList(rows)})`,
      )
      + (dropped.length === 1
        ? '; its session label and values are unavailable.'
        : '; their session labels and values are unavailable.'),
    );
  }
  if (config.priceBasis === 'UNKNOWN') {
    missingEvidence.push(
      'The price basis is undeclared, so whether the daily and intraday prices share a basis '
      + 'cannot be verified.',
    );
  }
  if (config.volumeBasis === 'UNKNOWN') {
    missingEvidence.push(
      'The volume basis is undeclared, so whether the daily and intraday volumes share a basis '
      + 'cannot be verified.',
    );
  }
  if (missingEvidence.length === 0) {
    missingEvidence.push('Session labels, timestamps, and the daily bar are complete.');
  }

  return {
    symbol,
    sessionDate,
    category: 'SESSION',
    code,
    regularOnly,
    allSessions,
    dailyRowRef: daily !== undefined ? { file: daily.sourceFile, row: daily.sourceRow } : undefined,
    unknownBarCount: unknownBars.length,
    unknownRowRefs,
    droppedBarCount: dropped.length,
    droppedRowRefs,
    droppedDailyCount: droppedPrices.length,
    droppedPriceRefs,
    regularMatchesDaily,
    allMatchesDaily,
    fieldComparisons,
    conclusion,
    supportingEvidence,
    counterEvidence,
    alternatives: [
      'Session labels in the source data may be wrong; labels are taken as given.',
      'The daily bar may come from a different vendor or session definition.',
      'The intraday file may be incomplete for this session date.',
    ],
    missingEvidence,
  };
}

export function checkSessions(
  prices: readonly PriceRow[],
  intraday: readonly IntradayBar[],
  config: AuditConfig,
  droppedIntraday: readonly DroppedRow[] = [],
  droppedPrices: readonly DroppedRow[] = [],
  unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
): SessionCheck[] {
  const dailyByKey = new Map<string, PriceRow>();
  for (const row of prices) {
    dailyByKey.set(`${row.symbol}\u0000${row.date}`, row);
  }

  interface SessionGroup {
    symbol: string;
    sessionDate: string;
    bars: IntradayBar[];
    dropped: AffectingDroppedRow[];
  }
  const groups = new Map<string, SessionGroup>();
  const groupFor = (symbol: string, sessionDate: string): SessionGroup => {
    const key = `${symbol}\u0000${sessionDate}`;
    const group = groups.get(key) ?? { symbol, sessionDate, bars: [], dropped: [] };
    groups.set(key, group);
    return group;
  };
  for (const bar of intraday) groupFor(bar.symbol, bar.sessionDate).bars.push(bar);

  // Dropped intraday rows (R-04) are scoped by the fix-3 per-field
  // reliability contract: a row with reliable symbol+sessionDate is
  // attributed to that session day (a day whose bars were all dropped
  // still gets a check). Otherwise propagation uses whichever fields
  // are reliable (ruling 5): a reliable session date bounds the row
  // to that date's session checks across symbols, a reliable symbol
  // bounds it to that symbol's checks, and a row with neither
  // reliable reaches every check.
  const unattributable: DroppedRow[] = [];
  for (const entry of droppedIntraday) {
    if (entry.reliableSymbol && entry.symbol !== undefined
      && entry.reliableDate && entry.sessionDate !== undefined) {
      groupFor(entry.symbol, entry.sessionDate).dropped.push({ entry, certain: true });
    } else {
      unattributable.push(entry);
    }
  }
  for (const entry of unattributable) {
    for (const group of groups.values()) {
      if (droppedSymbolExcluded(entry, group.symbol)) continue;
      if (entry.reliableDate && entry.sessionDate !== group.sessionDate) continue;
      group.dropped.push({
        entry,
        certain: affectingCertainty(entry, group.symbol, entry.sessionDate === group.sessionDate),
      });
    }
  }

  // Fix-3 M-03: dropped daily bars reach the session check of their
  // (symbol, sessionDate), scoped by the same per-field reliability
  // rules as dropped intraday rows. Dropped price rows never create
  // session groups on their own: without intraday bars there is no
  // session reconstruction to judge.
  const affectingPricesFor = (group: SessionGroup): AffectingDroppedRow[] => {
    const affecting: AffectingDroppedRow[] = [];
    for (const entry of droppedPrices) {
      if (droppedSymbolExcluded(entry, group.symbol)) continue;
      if (entry.reliableDate && entry.date !== group.sessionDate) continue;
      affecting.push({
        entry,
        certain: affectingCertainty(entry, group.symbol, entry.date === group.sessionDate),
      });
    }
    return affecting;
  };

  return [...groups.values()]
    .sort((a, b) => compareText(a.symbol, b.symbol) || compareText(a.sessionDate, b.sessionDate))
    .map((group) => buildCheck(
      group.symbol,
      group.sessionDate,
      group.bars,
      dailyByKey.get(`${group.symbol}\u0000${group.sessionDate}`),
      config,
      group.dropped,
      affectingPricesFor(group),
      unavailableFiles.prices,
    ));
}
