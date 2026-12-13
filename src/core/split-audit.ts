import Decimal from 'decimal.js';
import {
  decimalFromBigInt, decimalToString, logResidual, medianDecimal, ratioOrUndefined,
  relativeResidual, withinRelativeTolerance,
} from './decimal';
import {
  CANDIDATE_SPLIT_RATIOS,
  affectingCertainty, droppedCoverageText, droppedRowIdentity, droppedSymbolExcluded,
  type AffectingDroppedRow,
  type AuditConfig, type AuditStatus, type CorporateAction, type DroppedRow, type EvidenceItem,
  type PriceBasis, type PriceRow, type RowRef,
} from './types';

export const SPLIT_WINDOW_SIZE = 5;

export interface SplitFactor {
  num: bigint;
  den: bigint;
  ratio: Decimal;
  priceFactor: Decimal;
  volumeFactor: Decimal;
}

export function splitFactor(num: bigint, den: bigint): SplitFactor {
  const ratio = decimalFromBigInt(num).div(decimalFromBigInt(den));
  return { num, den, ratio, priceFactor: new Decimal(1).div(ratio), volumeFactor: ratio };
}

export function cumulativeSplitFactors(
  factors: readonly SplitFactor[],
): { priceFactor: Decimal; volumeFactor: Decimal } {
  let priceFactor = new Decimal(1);
  let volumeFactor = new Decimal(1);
  for (const factor of factors) {
    priceFactor = priceFactor.mul(factor.priceFactor);
    volumeFactor = volumeFactor.mul(factor.volumeFactor);
  }
  return { priceFactor, volumeFactor };
}

function compareText(a: string, b: string): number {
  if (a < b) return -1;
  return a === b ? 0 : 1;
}

function comparePriceRows(a: PriceRow, b: PriceRow): number {
  return compareText(a.date, b.date) || a.sourceRow - b.sourceRow;
}

interface WindowBounds {
  /** Previous split ex-date for the symbol: the pre window stops there (R-01). */
  prevExDate?: string;
  /** Next split ex-date for the symbol: the post window stops there (R-01). */
  nextExDate?: string;
}

function firstIndexOnOrAfter(rows: readonly PriceRow[], date: string): number {
  let start = 0;
  let end = rows.length;
  while (start < end) {
    const middle = Math.floor((start + end) / 2);
    const row = rows[middle];
    if (row !== undefined && row.date < date) start = middle + 1;
    else end = middle;
  }
  return start;
}

function sortedPriceWindows(
  rows: readonly PriceRow[], exDate: string, bounds: WindowBounds = {},
): { pre: PriceRow[]; post: PriceRow[] } {
  // Find the first row on or after the ex-date so each event only slices its
  // own window. Neighboring split ex-dates bound the windows (R-01): rows
  // from another split's segment never enter this event's medians, so two
  // correct adjacent splits cannot contaminate each other.
  const start = firstIndexOnOrAfter(rows, exDate);
  const preFloor = bounds.prevExDate !== undefined ? firstIndexOnOrAfter(rows, bounds.prevExDate) : 0;
  const postCeiling = bounds.nextExDate !== undefined ? firstIndexOnOrAfter(rows, bounds.nextExDate) : rows.length;
  return {
    pre: rows.slice(Math.max(preFloor, start - SPLIT_WINDOW_SIZE), start),
    post: rows.slice(start, Math.min(postCeiling, start + SPLIT_WINDOW_SIZE)),
  };
}

export function priceWindows(rows: readonly PriceRow[], exDate: string): { pre: PriceRow[]; post: PriceRow[] } {
  return sortedPriceWindows([...rows].sort(comparePriceRows), exDate);
}

export interface SplitSideCheck {
  basis: PriceBasis;
  expectedRatio?: Decimal;
  observedRatio?: Decimal;
  relativeResidual?: Decimal;
  supported?: boolean;
}

export interface SplitEventCheck {
  symbol: string;
  exDate: string;
  actionRef: RowRef;
  factor: SplitFactor;
  preRowRefs: RowRef[];
  postRowRefs: RowRef[];
  windowStartDate?: string;
  windowEndDate?: string;
  /** Dropped rows falling inside the judged window (fix-2 N-13/N-14/N-15). */
  droppedRowRefs: RowRef[];
  preMedianClose?: Decimal;
  postMedianClose?: Decimal;
  preMedianVolume?: Decimal;
  postMedianVolume?: Decimal;
  price: SplitSideCheck;
  priceCurrencyBasisProven: boolean;
  commonCurrencyBasisAssumed: boolean;
  volume: SplitSideCheck;
  expectedPostClose?: Decimal;
  conclusion: AuditStatus;
  supportingEvidence: EvidenceItem[];
  counterEvidence: EvidenceItem[];
  alternatives: string[];
  missingEvidence: string[];
}

type ValidSplitAction = CorporateAction & { splitNum: bigint; splitDen: bigint };

function isValidSplitAction(action: CorporateAction): action is ValidSplitAction {
  const { actionType, splitNum, splitDen } = action;
  if (splitNum === undefined || splitDen === undefined || splitNum <= 0n || splitDen <= 0n) return false;
  return (actionType === 'stock_split' && splitNum > splitDen)
    || (actionType === 'reverse_split' && splitNum < splitDen);
}

function rowRef(row: PriceRow | CorporateAction): RowRef {
  return { file: row.sourceFile, row: row.sourceRow };
}

function unprovenWindowCurrencyEvidence(
  rows: readonly PriceRow[], formulaId: string,
  droppedConflict: readonly AffectingDroppedRow[] = [],
): EvidenceItem | undefined {
  const currencies = new Set(rows.flatMap((row) => row.currency === undefined ? [] : [row.currency]));
  const undeclared = rows.filter((row) => row.currency === undefined);
  const usableUnproven = currencies.size > 0 && !(currencies.size === 1 && undeclared.length === 0);
  if (!usableUnproven && droppedConflict.length === 0) return undefined;

  const conflicts = currencies.size > 1 ? rows.filter((row) => row.currency !== undefined) : [];
  const usableRows = usableUnproven ? [...undeclared, ...conflicts] : [];
  const usableObserved = usableRows.map((row) =>
    `${row.sourceFile}:${row.sourceRow} (${row.currency ?? 'undeclared'})`).join(', ');
  const droppedObserved = droppedConflict.map(({ entry }) =>
    `${entry.file}:${entry.row} (dropped before the audit: CURRENCY_CONFLICT)`).join(', ');
  const observed = [usableObserved, droppedObserved].filter((part) => part !== '').join(', ');
  const explanationParts: string[] = [];
  if (usableUnproven) {
    explanationParts.push(
      `The window price currency basis is unproven for ${usableObserved}, `
      + 'so the window price ratios that use these rows cannot be judged.',
    );
  }
  if (droppedConflict.length > 0) {
    // Fix-9 F-01 (Worker channel): a price row inside the window that
    // validation dropped for a currency conflict declared a different
    // currency than the surviving rows, so the basis across the event
    // cannot be proven from the survivors alone.
    const single = droppedConflict.length === 1;
    explanationParts.push(
      `${single ? 'A price row' : 'Price rows'} inside the window ${single ? 'was' : 'were'} `
      + `dropped before the audit for a currency conflict (${droppedObserved}), `
      + 'so the window price currency basis cannot be proven.',
    );
  }
  return {
    formulaId,
    observed,
    rowRefs: [
      ...usableRows.map(rowRef),
      ...droppedConflict.map(({ entry }) => ({ file: entry.file, row: entry.row })),
    ],
    explanation: explanationParts.join(' '),
  };
}

/**
 * Fix-9 F-01: certain price rows dropped inside the window for a
 * currency conflict join the currency gate set. The surviving rows'
 * shared currency does not prove the basis across a row that declared
 * a different currency and was dropped for exactly that conflict.
 */
function droppedCurrencyConflictRows(
  dropped: readonly AffectingDroppedRow[],
): AffectingDroppedRow[] {
  return dropped.filter(({ entry, certain }) =>
    certain && entry.role === 'prices' && entry.code === 'CURRENCY_CONFLICT');
}

function checkSide(
  basis: PriceBasis, splitRatio: Decimal, numerator: Decimal | undefined,
  denominator: Decimal | undefined, tolerancePct: number,
): SplitSideCheck {
  const side: SplitSideCheck = { basis };
  if (basis === 'UNADJUSTED') side.expectedRatio = splitRatio;
  if (basis === 'SPLIT_ADJUSTED') side.expectedRatio = new Decimal(1);
  if (numerator !== undefined && denominator !== undefined) {
    const observedRatio = ratioOrUndefined(numerator, denominator);
    if (observedRatio !== undefined) side.observedRatio = observedRatio;
  }
  const { observedRatio, expectedRatio } = side;
  if (observedRatio !== undefined && expectedRatio !== undefined) {
    side.relativeResidual = relativeResidual(observedRatio, expectedRatio);
    side.supported = withinRelativeTolerance(observedRatio, expectedRatio, tolerancePct);
  }
  return side;
}

/**
 * R-07 confirmation standard (separation condition accepted by the
 * fix-2 N-08 ruling): a median-ratio deviation is heuristic evidence
 * (Book §6.1: market movement is not a mathematical identity), so it
 * confirms an inconsistency only when the observed ratio matches a
 * different concrete factor — another frozen candidate, or 1.0 (no
 * split effect) — within tolerance, refutes the recorded factor beyond
 * tolerance, and the alternative candidate is itself separated from
 * the recorded factor beyond tolerance. The separation condition
 * matters: when the candidate and the recorded factor are within
 * tolerance of each other, an observation matching the candidate
 * cannot deterministically distinguish "candidate factor" from
 * "recorded factor plus market drift", so it stays SUSPECTED_ANOMALY.
 * A deviation matching no concrete alternative also stays
 * SUSPECTED_ANOMALY.
 */
function matchedAlternativeCandidate(
  observed: Decimal, expected: Decimal, tolerancePct: number,
): Decimal | undefined {
  const candidates = [
    ...CANDIDATE_SPLIT_RATIOS.map(({ num, den }) => splitFactor(num, den).ratio),
    new Decimal(1),
  ];
  return candidates.find((candidate) =>
    withinRelativeTolerance(observed, candidate, tolerancePct)
    && !withinRelativeTolerance(candidate, expected, tolerancePct));
}

const CASH_ACTION_TYPES = new Set([
  'cash_dividend', 'capital_gain_distribution', 'return_of_capital', 'unknown_cash_distribution',
]);

/**
 * Fix-2 dropped-row downgrade (downgrade only, never upgrade): a check
 * whose judged window or interval lost input rows cannot stay CONSISTENT
 * (input is not sufficient) and cannot stay CONFIRMED (the deviation may
 * be an artifact of the missing rows).
 */
export function downgradeForDroppedRows(status: AuditStatus): AuditStatus {
  if (status === 'CONSISTENT') return 'INDETERMINATE';
  if (status === 'CONFIRMED_INCONSISTENCY') return 'SUSPECTED_ANOMALY';
  return status;
}

/**
 * Whether a dropped row dated `date` would have fallen inside the judged
 * window: within the isolation bounds, and not displaced by a full
 * window on its side (a full pre window of 5 rows already excludes
 * earlier dates; a short window would have included them).
 */
function windowCoversDate(
  pre: readonly PriceRow[],
  post: readonly PriceRow[],
  date: string,
  lowerInclusive?: string,
  upperExclusive?: string,
): boolean {
  if (lowerInclusive !== undefined && date < lowerInclusive) return false;
  if (upperExclusive !== undefined && date >= upperExclusive) return false;
  if (pre.length >= SPLIT_WINDOW_SIZE && date < pre[0]!.date) return false;
  if (post.length >= SPLIT_WINDOW_SIZE && date > post[post.length - 1]!.date) return false;
  return true;
}

/**
 * Dropped rows bearing on one split window (fix-2, scoped by the
 * fix-3 per-field reliability contract): price rows dated inside the
 * window (N-15), dropped split records whose ex-date the window
 * covers (N-13), and dropped action rows of unrecognized or
 * unreliable type (N-14 — possibly splits; the window-coverage test
 * includes the same-exDate case). Reliably-known cash rows cannot
 * affect a split factor and are excluded. Scoping uses reliable
 * fields only: a reliable symbol different from the check's excludes
 * the row, a reliable date outside the window excludes it, and an
 * unreliable field is treated as unknown (the row may belong to the
 * window). Each result records whether attribution to this window is
 * certain, for evidence wording (fix-3 ruling 5).
 */
function affectingDroppedRows(
  symbol: string,
  pre: readonly PriceRow[],
  post: readonly PriceRow[],
  bounds: WindowBounds,
  droppedPrices: readonly DroppedRow[],
  droppedActions: readonly DroppedRow[],
): AffectingDroppedRow[] {
  const affecting: AffectingDroppedRow[] = [];
  for (const entry of droppedPrices) {
    if (droppedSymbolExcluded(entry, symbol)) continue;
    const inScope = entry.reliableDate && entry.date !== undefined
      ? windowCoversDate(pre, post, entry.date, bounds.prevExDate, bounds.nextExDate)
      : undefined;
    if (inScope === false) continue;
    affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
  }
  for (const entry of droppedActions) {
    // Reliably-known cash rows cannot affect a split factor; split
    // records and rows whose type is unrecognized or unreliable
    // (possibly splits) can.
    if (entry.reliableActionType && entry.actionType !== undefined
      && CASH_ACTION_TYPES.has(entry.actionType)) continue;
    if (droppedSymbolExcluded(entry, symbol)) continue;
    const inScope = entry.reliableDate && entry.exDate !== undefined
      ? windowCoversDate(pre, post, entry.exDate, bounds.prevExDate, bounds.nextExDate)
      : undefined;
    if (inScope === false) continue;
    affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
  }
  return affecting;
}

type GapDroppedPrice =
  | { date: string; identity: string; certain: true }
  | { identity: string; certain: false };

function gapDroppedPriceRows(
  dropped: readonly AffectingDroppedRow[], start: string, end: string, includeStart = true,
) {
  if (end <= start) return { definite: [], possible: [] };
  const definite: (Extract<GapDroppedPrice, { certain: true }> & { entry: DroppedRow })[] = [];
  const possible: (Extract<GapDroppedPrice, { certain: false }> & { entry: DroppedRow })[] = [];
  for (const { entry, certain } of dropped) {
    if (entry.role !== 'prices') continue;
    const date = entry.date;
    const identity = droppedRowIdentity(entry);
    if (!entry.reliableDate) {
      possible.push({ entry, identity, certain: false });
    } else if (date !== undefined && (date > start || (includeStart && date === start)) && date < end) {
      if (certain) definite.push({ entry, date, identity, certain: true });
      else possible.push({ entry, identity, certain: false });
    }
  }
  return { definite, possible };
}

export function droppedPriceGapText(
  rows: readonly GapDroppedPrice[], between = 'between the ex-date and that row',
): string {
  const definite = rows.filter((row) => row.certain).sort((a, b) => compareText(a.date, b.date));
  const possible = rows.filter((row) => !row.certain);
  const clauses: string[] = [];
  if (definite.length > 0) {
    clauses.push(
      `dropped price data dated ${definite.map(({ date }) => date).join(', ')} `
      + `(${definite.map(({ identity }) => identity).join(', ')}) `
      + `${definite.length === 1 ? 'falls' : 'fall'} ${between}`,
    );
  }
  if (possible.length > 0) {
    clauses.push(
      `dropped price data with unknown attribution (${possible.map(({ identity }) => identity).join(', ')}) `
      + `may fall ${between}`,
    );
  }
  return clauses.join(', and ');
}

function droppedEvidenceText(dropped: readonly AffectingDroppedRow[]): string {
  return dropped.map(({ entry }) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; ');
}

/**
 * Fix-3 ruling 5 wording, per-row by fix-4 K-05: certain coverage is
 * stated as falling in the scope; coverage that rests on an
 * unreliable attribution field is stated as possibly falling in it,
 * never as certain; a mixed set states both, each tied to its rows.
 */
function windowCoverageText(dropped: readonly AffectingDroppedRow[]): string {
  // Fix-8 G-07 same-family: the certain-coverage verb agrees with
  // the dropped set's actual count, as in the distribution templates.
  return droppedCoverageText(
    dropped,
    dropped.length === 1 ? 'falls in the judged window' : 'fall in the judged window',
    'may fall in the judged window (attribution unknown)',
  );
}

function droppedWindowEvidence(
  dropped: readonly AffectingDroppedRow[], rowRefs: RowRef[], hasMedians: boolean,
): { evidence: EvidenceItem; missing: string } {
  const prices = dropped.filter(({ entry }) => entry.role === 'prices');
  const actions = dropped.filter(({ entry }) => entry.role === 'actions');
  const single = dropped.length === 1;
  const coverage = `${dropped.length} dropped ${single ? 'row' : 'rows'} ${windowCoverageText(dropped)}`;
  const explanation: string[] = [`${coverage}.`];
  const missing: string[] = [
    `${coverage} and ${single ? 'was' : 'were'} dropped before the audit (${dropped.map(({ entry }) => entry.code).join(', ')}).`,
  ];
  if (prices.length > 0) {
    const certain = prices.some((row) => row.certain);
    const priceInput = certain ? 'The window price input is incomplete.' : 'The window price input may be incomplete.';
    explanation.push(hasMedians
      ? certain
        ? 'The dropped price input means the window medians were computed from incomplete input.'
        : 'The dropped price input means the window medians may rest on incomplete input.'
      : priceInput);
    missing.push(priceInput);
  }
  if (actions.length > 0) {
    const actionInput = actions.some((row) => row.certain)
      ? 'The corporate-action input for the window is incomplete.'
      : 'The corporate-action input for the window may be incomplete.';
    explanation.push(actionInput);
    missing.push(actionInput);
  }
  return {
    evidence: {
      formulaId: 'SPLIT.DROPPED_ROWS',
      observed: droppedEvidenceText(dropped),
      rowRefs,
      explanation: explanation.join(' '),
    },
    missing: missing.join(' '),
  };
}

function splitConclusion(price: SplitSideCheck, volume: SplitSideCheck, priceTolerancePct: number): AuditStatus {
  // Price support requires usable windows and proven price and currency bases.
  if (price.supported === undefined) return 'INDETERMINATE';
  if (!price.supported) {
    const { observedRatio, expectedRatio } = price;
    if (observedRatio !== undefined && expectedRatio !== undefined
      && matchedAlternativeCandidate(observedRatio, expectedRatio, priceTolerancePct) !== undefined) {
      return 'CONFIRMED_INCONSISTENCY';
    }
    return 'SUSPECTED_ANOMALY';
  }
  // Plan §0.5: an unknown volume basis (or an uncomputable volume ratio) must
  // never be reported as CONSISTENT, even when the price factor checks out.
  if (volume.supported === undefined) return 'INDETERMINATE';
  if (volume.supported === false) return 'SUSPECTED_ANOMALY';
  return 'CONSISTENT';
}

function addSideEvidence(
  label: 'price' | 'volume', side: SplitSideCheck, rowRefs: RowRef[],
  supportingEvidence: EvidenceItem[], counterEvidence: EvidenceItem[],
): void {
  const { observedRatio, expectedRatio, supported } = side;
  // R-13: under an UNKNOWN basis there is no expected ratio to judge
  // against, but the observed ratio and the price rows it came from are
  // still evidence (Book §6.2: UNKNOWN reports the observed change).
  if (observedRatio !== undefined && (expectedRatio === undefined || supported === undefined)) {
    supportingEvidence.push({
      formulaId: label === 'price' ? 'SPLIT.PRICE_OBSERVED' : 'SPLIT.VOLUME_OBSERVED',
      observed: decimalToString(observedRatio),
      rowRefs,
      explanation:
        `The observed median ${label} ratio across the split window; the ${label} basis is `
        + 'undeclared, so no expected factor can be judged against it.',
    });
    return;
  }
  if (observedRatio === undefined || expectedRatio === undefined || supported === undefined) return;
  const evidence = {
    formulaId: label === 'price' ? 'SPLIT.PRICE_FACTOR' : 'SPLIT.VOLUME_FACTOR',
    observed: decimalToString(observedRatio),
    expected: decimalToString(expectedRatio),
    rowRefs,
    explanation: supported
      ? `The median ${label} ratio is within tolerance for the declared ${side.basis} basis.`
      : `The median ${label} ratio falls outside tolerance for the declared ${side.basis} basis.`,
  };
  (supported ? supportingEvidence : counterEvidence).push(evidence);
}

export function splitWindowCompletenessText(commonCurrencyBasisAssumed: boolean): string {
  return commonCurrencyBasisAssumed
    ? 'The window and basis declarations are complete apart from currency declarations: '
      + 'no currency is declared for the window price rows, so this check assumes a common currency basis.'
    : 'The window and basis declarations are complete.';
}

function checkSplitWindow(
  { pre, post }: ReturnType<typeof priceWindows>, action: ValidSplitAction, config: AuditConfig,
  dropped: readonly AffectingDroppedRow[] = [],
  pricesUnavailableCode?: string,
): SplitEventCheck {
  const { symbol, exDate, splitNum, splitDen } = action;
  const factor = splitFactor(splitNum, splitDen);
  const actionRef = rowRef(action);
  const preRowRefs = pre.map(rowRef);
  const postRowRefs = post.map(rowRef);
  const windowRows = [...pre, ...post];
  const currencyEvidence = unprovenWindowCurrencyEvidence(
    windowRows, 'SPLIT.CURRENCY_BASIS_UNPROVEN', droppedCurrencyConflictRows(dropped),
  );
  const priceCurrencyBasisProven = currencyEvidence === undefined;
  const preMedianClose = priceCurrencyBasisProven ? medianDecimal(pre.map((row) => row.close)) : undefined;
  const postMedianClose = priceCurrencyBasisProven ? medianDecimal(post.map((row) => row.close)) : undefined;
  const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
  const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
  const priceNumerator = preMedianClose?.isZero() ? undefined : preMedianClose;
  const price = priceCurrencyBasisProven
    ? checkSide(config.priceBasis, factor.ratio, priceNumerator, postMedianClose, config.priceTolerancePct)
    : { basis: config.priceBasis };
  const volume = checkSide(
    config.volumeBasis, factor.ratio, postMedianVolume, preMedianVolume, config.volumeSupportTolerancePct,
  );

  let expectedPostClose: Decimal | undefined;
  if (preMedianClose !== undefined && !preMedianClose.isZero()) {
    if (price.basis === 'UNADJUSTED') expectedPostClose = preMedianClose.div(factor.ratio);
    if (price.basis === 'SPLIT_ADJUSTED') expectedPostClose = preMedianClose;
  }
  const commonCurrencyBasisAssumed = preMedianClose !== undefined
    && (postMedianClose !== undefined || expectedPostClose !== undefined)
    && windowRows.every((row) => row.currency === undefined);

  const actionRecordRefs = [actionRef];
  const firstPost = post[0];
  let firstPostEvidence = '';
  if (firstPost !== undefined) {
    const { definite, possible } = gapDroppedPriceRows(dropped, exDate, firstPost.date);
    const gapRows = [...definite, ...possible];
    if (gapRows.length === 0) {
      firstPostEvidence = ` The first trading day on or after the ex-date in the price data is ${firstPost.date}.`;
    } else {
      const gapText = droppedPriceGapText(gapRows);
      firstPostEvidence = ` The first surviving usable price row on or after the ex-date is ${firstPost.date}. `
        + gapText.charAt(0).toUpperCase() + gapText.slice(1)
        + ', so the first trading day in the supplied price data cannot be proven from the surviving rows.';
      actionRecordRefs.push(...gapRows.map(({ entry }) => ({ file: entry.file, row: entry.row })));
    }
  }
  const supportingEvidence: EvidenceItem[] = [{
    formulaId: 'SPLIT.ACTION_RECORD',
    observed: `${splitNum}:${splitDen}`,
    rowRefs: actionRecordRefs,
    explanation:
      `The corporate action record declares a ${action.actionType} ex-date ${exDate}.`
      + firstPostEvidence,
  }];
  const counterEvidence: EvidenceItem[] = [];
  const windowRefs = [...preRowRefs, ...postRowRefs];
  addSideEvidence('price', price, windowRefs, supportingEvidence, counterEvidence);
  addSideEvidence('volume', volume, windowRefs, supportingEvidence, counterEvidence);
  if (price.supported === false && price.observedRatio !== undefined && price.expectedRatio !== undefined) {
    const alternative = matchedAlternativeCandidate(
      price.observedRatio, price.expectedRatio, config.priceTolerancePct,
    );
    counterEvidence.push(alternative !== undefined
      ? {
        formulaId: 'SPLIT.ALTERNATIVE_FACTOR_MATCH',
        observed: decimalToString(price.observedRatio),
        expected: decimalToString(alternative),
        rowRefs: windowRefs,
        explanation:
          `The observed price ratio matches the alternative factor ${decimalToString(alternative)} `
          + `within tolerance while refuting the recorded factor ${decimalToString(price.expectedRatio)}; `
          + 'the data deterministically follow a different concrete factor than the record declares.',
      }
      : {
        formulaId: 'SPLIT.PRICE_DEVIATION_UNCONFIRMED',
        observed: decimalToString(price.observedRatio),
        expected: decimalToString(price.expectedRatio),
        rowRefs: windowRefs,
        explanation:
          'The median price ratio deviates from the recorded factor but matches no other concrete '
          + 'candidate factor (including 1.0, no split effect); market movement inside the window '
          + 'can produce such a deviation, so it is suspected, not confirmed.',
      });
  }
  const droppedRowRefs = dropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
  const missingEvidence: string[] = [];
  if (currencyEvidence !== undefined) {
    counterEvidence.push(currencyEvidence);
    missingEvidence.push(currencyEvidence.explanation);
  }
  if (dropped.length > 0) {
    const { evidence, missing } = droppedWindowEvidence(dropped, droppedRowRefs, pre.length + post.length > 0);
    counterEvidence.push(evidence);
    missingEvidence.push(missing);
  }
  if (counterEvidence.length === 0) {
    counterEvidence.push({
      formulaId: 'SPLIT.COUNTER_EVIDENCE_SCAN', observed: 'none', rowRefs: [actionRef],
      explanation: 'The available factor comparisons yielded no counter-evidence.',
    });
  }

  if (pre.length === 0 || post.length === 0) {
    missingEvidence.push('The price window needs rows both before and on or after the ex-date.');
  }
  if (pricesUnavailableCode !== undefined) {
    missingEvidence.push(
      `The prices file is unavailable (${pricesUnavailableCode}); `
      + 'no usable price rows could be read for the window.',
    );
  }
  if (price.basis === 'UNKNOWN') missingEvidence.push('The price basis is undeclared.');
  if (preMedianClose?.isZero()) {
    missingEvidence.push('A zero pre-split median close is not a usable price observation, so the price ratio cannot be judged.');
  }
  if (postMedianClose?.isZero()) {
    missingEvidence.push('A zero post-split median close is not a usable price observation, so the price ratio cannot be judged.');
  }
  if (volume.basis === 'UNKNOWN') {
    missingEvidence.push('The undeclared volume basis prevents checking the volume factor.');
  }
  if (preMedianVolume?.isZero()) {
    missingEvidence.push('A zero pre-split median volume prevents computing the volume ratio.');
  }
  if (missingEvidence.length === 0) missingEvidence.push(splitWindowCompletenessText(commonCurrencyBasisAssumed));

  const baseConclusion = splitConclusion(price, volume, config.priceTolerancePct);
  return {
    symbol, exDate, actionRef, factor, preRowRefs, postRowRefs, droppedRowRefs,
    ...(pre.length > 0 && post.length > 0 ? {
      windowStartDate: pre[0]!.date,
      windowEndDate: post[post.length - 1]!.date,
    } : {}),
    preMedianClose, postMedianClose, preMedianVolume, postMedianVolume,
    price, priceCurrencyBasisProven, commonCurrencyBasisAssumed, volume, expectedPostClose,
    conclusion: dropped.length > 0 ? downgradeForDroppedRows(baseConclusion) : baseConclusion,
    supportingEvidence, counterEvidence,
    alternatives: ['Market price movement or trading activity during the window can affect the median ratios.'],
    missingEvidence,
  };
}

export function checkSplitEvent(
  prices: readonly PriceRow[], action: CorporateAction, config: AuditConfig,
  droppedPrices: readonly DroppedRow[] = [],
  droppedActions: readonly DroppedRow[] = [],
): SplitEventCheck {
  if (!isValidSplitAction(action)) throw new RangeError('The action must declare a valid stock or reverse split ratio.');
  const window = priceWindows(prices.filter((row) => row.symbol === action.symbol), action.exDate);
  return checkSplitWindow(
    window, action, config,
    affectingDroppedRows(action.symbol, window.pre, window.post, {}, droppedPrices, droppedActions),
  );
}

export function checkSplitEvents(
  prices: readonly PriceRow[], actions: readonly CorporateAction[], config: AuditConfig,
  droppedPrices: readonly DroppedRow[] = [],
  droppedActions: readonly DroppedRow[] = [],
  unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
): SplitEventCheck[] {
  const splitActions = actions.filter(isValidSplitAction).sort((a, b) =>
    compareText(a.symbol, b.symbol) || compareText(a.exDate, b.exDate) || a.sourceRow - b.sourceRow,
  );
  const pricesBySymbol = new Map<string, PriceRow[]>();
  for (const { symbol } of splitActions) pricesBySymbol.set(symbol, []);
  for (const row of prices) pricesBySymbol.get(row.symbol)?.push(row);
  for (const rows of pricesBySymbol.values()) rows.sort(comparePriceRows);

  const exDatesBySymbol = new Map<string, string[]>();
  for (const action of splitActions) {
    const dates = exDatesBySymbol.get(action.symbol) ?? [];
    if (!dates.includes(action.exDate)) dates.push(action.exDate);
    exDatesBySymbol.set(action.symbol, dates);
  }

  return splitActions.map((action) => {
    const dates = exDatesBySymbol.get(action.symbol) ?? [];
    const position = dates.indexOf(action.exDate);
    const bounds: WindowBounds = {
      prevExDate: position > 0 ? dates[position - 1] : undefined,
      nextExDate: position >= 0 && position < dates.length - 1 ? dates[position + 1] : undefined,
    };
    const window = sortedPriceWindows(pricesBySymbol.get(action.symbol) ?? [], action.exDate, bounds);
    return checkSplitWindow(
      window,
      action,
      config,
      affectingDroppedRows(action.symbol, window.pre, window.post, bounds, droppedPrices, droppedActions),
      unavailableFiles.prices,
    );
  });
}

// --- T006: split-like hypotheses -------------------------------------------
// Book §6.2: a split-like jump is scored from window medians, volume is only
// weak corroboration, and without an explicit action record the conclusion
// can never exceed SUSPECTED_ANOMALY.

export interface SplitCandidateSelection {
  factor: SplitFactor;
  logResidual: Decimal;
  relativeResidual: Decimal;
}

/**
 * Picks the frozen candidate ratio closest to the observed price ratio in
 * log space. Exact ties keep the earlier entry of CANDIDATE_SPLIT_RATIOS.
 */
export function selectSplitCandidate(priceRatio: Decimal): SplitCandidateSelection {
  let best: SplitCandidateSelection | undefined;
  for (const { num, den } of CANDIDATE_SPLIT_RATIOS) {
    const factor = splitFactor(num, den);
    const residual = logResidual(priceRatio, factor.ratio);
    if (best === undefined || residual.lt(best.logResidual)) {
      best = {
        factor,
        logResidual: residual,
        relativeResidual: relativeResidual(priceRatio, factor.ratio),
      };
    }
  }
  // CANDIDATE_SPLIT_RATIOS is frozen non-empty, so a selection always exists.
  return best!;
}

function legIsSplitLike(ratio: Decimal, tolerancePct: number): boolean {
  const candidate = selectSplitCandidate(ratio);
  // R13 B-01 requires the same configured tolerance as other split matches
  // for the nearest frozen candidate. Log distance alone only showed it beat no-jump.
  return withinRelativeTolerance(ratio, candidate.factor.ratio, tolerancePct)
    && candidate.logResidual.lt(logResidual(ratio, new Decimal(1)));
}

export type VolumeSupport = 'SUPPORTS' | 'CONTRADICTS' | 'MISSING' | 'UNDECLARED_BASIS' | 'UNPROVEN_PRICE_CURRENCY';

export interface SplitHypothesis {
  symbol: string;
  /**
   * Finding event date: the declared ex-date for a recorded split (R-15),
   * else the first trading day on/after the suspected ex-date.
   */
  eventDate: string;
  /** Declared ex-date from the action record, when one exists. */
  declaredExDate?: string;
  /** Date of the surviving price row where the jump is first observed. */
  firstObservedDate: string;
  gapDroppedPrices?: readonly GapDroppedPrice[];
  /**
   * Dropped price rows falling inside the anchor measurement interval (previous
   * surviving row date to anchor row date). Drives the single-day vs surviving-row label.
   */
  measurementGapDroppedPrices?: readonly GapDroppedPrice[];
  fromDate: string;
  /** First pre-window row date of the judged window. */
  windowStartDate: string;
  /** Last post-window row date of the judged window. */
  windowEndDate: string;
  /** Recorded factor when an action record exists, else the window candidate. */
  candidate: SplitFactor;
  windowCandidate: SplitCandidateSelection;
  singleDayRatio: Decimal;
  /** Single-day ratios of every merged anchor (C-01); one entry when unmerged. */
  singleDayRatios: Decimal[];
  legs: { date: string; ratio: Decimal; splitLike: boolean }[];
  /** Scan ratio used to locate candidate windows. Judging it requires a proven currency basis. */
  priceRatio: Decimal;
  priceCurrencyBasisProven: boolean;
  commonCurrencyBasisAssumed: boolean;
  volumeRatio?: Decimal;
  volumeSupport: VolumeSupport;
  hasActionRecord: boolean;
  /**
   * Record-existence evidence (fix-4 K-02 five tiers, fix-5 L-01/L-05):
   * 'usable' — a usable split record exists (recorded hypothesis);
   * 'dropped' — a split record was provided for this symbol and this
   * exact event date but dropped before the audit (a dropped split
   * record reliably dated inside the window but on another date is
   * window evidence only, never event-date existence); 'unavailable'
   * — the actions file was rejected as a whole; 'not-provided' — no
   * actions file was provided, so no record could be consulted;
   * 'absent' — the usable actions file contains no split record for
   * this date; 'unknown' — dropped rows may include an event-date split
   * record, or all uncertain rows are reliably off-date but some have
   * unknown symbol attribution. Only 'absent' supports a definite
   * no-record claim.
   */
  recordExistence: 'usable' | 'dropped' | 'unavailable' | 'not-provided' | 'absent' | 'unknown';
  unknownOffDateOnly?: boolean;
  offDateUnknownDates?: string[];
  /**
   * File-level error code when the actions file was rejected as a
   * whole (fix-3 M-04): the hypothesis then reports no *usable*
   * record, never that no record exists.
   */
  actionsUnavailableCode?: string;
  actionRef?: RowRef;
  preRowRefs: RowRef[];
  postRowRefs: RowRef[];
  /** Dropped rows falling inside the judged window (fix-2). */
  droppedRowRefs: RowRef[];
  conclusion: AuditStatus;
  supportingEvidence: EvidenceItem[];
  counterEvidence: EvidenceItem[];
  alternatives: string[];
  missingEvidence: string[];
}

const HYPOTHESIS_ALTERNATIVES = [
  'A genuine market price shock can move the price by a split-like ratio.',
  'A currency or unit change in the source data can mimic a split ratio.',
  'A provider basis change (adjusted vs unadjusted history) can mimic a split ratio.',
];

function hypothesisVolumeSupport(
  volumeRatio: Decimal | undefined, candidateRatio: Decimal, config: AuditConfig,
): VolumeSupport {
  if (volumeRatio === undefined) return 'MISSING';
  if (config.volumeBasis === 'UNKNOWN') return 'UNDECLARED_BASIS';
  const expected = config.volumeBasis === 'UNADJUSTED' ? candidateRatio : new Decimal(1);
  return withinRelativeTolerance(volumeRatio, expected, config.volumeSupportTolerancePct)
    ? 'SUPPORTS'
    : 'CONTRADICTS';
}

interface JumpAnchor {
  /** Index of the first post-jump row. */
  index: number;
  singleDayRatio: Decimal;
  record?: ValidSplitAction;
}

function findAnchors(
  rows: PriceRow[], actions: readonly CorporateAction[], config: AuditConfig,
): JumpAnchor[] {
  const anchors: JumpAnchor[] = [];
  for (let index = 1; index < rows.length; index += 1) {
    const previous = rows[index - 1]!;
    const current = rows[index]!;
    if (previous.close.lte(0) || current.close.lte(0)) continue;
    const singleDayRatio = previous.close.div(current.close);
    // Anchor on an actual overnight jump; the window median below does the scoring.
    if (withinRelativeTolerance(singleDayRatio, new Decimal(1), config.priceTolerancePct)) continue;
    const record = actions
      .filter(isValidSplitAction)
      .filter((action) =>
        action.symbol === current.symbol
        && action.exDate > previous.date
        && action.exDate <= current.date)
      .sort((a, b) => a.sourceRow - b.sourceRow)[0];
    anchors.push({ index, singleDayRatio, record });
  }
  return anchors;
}

/**
 * Window rows for an anchor span [firstIndex, lastIndex], isolated from
 * neighboring anchors (R-01): the pre window starts no earlier than the
 * previous anchor's first post-jump row, and the post window ends before
 * the next anchor's first post-jump row.
 */
function anchorWindows(
  rows: PriceRow[],
  firstIndex: number,
  lastIndex: number,
  prevAnchorIndex: number | undefined,
  nextAnchorIndex: number | undefined,
): { pre: PriceRow[]; post: PriceRow[] } {
  const preStart = Math.max(prevAnchorIndex ?? 0, firstIndex - SPLIT_WINDOW_SIZE);
  const postEnd = Math.min(rows.length, lastIndex + SPLIT_WINDOW_SIZE, nextAnchorIndex ?? rows.length);
  return { pre: rows.slice(preStart, firstIndex), post: rows.slice(lastIndex, postEnd) };
}

function buildRecordedHypothesis(
  rows: PriceRow[],
  anchor: JumpAnchor,
  prevAnchorIndex: number | undefined,
  nextAnchorIndex: number | undefined,
  splitExDates: readonly string[],
  config: AuditConfig,
  droppedPrices: readonly DroppedRow[] = [],
  droppedActions: readonly DroppedRow[] = [],
): SplitHypothesis | undefined {
  const previous = rows[anchor.index - 1]!;
  const current = rows[anchor.index]!;
  const record = anchor.record!;
  let { pre, post } = anchorWindows(rows, anchor.index, anchor.index, prevAnchorIndex, nextAnchorIndex);
  // Neighboring recorded splits bound the window as well (R-01).
  const position = splitExDates.indexOf(record.exDate);
  const prevExDate = position > 0 ? splitExDates[position - 1] : undefined;
  const nextExDate = position >= 0 && position < splitExDates.length - 1
    ? splitExDates[position + 1]
    : undefined;
  if (prevExDate !== undefined) pre = pre.filter((row) => row.date >= prevExDate);
  if (nextExDate !== undefined) post = post.filter((row) => row.date < nextExDate);

  const preMedianClose = medianDecimal(pre.map((row) => row.close));
  const postMedianClose = medianDecimal(post.map((row) => row.close));
  if (preMedianClose === undefined || postMedianClose === undefined) return undefined;
  const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
  if (priceRatio === undefined) return undefined;

  const windowCandidate = selectSplitCandidate(priceRatio);
  const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
  const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
  const volumeRatio = preMedianVolume !== undefined && postMedianVolume !== undefined
    ? ratioOrUndefined(postMedianVolume, preMedianVolume)
    : undefined;
  const effectiveRatio = splitFactor(record.splitNum, record.splitDen).ratio;
  const volumeSupport = hypothesisVolumeSupport(volumeRatio, effectiveRatio, config);

  const dropped = affectingDroppedRows(
    current.symbol, pre, post, { prevExDate, nextExDate }, droppedPrices, droppedActions,
  );
  const check = checkSplitWindow({ pre, post }, record, config, dropped);
  const { definite, possible } = gapDroppedPriceRows(dropped, record.exDate, current.date);
  const gapDroppedPrices = [...definite, ...possible].map(({ entry, ...observation }) => observation);
  const measurementGap = gapDroppedPriceRows(dropped, previous.date, current.date, false);
  const measurementGapDroppedPrices = [...measurementGap.definite, ...measurementGap.possible]
    .map(({ entry, ...observation }) => observation);
  return {
    symbol: current.symbol,
    eventDate: record.exDate,
    declaredExDate: record.exDate,
    firstObservedDate: current.date,
    ...(gapDroppedPrices.length > 0 ? { gapDroppedPrices } : {}),
    measurementGapDroppedPrices,
    fromDate: previous.date,
    windowStartDate: pre[0]!.date,
    windowEndDate: post[post.length - 1]!.date,
    candidate: check.factor,
    windowCandidate,
    singleDayRatio: anchor.singleDayRatio,
    singleDayRatios: [anchor.singleDayRatio],
    legs: [{
      date: current.date,
      ratio: anchor.singleDayRatio,
      splitLike: legIsSplitLike(anchor.singleDayRatio, config.priceTolerancePct),
    }],
    priceRatio,
    priceCurrencyBasisProven: check.priceCurrencyBasisProven,
    commonCurrencyBasisAssumed: check.commonCurrencyBasisAssumed,
    volumeRatio,
    volumeSupport,
    hasActionRecord: true,
    recordExistence: 'usable',
    actionRef: check.actionRef,
    preRowRefs: pre.map(rowRef),
    postRowRefs: post.map(rowRef),
    droppedRowRefs: check.droppedRowRefs,
    conclusion: check.conclusion,
    supportingEvidence: check.supportingEvidence,
    counterEvidence: check.counterEvidence,
    alternatives: [...new Set([...check.alternatives, ...HYPOTHESIS_ALTERNATIVES])],
    missingEvidence: check.missingEvidence,
  };
}

function buildMergedHypothesis(
  rows: PriceRow[],
  cluster: JumpAnchor[],
  prevAnchorIndex: number | undefined,
  nextAnchorIndex: number | undefined,
  config: AuditConfig,
  droppedPrices: readonly DroppedRow[] = [],
  droppedActions: readonly DroppedRow[] = [],
  actionsUnavailableCode?: string,
  actionsNotProvided = false,
): SplitHypothesis | undefined {
  const first = cluster[0]!;
  const last = cluster[cluster.length - 1]!;
  const previous = rows[first.index - 1]!;
  const current = rows[first.index]!;
  const { pre, post } = anchorWindows(rows, first.index, last.index, prevAnchorIndex, nextAnchorIndex);
  const interior = rows.slice(first.index, last.index);
  // Fix-2: dropped rows inside the hypothesis window downgrade like
  // any split check (the no-record cap already keeps this at
  // SUSPECTED or below, so the downgrade is recorded as evidence and
  // missing input). Computed before the currency gate and the
  // record-existence evidence: fix-4 K-02 five-tier wording needs
  // the dropped action rows, and fix-9 F-01 puts certain
  // currency-conflict price drops inside the gate set.
  const dropped = affectingDroppedRows(
    current.symbol, pre, post,
    {
      prevExDate: prevAnchorIndex !== undefined ? rows[prevAnchorIndex]!.date : undefined,
      nextExDate: nextAnchorIndex !== undefined ? rows[nextAnchorIndex]!.date : undefined,
    },
    droppedPrices, droppedActions,
  );
  const droppedRowRefs = dropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
  const gateRows = [...pre, ...interior, ...post];
  const currencyEvidence = unprovenWindowCurrencyEvidence(
    gateRows, 'SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN',
    droppedCurrencyConflictRows(dropped),
  );
  const priceCurrencyBasisProven = currencyEvidence === undefined;
  const commonCurrencyBasisAssumed = priceCurrencyBasisProven
    && gateRows.every((row) => row.currency === undefined);
  const anchorGap = (start: string, end: string) => {
    const { definite, possible } = gapDroppedPriceRows(dropped, start, end, false);
    return {
      definite: definite.sort((a, b) => compareText(a.date, b.date)),
      possible,
    };
  };
  const firstGap = anchorGap(previous.date, current.date);
  const gapDroppedPrices = [...firstGap.definite, ...firstGap.possible].map(({ entry, ...observation }) => observation);
  // Fix-9 F-01: a certain price row dropped inside the first anchor
  // gap (between the last pre-jump row and the first post-jump row)
  // for a currency conflict is a complete price observation rejected
  // only for its currency declaration: the series contains an
  // observation on that day, so the move's first leg is dated there.
  // The event is dated to the earliest such day; firstObservedDate
  // keeps the first surviving post-jump row, and the hypothesis text
  // discloses the difference. Rows dropped for unusable values carry
  // no observation to date a leg to and do not shift the event date.
  const eventDate = firstGap.definite.find(({ entry }) => entry.code === 'CURRENCY_CONFLICT')?.date ?? current.date;

  // The scan locates potentially relevant windows by their raw close values.
  // Candidate-based evidence requires a proven window currency basis.
  const preMedianClose = medianDecimal(pre.map((row) => row.close));
  const postMedianClose = medianDecimal(post.map((row) => row.close));
  if (preMedianClose === undefined || postMedianClose === undefined) return undefined;
  const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
  if (priceRatio === undefined) return undefined;

  const windowCandidate = selectSplitCandidate(priceRatio);
  if (!withinRelativeTolerance(priceRatio, windowCandidate.factor.ratio, config.priceTolerancePct)) {
    return undefined;
  }
  // The anchoring jump itself must sit closer to the candidate than to no
  // jump. For a merged cluster the relevant jump is the combined overnight
  // move (product of the single-day ratios): one leg of a two-day move can
  // sit marginally closer to no-jump while the combined move is split-like.
  const combinedJump = cluster.reduce(
    (product, anchor) => product.mul(anchor.singleDayRatio),
    new Decimal(1),
  );
  if (
    logResidual(combinedJump, windowCandidate.factor.ratio)
      .gt(logResidual(combinedJump, new Decimal(1)))
  ) {
    return undefined;
  }

  const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
  const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
  const volumeRatio = preMedianVolume !== undefined && postMedianVolume !== undefined
    ? ratioOrUndefined(postMedianVolume, preMedianVolume)
    : undefined;
  const volumeSupport = priceCurrencyBasisProven
    ? hypothesisVolumeSupport(volumeRatio, windowCandidate.factor.ratio, config)
    : 'UNPROVEN_PRICE_CURRENCY';

  const preRowRefs = pre.map(rowRef);
  const postRowRefs = post.map(rowRef);
  const windowRefs = [...preRowRefs, ...postRowRefs];

  const supportingEvidence: EvidenceItem[] = priceCurrencyBasisProven ? [{
    formulaId: 'SPLIT.HYPOTHESIS.PRICE_RATIO',
    observed: decimalToString(priceRatio),
    expected: decimalToString(windowCandidate.factor.ratio),
    rowRefs: windowRefs,
    explanation:
      'The window-median price ratio is within tolerance of the candidate split ratio; '
      + 'a price ratio alone can never confirm a split.',
  }] : [];
  const isMerged = cluster.length > 1;
  const legs = cluster.map((anchor, index) => ({
    date: index === 0 ? eventDate : rows[anchor.index]!.date,
    ratio: anchor.singleDayRatio,
    splitLike: legIsSplitLike(anchor.singleDayRatio, config.priceTolerancePct),
  }));
  if (priceCurrencyBasisProven) {
    const consecutiveAnchors = cluster.every((anchor, index) => (
      index === 0 || anchor.index - cluster[index - 1]!.index === 1
    ));
    const jumpLabel = legs.every((leg) => leg.splitLike) ? 'split-like' : 'close-ratio';
    const mergeNote = `${consecutiveAnchors ? 'adjacent ' : ''}${jumpLabel} jumps within one window `
      + 'are reported as one hypothesis (combined window ratio above).';
    for (const anchor of cluster) {
      const previousRow = rows[anchor.index - 1]!;
      const anchorRow = rows[anchor.index]!;
      const { definite, possible } = anchor === first ? firstGap : anchorGap(previousRow.date, anchorRow.date);
      const gapRows = [...definite, ...possible];
      if (!isMerged && gapRows.length === 0) continue;

      let explanation = gapRows.length > 0
        ? `Close ratio into ${anchorRow.date} from the previous surviving row dated ${previousRow.date}`
        : `Single-day close ratio into ${anchorRow.date}`;
      if (definite.length > 0) {
        explanation += `, spanning dropped price data dated ${definite.map(({ date }) => date).join(', ')} `
          + `(${definite.map(({ identity }) => identity).join(', ')})`;
      }
      if (possible.length > 0) {
        explanation += '; dropped price data with unknown attribution '
          + `(${possible.map(({ identity }) => identity).join(', ')}) may fall in this gap`;
      }
      if (isMerged) {
        explanation += possible.length > 0
          ? `. ${mergeNote.charAt(0).toUpperCase()}${mergeNote.slice(1)}`
          : `; ${mergeNote}`;
      } else {
        explanation += '.';
      }
      supportingEvidence.push({
        formulaId: 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
        observed: decimalToString(anchor.singleDayRatio),
        rowRefs: [
          rowRef(previousRow), rowRef(anchorRow),
          ...gapRows.map(({ entry }) => ({ file: entry.file, row: entry.row })),
        ],
        explanation,
      });
    }
  }
  // Fix-6 J-04: evidence inherits the main computation's window,
  // symbol and type constraints. Within that window a reliable
  // date excludes event-date candidacy even if symbol or type is
  // unknown. Unreliable symbol attribution can still leave the
  // window input for this symbol incomplete.
  const SPLIT_TYPES = new Set(['stock_split', 'reverse_split']);
  const droppedActionRows = dropped.filter(({ entry }) => entry.role === 'actions');
  const isCertainSplit = ({ entry, certain }: AffectingDroppedRow): boolean =>
    certain && entry.reliableActionType && entry.actionType !== undefined
    && SPLIT_TYPES.has(entry.actionType);
  const certainSplitDropped = droppedActionRows.filter((row) =>
    isCertainSplit(row) && row.entry.exDate === current.date);
  const offDateSplitDropped = droppedActionRows.filter((row) =>
    isCertainSplit(row) && row.entry.exDate !== current.date);
  const unknownActionRows = droppedActionRows.filter((row) => !isCertainSplit(row));
  const isOffDate = ({ entry }: AffectingDroppedRow): boolean =>
    entry.reliableDate && entry.exDate !== current.date;
  const offDateUnknownRows = unknownActionRows.filter(isOffDate);
  const eventDateUnknownRows = unknownActionRows.filter((row) => !isOffDate(row));
  const offDateSymbolUnknownRows = offDateUnknownRows.filter(({ entry }) => !entry.reliableSymbol);
  const recordExistence: SplitHypothesis['recordExistence'] =
    actionsNotProvided ? 'not-provided'
      : actionsUnavailableCode !== undefined ? 'unavailable'
        : certainSplitDropped.length > 0 ? 'dropped'
          : eventDateUnknownRows.length > 0 || offDateSymbolUnknownRows.length > 0 ? 'unknown'
            : 'absent';
  const unknownOffDateOnly = recordExistence === 'unknown' && eventDateUnknownRows.length === 0;
  const offDateUnknownDates = unknownOffDateOnly
    ? [...new Set(offDateSymbolUnknownRows.map(({ entry }) => entry.exDate!))].sort()
    : undefined;
  const offDateUnknownDateText = offDateUnknownDates?.join(', ');
  const droppedSplitRefs = certainSplitDropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
  const droppedSplitText = droppedEvidenceText(certainSplitDropped);
  const unknownEvidenceRows = unknownOffDateOnly ? offDateSymbolUnknownRows : eventDateUnknownRows;
  const unknownActionRefs = unknownEvidenceRows.map(({ entry }) => ({ file: entry.file, row: entry.row }));
  const unknownActionText = droppedEvidenceText(unknownEvidenceRows);
  const eventDateUnknownIdentities = eventDateUnknownRows
    .map(({ entry }) => droppedRowIdentity(entry)).join(', ');
  const offDateUnknownText = droppedEvidenceText(offDateUnknownRows);
  const offDateUnknownSentences = offDateUnknownRows.map(({ entry }) => entry.reliableSymbol
    ? `A dropped record for this symbol dated ${entry.exDate} (${droppedRowIdentity(entry)}) has unknown type `
      + `and falls in the judged window; its reliable date excludes it as a record for the event date ${current.date}.`
    : `A dropped record reliably dated ${entry.exDate} (${droppedRowIdentity(entry)}) has a date inside the judged window range; `
      + `its reliable date excludes it as a record for the event date ${current.date}, `
      + 'although whether it belongs to this symbol cannot be proven.').join(' ');
  const offDateSplitRefs = offDateSplitDropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
  const offDateSplitText = droppedEvidenceText(offDateSplitDropped);
  const singleOffDateSplit = offDateSplitDropped.length === 1;
  const singleUnresolvedRow = unknownEvidenceRows.length === 1;
  const unresolvedRows = singleUnresolvedRow ? 'row' : 'rows';
  const dated = singleUnresolvedRow ? 'is reliably dated' : 'are reliably dated';
  const belongs = singleUnresolvedRow ? 'it belongs' : 'they belong';
  const unconfirmed = priceCurrencyBasisProven
    ? 'the jump cannot be confirmed as a split'
    : 'the observed price move cannot be confirmed as a split';
  const offDateSplitSentences = offDateSplitDropped
    .map(({ entry }) =>
      `A dropped split record dated ${entry.exDate} (${droppedRowIdentity(entry)}) falls in the `
      + `judged window; whether it relates to this ${priceCurrencyBasisProven ? 'jump' : 'observed price move'} is unknown.`)
    .join(' ');

  const counterEvidence: EvidenceItem[] = [recordExistence === 'dropped'
    ? {
      formulaId: 'SPLIT.HYPOTHESIS.DROPPED_ACTION_RECORD',
      observed: `split action record provided but dropped (${droppedSplitText})`,
      rowRefs: droppedSplitRefs,
      explanation:
        'A corporate action record declares a split at this date, but it was dropped '
        + `during parsing or validation, so its declared ratio cannot be used and ${unconfirmed}.`,
    }
    : recordExistence === 'unknown'
      ? {
        formulaId: 'SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN',
        observed: (unknownOffDateOnly
          ? `no split record for the event date; symbol attribution of off-date dropped ${unresolvedRows} undetermined`
          : 'split record existence undetermined') + ` (dropped action ${unresolvedRows}: ${unknownActionText})`,
        rowRefs: unknownActionRefs,
        explanation: unknownOffDateOnly
          ? `The dropped ${unresolvedRows} with unresolved symbol attribution ${dated} ${offDateUnknownDateText}, `
            + `which excludes ${singleUnresolvedRow ? 'it as a record' : 'them as records'} for the event date ${current.date}. `
            + `Whether ${belongs} to this symbol cannot be determined. `
            + `Without a split record for the event date, ${unconfirmed}.`
          : 'Whether a corporate action record declares a split at this date cannot be determined: '
            + `${singleUnresolvedRow ? 'a dropped action row' : 'dropped action rows'} `
            + `whose attribution is unknown (${eventDateUnknownIdentities}) may include `
            + `a split record for this symbol at this date, so ${unconfirmed}.`,
      }
      : {
        formulaId: 'SPLIT.HYPOTHESIS.NO_ACTION_RECORD',
        observed: recordExistence === 'not-provided'
          ? 'no corporate action record can be consulted (no actions file was provided)'
          : actionsUnavailableCode !== undefined
            ? `no usable split action record (actions file unavailable: ${actionsUnavailableCode})`
            : 'no split action record',
        rowRefs: windowRefs,
        explanation: recordExistence === 'not-provided'
          ? 'No actions file was provided, so whether a corporate action record declares '
            + `a split at this date cannot be determined and ${unconfirmed}.`
          : actionsUnavailableCode !== undefined
            ? 'The actions file is unavailable, so no usable corporate action record can be '
              + `consulted for this date and ${unconfirmed}.`
            : `No corporate action record declares a split at this date, so ${unconfirmed}.`,
      }];
  // Fix-5 L-01: window-internal dropped split records reliably
  // dated on another date are window evidence only. They are
  // stated on their own, with their dates and row identities, and
  // never as a record for the event date.
  if (offDateSplitDropped.length > 0) {
    counterEvidence.push({
      formulaId: 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT',
      observed: `dropped split ${singleOffDateSplit ? 'record' : 'records'} dated inside the window `
        + `but not at this date (${offDateSplitText})`,
      rowRefs: offDateSplitRefs,
      explanation:
        `${offDateSplitSentences} The ${singleOffDateSplit ? 'record is' : 'records are'} not dated ${current.date}, `
        + `so ${singleOffDateSplit ? 'it does' : 'they do'} not prove a split record `
        + `for this ${priceCurrencyBasisProven ? 'jump' : 'event'}.`,
    });
  }
  if (offDateUnknownRows.length > 0) {
    counterEvidence.push({
      formulaId: 'SPLIT.HYPOTHESIS.OFF_DATE_UNKNOWN_ATTRIBUTION',
      observed: `dropped ${offDateUnknownRows.length === 1 ? 'record' : 'records'} reliably dated inside the window but not at this date, `
        + `with unknown attribution (${offDateUnknownText})`,
      rowRefs: offDateUnknownRows.map(({ entry }) => ({ file: entry.file, row: entry.row })),
      explanation: offDateUnknownSentences,
    });
  }
  const splitRecordNeeded = priceCurrencyBasisProven
    ? `A usable split record dated ${current.date} would be needed to confirm the jump as a split.`
    : `A usable split record dated ${current.date} would be needed to judge the observed price move as a split `
      + 'once the price currency basis is proven.';
  const splitDescription = priceCurrencyBasisProven ? 'the suspected split' : 'this event';
  const missingEvidence: string[] = [
    recordExistence === 'dropped'
      ? `A usable split ratio from the dropped split record (${droppedSplitText}); `
        + 'the record was provided but dropped before the audit, so its ratio is unknown.'
      : recordExistence === 'unknown'
        ? unknownOffDateOnly
          ? `The dropped ${unresolvedRows} with unresolved symbol attribution (${unknownActionText}) ${dated} `
            + `${offDateUnknownDateText} and cannot be ${singleUnresolvedRow ? 'a record' : 'records'} for the event date. `
            + `Whether ${belongs} to this symbol cannot be determined. ${splitRecordNeeded}`
          : `No usable corporate action record is available for ${splitDescription}; whether an original record `
            + 'declaring a split at this date exists cannot be determined '
            + `(dropped action ${unresolvedRows} with unknown attribution: ${unknownActionText}).`
        : recordExistence === 'not-provided'
          ? `Whether a corporate action record exists for ${splitDescription} cannot be `
            + 'determined because no actions file was provided.'
          : actionsUnavailableCode !== undefined
            ? `No usable corporate action record is available for ${splitDescription} `
              + `(the actions file is unavailable: ${actionsUnavailableCode}); `
              + 'whether a split record exists cannot be determined.'
            : `A corporate action record for ${splitDescription} is missing.`,
  ];
  if (!priceCurrencyBasisProven) {
    missingEvidence[0] += ' Whether the observed price move is split-like cannot be judged until the price currency basis is proven.';
  }
  if (commonCurrencyBasisAssumed) {
    missingEvidence.push(
      'No currency is declared for the window price rows; the window price ratios assume a common currency basis.',
    );
  }
  if (offDateSplitDropped.length > 0) {
    missingEvidence.push(`${offDateSplitSentences} ${splitRecordNeeded}`);
  }
  if (offDateUnknownRows.length > 0) {
    if (recordExistence === 'absent') {
      missingEvidence.push(`${offDateUnknownSentences} ${splitRecordNeeded}`);
    } else if (recordExistence === 'unknown' && !unknownOffDateOnly) {
      missingEvidence.push(offDateUnknownSentences);
    }
  }

  if (volumeSupport === 'SUPPORTS' && volumeRatio !== undefined) {
    supportingEvidence.push({
      formulaId: 'SPLIT.HYPOTHESIS.VOLUME_RATIO',
      observed: decimalToString(volumeRatio),
      expected: decimalToString(
        config.volumeBasis === 'UNADJUSTED' ? windowCandidate.factor.ratio : new Decimal(1),
      ),
      rowRefs: windowRefs,
      explanation:
        'The window-median volume ratio weakly corroborates the candidate split ratio; '
        + 'volume corroboration alone cannot confirm a split.',
    });
  } else if (volumeSupport === 'CONTRADICTS' && volumeRatio !== undefined) {
    counterEvidence.push({
      formulaId: 'SPLIT.HYPOTHESIS.VOLUME_RATIO',
      observed: decimalToString(volumeRatio),
      expected: decimalToString(
        config.volumeBasis === 'UNADJUSTED' ? windowCandidate.factor.ratio : new Decimal(1),
      ),
      rowRefs: windowRefs,
      explanation:
        'The window-median volume ratio does not support the candidate split ratio.',
    });
  } else if (volumeSupport === 'MISSING') {
    missingEvidence.push(
      'Volume corroboration is unavailable because a window median volume is zero or missing.',
    );
  } else if (priceCurrencyBasisProven) {
    missingEvidence.push(
      'The undeclared volume basis prevents judging volume corroboration.',
    );
  }
  if (currencyEvidence !== undefined) {
    counterEvidence.push(currencyEvidence);
    missingEvidence.push(currencyEvidence.explanation);
  }
  if (config.priceBasis === 'UNKNOWN') {
    missingEvidence.push('The price basis is undeclared.');
  }

  if (dropped.length > 0) {
    const { evidence, missing } = droppedWindowEvidence(dropped, droppedRowRefs, true);
    counterEvidence.push(evidence);
    missingEvidence.push(missing);
  }

  return {
    symbol: current.symbol,
    eventDate,
    firstObservedDate: current.date,
    ...(gapDroppedPrices.length > 0 ? { gapDroppedPrices } : {}),
    fromDate: previous.date,
    windowStartDate: pre[0]!.date,
    windowEndDate: post[post.length - 1]!.date,
    candidate: windowCandidate.factor,
    windowCandidate,
    singleDayRatio: first.singleDayRatio,
    singleDayRatios: cluster.map((anchor) => anchor.singleDayRatio),
    legs,
    priceRatio,
    priceCurrencyBasisProven,
    commonCurrencyBasisAssumed,
    volumeRatio,
    volumeSupport,
    hasActionRecord: false,
    recordExistence,
    ...(unknownOffDateOnly ? { unknownOffDateOnly, offDateUnknownDates } : {}),
    actionsUnavailableCode,
    preRowRefs,
    postRowRefs,
    droppedRowRefs,
    // Hard cap (Book §0.3): without an action record a split-like jump is at
    // most SUSPECTED_ANOMALY, and without any volume evidence it is weaker still.
    conclusion: downgradeForDroppedRows(
      !priceCurrencyBasisProven || volumeSupport === 'MISSING' ? 'INDETERMINATE' : 'SUSPECTED_ANOMALY',
    ),
    supportingEvidence,
    counterEvidence,
    alternatives: [...HYPOTHESIS_ALTERNATIVES],
    missingEvidence,
  };
}

/**
 * Detects split-like price jumps per symbol. Recorded splits without a
 * split-like jump are covered by checkSplitEvents, not by this scan.
 * Adjacent unrecorded anchors (index gap at most the window size) merge
 * into one hypothesis judged on the combined window (C-01); windows are
 * isolated from neighboring anchors so adjacent events cannot contaminate
 * each other's medians (R-01).
 */
export function detectSplitHypotheses(
  prices: readonly PriceRow[], actions: readonly CorporateAction[], config: AuditConfig,
  droppedPrices: readonly DroppedRow[] = [],
  droppedActions: readonly DroppedRow[] = [],
  unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
  notProvidedFiles: Partial<Record<'prices' | 'actions' | 'intraday', true>> = {},
): SplitHypothesis[] {
  const pricesBySymbol = new Map<string, PriceRow[]>();
  for (const row of prices) {
    const rows = pricesBySymbol.get(row.symbol) ?? [];
    rows.push(row);
    pricesBySymbol.set(row.symbol, rows);
  }

  const hypotheses: SplitHypothesis[] = [];
  for (const symbol of [...pricesBySymbol.keys()].sort(compareText)) {
    const rows = pricesBySymbol.get(symbol)!.sort(comparePriceRows);
    const anchors = findAnchors(rows, actions, config);
    const splitExDates = [...new Set(
      actions.filter(isValidSplitAction)
        .filter((action) => action.symbol === symbol)
        .map((action) => action.exDate),
    )].sort(compareText);

    let cluster: JumpAnchor[] = [];
    const flushCluster = (nextAnchorIndex: number | undefined) => {
      if (cluster.length === 0) return;
      const firstPosition = anchors.indexOf(cluster[0]!);
      const prevAnchorIndex = firstPosition > 0 ? anchors[firstPosition - 1]!.index : undefined;
      const hypothesis = buildMergedHypothesis(
        rows, cluster, prevAnchorIndex, nextAnchorIndex, config, droppedPrices, droppedActions,
        unavailableFiles.actions, notProvidedFiles.actions === true,
      );
      if (hypothesis !== undefined) hypotheses.push(hypothesis);
      cluster = [];
    };

    for (let position = 0; position < anchors.length; position += 1) {
      const anchor = anchors[position]!;
      if (anchor.record !== undefined) {
        flushCluster(anchor.index);
        const hypothesis = buildRecordedHypothesis(
          rows,
          anchor,
          position > 0 ? anchors[position - 1]!.index : undefined,
          position < anchors.length - 1 ? anchors[position + 1]!.index : undefined,
          splitExDates,
          config,
          droppedPrices,
          droppedActions,
        );
        if (hypothesis !== undefined) hypotheses.push(hypothesis);
        continue;
      }
      const lastInCluster = cluster[cluster.length - 1];
      if (lastInCluster !== undefined && anchor.index - lastInCluster.index > SPLIT_WINDOW_SIZE) {
        flushCluster(anchor.index);
      }
      cluster.push(anchor);
    }
    flushCluster(undefined);
  }
  return hypotheses;
}
