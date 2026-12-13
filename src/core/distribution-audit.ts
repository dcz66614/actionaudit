import Decimal from 'decimal.js';
import {
  absoluteResidual, decimalToString, ratioOrUndefined, sumDecimals, withinRelativeTolerance,
} from './decimal';
import { downgradeForDroppedRows } from './split-audit';
import {
  affectingCertainty, droppedCoverageText, droppedRowIdentity, droppedSymbolExcluded,
  type AffectingDroppedRow,
  type AuditConfig, type AuditStatus, type CorporateAction, type DroppedRow,
  type EvidenceItem, type PriceRow, type RowRef,
} from './types';

// Book §6.3: F = AdjClose/Close, m_observed = F_prev/F_ex, and each
// distribution interpretation predicts m = 1 - D/P_prev. The adjustment scope
// comes from adjCloseSemantics: under TOTAL_RETURN_ADJUSTED the expected
// multiplier counts the total distribution once. cash_dividend records
// transcribe the source Dividends field, and dividendsFieldSemantics declare
// what that field contains: under INCLUDES_CAPITAL_GAINS the ordinary amount
// is derived as cash_dividend total minus capital-gain total (R-06; a
// negative result contradicts the declaration and stays INDETERMINATE);
// under ORDINARY_ONLY the field total is the ordinary amount. Interpretations
// are built from the derived amounts (TOTAL = ordinary + capital gain,
// DOUBLE_COUNT = ordinary + 2 x capital gain). Unknown semantics never
// produce CONSISTENT, and a double-counted or unadjusted capital gain never
// passes.

export type DistributionInterpretationKind =
  | 'ORDINARY_ONLY'
  | 'TOTAL'
  | 'DOUBLE_COUNT'
  | 'UNKNOWN_COUNTED';

/**
 * Multiplier matching tolerance (percent, relative). Distribution multipliers
 * are ratios of quoted prices, so they use a tight tolerance; the 8% split
 * window heuristic would bless multipliers that are wrong by several percent
 * of the share price.
 */
export const DISTRIBUTION_MATCH_TOLERANCE_PCT = 0.1;

export interface DistributionInterpretation {
  kind: DistributionInterpretationKind;
  /** Summed D when the pricing basis is comparable, its categories are complete for every event, and the declared theory is valid. */
  distributionAmount?: Decimal;
  theoreticalMultiplier?: Decimal;
  residual?: Decimal;
  matches: boolean;
  cumulativeTheoreticalMultiplier?: Decimal;
}

export interface DistributionCheck {
  symbol: string;
  exDate: string;
  actionRefs: RowRef[];
  prevRowRef?: RowRef;
  exRowRef?: RowRef;
  prevClose?: Decimal;
  fPrev?: Decimal;
  fEx?: Decimal;
  mObserved?: Decimal;
  /** mObserved with in-interval split factors stripped (R-02); equals mObserved when no split falls in the interval. */
  mDistribution?: Decimal;
  /** Product of split ratios stripped from mObserved, when any split fell in the interval. */
  splitFactorProduct?: Decimal;
  splitActionRefs: RowRef[];
  /** Ex-dates sharing this check's observation interval (R-03); includes exDate. */
  intervalExDates: string[];
  /** Action rows dropped before the audit that bear on this check (R-05). */
  droppedActionRefs: RowRef[];
  /** Price rows dropped inside this check's observation interval (fix-2 N-15). */
  droppedPriceRefs: RowRef[];
  /**
   * True when this ex-date has no usable cash distribution record
   * (synthetic group: every candidate record was dropped, fix-4
   * K-03). The amount fields then hold zero placeholders that must
   * never be presented as observed amounts.
   */
  amountsUnknown: boolean;
  cashCapGainDroppedUnknown: boolean;
  rocDroppedUnknown: boolean;
  amountsDroppedUnknown: boolean;
  ordinaryComputable: boolean;
  ordinaryUncomputableReason?: string;
  currencyBasisProven: boolean;
  commonCurrencyBasisAssumed: boolean;
  categoryPresentations: {
    cashDividend: string;
    capitalGain: string;
    returnOfCapital: string;
    unknown: string;
  };
  /** Usable-record sum for the source Dividends field. Present via categoryPresentations. */
  cashDividendAmount: Decimal;
  /** Ordinary amount derived under the declared field semantics (R-06). Zero when ordinaryComputable is false. */
  ordinaryAmount: Decimal;
  /** Usable-record sums. Present via categoryPresentations. */
  capitalGainAmount: Decimal;
  returnOfCapitalAmount: Decimal;
  unknownAmount: Decimal;
  hasUnknownDistribution: boolean;
  interpretations: DistributionInterpretation[];
  cumulativeObservedMultiplier?: Decimal;
  conclusion: AuditStatus;
  code?: string;
  conditionalNote?: string;
  supportingEvidence: EvidenceItem[];
  counterEvidence: EvidenceItem[];
  alternatives: string[];
  missingEvidence: string[];
}

const CASH_ACTION_TYPES = new Set([
  'cash_dividend',
  'capital_gain_distribution',
  'return_of_capital',
  'unknown_cash_distribution',
]);

const INTERPRETATION_LABELS: Record<DistributionInterpretationKind, string> = {
  ORDINARY_ONLY: 'ordinary cash dividends only',
  TOTAL: 'ordinary dividends plus capital-gain distributions counted once',
  DOUBLE_COUNT: 'capital-gain distributions counted twice',
  UNKNOWN_COUNTED: 'ordinary, capital-gain, and unknown distributions counted once',
};

function compareText(a: string, b: string): number {
  if (a < b) return -1;
  return a === b ? 0 : 1;
}

function rowRef(row: PriceRow | CorporateAction): RowRef {
  return { file: row.sourceFile, row: row.sourceRow };
}

interface DistributionGroup {
  symbol: string;
  exDate: string;
  actions: CorporateAction[];
}

function groupCashActions(actions: readonly CorporateAction[]): DistributionGroup[] {
  const groups = new Map<string, DistributionGroup>();
  for (const action of actions) {
    if (!CASH_ACTION_TYPES.has(action.actionType)) continue;
    const key = `${action.symbol}\u0000${action.exDate}`;
    const group = groups.get(key) ?? { symbol: action.symbol, exDate: action.exDate, actions: [] };
    group.actions.push(action);
    groups.set(key, group);
  }
  return [...groups.values()].sort((a, b) =>
    compareText(a.symbol, b.symbol) || compareText(a.exDate, b.exDate));
}

function participatesInCurrencyBasis(row: CorporateAction | PriceRow): boolean {
  return !('cashAmount' in row && row.cashAmount?.isZero());
}

function currencyBasis<T extends CorporateAction | PriceRow>(rows: readonly T[], universeUndeclared: boolean) {
  const declared = new Set<string>();
  const undeclared: T[] = [];
  for (const row of rows) {
    if (!participatesInCurrencyBasis(row)) continue;
    if (row.currency === undefined) undeclared.push(row);
    else declared.add(row.currency);
  }
  return { declared, undeclared, comparable: declared.size <= 1 && (universeUndeclared || undeclared.length === 0) };
}

export function distributionCompletenessText(commonCurrencyBasisAssumed: boolean): string {
  return commonCurrencyBasisAssumed
    ? 'The distribution inputs and semantics declarations are complete apart from currency declarations: '
      + 'no currency is declared for the compared rows, so this check assumes a common currency basis.'
    : 'The distribution inputs and semantics declarations are complete.';
}

function rowIdentities(rows: readonly (CorporateAction | PriceRow)[]): string {
  return rows.map((row) => `${row.sourceFile}:${row.sourceRow}`).join(', ');
}

function declaredCurrencyRows(rows: readonly (CorporateAction | PriceRow)[]): string {
  return rows.filter((row) => row.currency !== undefined && participatesInCurrencyBasis(row))
    .map((row) => `${row.sourceFile}:${row.sourceRow} (${row.currency})`).join(', ');
}

function currencyBreakdown(rows: readonly (CorporateAction & { cashAmount: Decimal })[]): string {
  const sums = new Map<string, Decimal>();
  const undeclared: string[] = [];
  for (const row of rows) {
    if (row.currency === undefined) {
      undeclared.push(`undeclared ${decimalToString(row.cashAmount)}`);
    } else {
      sums.set(row.currency, (sums.get(row.currency) ?? new Decimal(0)).plus(row.cashAmount));
    }
  }
  const declared = [...sums.keys()].sort(compareText)
    .map((currency) => `${currency} ${decimalToString(sums.get(currency)!)}`);
  return [...declared, ...undeclared].join(' + ');
}

interface EventAmounts {
  ordinary: Decimal;
  capitalGain: Decimal;
  unknown: Decimal;
}

function kindAmount(kind: DistributionInterpretationKind, amounts: EventAmounts): Decimal {
  switch (kind) {
    case 'ORDINARY_ONLY':
      return amounts.ordinary;
    case 'TOTAL':
      return amounts.ordinary.plus(amounts.capitalGain);
    case 'DOUBLE_COUNT':
      return amounts.ordinary.plus(amounts.capitalGain.mul(2));
    case 'UNKNOWN_COUNTED':
      return amounts.ordinary.plus(amounts.capitalGain).plus(amounts.unknown);
  }
}

const INTERPRETATION_KINDS: DistributionInterpretationKind[] = [
  'ORDINARY_ONLY', 'TOTAL', 'DOUBLE_COUNT', 'UNKNOWN_COUNTED',
];

/**
 * Builds the four interpretations for one observation interval. When
 * several ex-dates share the interval (R-03), each interpretation's
 * theoretical multiplier is the product of the per-event multipliers
 * (1 - D_kind_i / P_prev); the single observed multiplier is compared
 * once, jointly. distributionAmount reports the summed D across events.
 */
function buildInterpretations(
  events: readonly EventAmounts[],
  prevClose: Decimal | undefined,
  mObserved: Decimal | undefined,
  computableKinds: ReadonlySet<DistributionInterpretationKind>,
  theoryComputable: boolean,
): DistributionInterpretation[] {
  const interpretations = INTERPRETATION_KINDS.map((kind) => {
    const interpretation: DistributionInterpretation = {
      kind,
      matches: false,
    };
    if (!computableKinds.has(kind)) return interpretation;
    interpretation.distributionAmount = sumDecimals(events.map((event) => kindAmount(kind, event)));
    // Fix-2 N-07: a missing amount (or another theory-breaking input)
    // leaves the theoretical multiplier undefined so the cumulative
    // theoretical chain breaks instead of continuing as if the unknown
    // amount were 0.
    if (theoryComputable && prevClose !== undefined && !prevClose.isZero()) {
      let product = new Decimal(1);
      for (const event of events) {
        product = product.mul(new Decimal(1).minus(kindAmount(kind, event).div(prevClose)));
      }
      interpretation.theoreticalMultiplier = product;
    }
    if (mObserved !== undefined && interpretation.theoreticalMultiplier !== undefined) {
      interpretation.residual = absoluteResidual(mObserved, interpretation.theoreticalMultiplier);
    }
    return interpretation;
  });

  // Matching is pure tolerance: an interpretation whose relative residual is
  // within the distribution tolerance is supported by the observation. Rival
  // interpretations may match at once when a capital gain is tiny; the
  // conclusion logic, not the match flag, decides which supported
  // interpretation governs the verdict (TOTAL matching always wins).
  for (const interpretation of interpretations) {
    const { theoreticalMultiplier } = interpretation;
    if (mObserved === undefined || theoreticalMultiplier === undefined) continue;
    interpretation.matches = withinRelativeTolerance(
      mObserved, theoreticalMultiplier, DISTRIBUTION_MATCH_TOLERANCE_PCT,
    );
  }
  return interpretations;
}

function isValidSplit(action: CorporateAction): boolean {
  const { actionType, splitNum, splitDen } = action;
  if (splitNum === undefined || splitDen === undefined || splitNum <= 0n || splitDen <= 0n) return false;
  return (actionType === 'stock_split' && splitNum > splitDen)
    || (actionType === 'reverse_split' && splitNum < splitDen);
}

function matchingKinds(interpretations: readonly DistributionInterpretation[]): string {
  const kinds = interpretations.filter((item) => item.matches).map((item) => item.kind);
  return kinds.length > 0 ? kinds.join(', ') : 'none';
}

interface ConclusionOutcome {
  conclusion: AuditStatus;
  code?: string;
  conditionalNote?: string;
}

function distributionConclusion(
  computable: boolean,
  hasUnknownDistribution: boolean,
  returnOfCapitalAmount: Decimal,
  capitalGainAmount: Decimal,
  interpretations: readonly DistributionInterpretation[],
  config: AuditConfig,
  provenNegativeDates: readonly string[],
): ConclusionOutcome {
  const byKind = (kind: DistributionInterpretationKind) =>
    interpretations.find((item) => item.kind === kind)!;

  if (!computable) return { conclusion: 'INDETERMINATE' };

  if (provenNegativeDates.length > 0) {
    const dateLabel = provenNegativeDates.length === 1 ? 'ex-date' : 'ex-dates';
    return {
      conclusion: 'INDETERMINATE',
      conditionalNote:
        'Under the INCLUDES_CAPITAL_GAINS declaration the cash_dividend total is smaller than '
        + `the capital-gain total for ${dateLabel} ${provenNegativeDates.join(', ')}, yielding `
        + 'a negative derived ordinary amount. The records contradict the declared field '
        + 'semantics and the distribution cannot be judged.',
    };
  }

  if (config.adjCloseSemantics === 'UNKNOWN') {
    return {
      conclusion: 'INDETERMINATE',
      conditionalNote:
        `Matching interpretations: ${matchingKinds(interpretations)}. `
        + 'The Adj Close semantics are undeclared, so no interpretation can be '
        + 'judged consistent or inconsistent.',
    };
  }
  if (config.adjCloseSemantics === 'PROVIDER_DEFINED') {
    return {
      conclusion: 'INDETERMINATE',
      conditionalNote:
        `Matching interpretations under a total-return assumption: ${matchingKinds(interpretations)}. `
        + 'Provider-defined Adj Close semantics prevent a firm conclusion.',
    };
  }
  if (hasUnknownDistribution) {
    return {
      conclusion: 'INDETERMINATE',
      conditionalNote:
        'An unknown cash distribution is present; it is never relabelled as an '
        + 'ordinary dividend, so the adjustment cannot be judged.',
    };
  }
  if (returnOfCapitalAmount.gt(0)) {
    return {
      conclusion: 'INDETERMINATE',
      conditionalNote:
        'A return of capital is present; its adjustment treatment is '
        + 'provider-dependent and it is not equated with an ordinary dividend.',
    };
  }
  if (config.dividendsFieldSemantics === 'UNKNOWN') {
    return {
      conclusion: 'INDETERMINATE',
      conditionalNote:
        `Matching interpretations: ${matchingKinds(interpretations)}. `
        + 'The Dividends field semantics are undeclared, so the matching '
        + 'interpretation cannot be selected as the verdict.',
    };
  }
  // TOTAL_RETURN_ADJUSTED with declared field semantics (Book §6.3): the
  // expected multiplier always counts the total distribution once, whichever
  // way the Dividends field is declared. Field semantics only choose the
  // mechanism explanation attached to a failure code.
  if (byKind('TOTAL').matches) {
    // R-09: D/P_prev presumes amounts and P_prev share a price basis; an
    // undeclared price basis keeps the match conditional.
    if (config.priceBasis === 'UNKNOWN') {
      return {
        conclusion: 'INDETERMINATE',
        conditionalNote:
          'The observed multiplier matches the total-distribution expectation, but the price '
          + 'basis is undeclared, so whether the distribution amounts and P_prev share a basis '
          + 'cannot be verified.',
      };
    }
    return { conclusion: 'CONSISTENT' };
  }
  // Fix-2 N-04: confirming an inconsistency requires a declared price
  // basis (Book §6.5) — D/P_prev is meaningless if amounts and P_prev
  // may sit on different bases. Under an UNKNOWN basis every would-be
  // confirmation downgrades to SUSPECTED_ANOMALY, mirroring the session
  // R-08 rule; the mechanism code and conditional evidence are kept.
  const confirm = (code?: string): ConclusionOutcome =>
    config.priceBasis === 'UNKNOWN'
      ? {
        conclusion: 'SUSPECTED_ANOMALY',
        code,
        conditionalNote:
          'The observed multiplier deviates from the total-distribution expectation, but the '
          + 'price basis is undeclared, so whether the distribution amounts and P_prev share a '
          + 'basis cannot be verified and the deviation cannot be confirmed.',
      }
      : { conclusion: 'CONFIRMED_INCONSISTENCY', code };
  if (byKind('DOUBLE_COUNT').matches) {
    return confirm('CAPITAL_GAIN_DOUBLE_COUNT');
  }
  if (byKind('ORDINARY_ONLY').matches && capitalGainAmount.gt(0)) {
    return confirm('CAPITAL_GAIN_NOT_ADJUSTED');
  }
  return confirm();
}

interface IntervalCluster {
  groups: DistributionGroup[];
  prevRow?: PriceRow;
  exRow?: PriceRow;
}

/**
 * Fix-3 ruling 5 wording for interval coverage, per-row by fix-4
 * K-05: certain attribution "falls in the interval"; coverage
 * resting on an unreliable field "may fall in the interval
 * (attribution unknown)"; a mixed set states both, each tied to
 * its rows.
 */
function intervalCoverageText(dropped: readonly AffectingDroppedRow[], noun: string): string {
  const count = dropped.length;
  const certain = dropped.filter((row) => row.certain).length;
  const mixed = certain > 0 && certain < count;
  const certainCount = mixed ? certain : count;
  const coverage = droppedCoverageText(
    dropped,
    `${mixed ? `${certainCount} ` : ''}${certainCount === 1 ? 'falls' : 'fall'} in the interval`,
    `${mixed ? `${count - certain} ` : ''}may fall in the interval (attribution unknown)`,
  );
  const subject = `${count} dropped ${noun}${count === 1 ? '' : 's'}`;
  return `${subject}${mixed ? ` (${coverage})` : ` ${coverage} and`} ${count === 1 ? 'was' : 'were'} dropped`;
}

function droppedRowsByDate(rows: readonly AffectingDroppedRow[]): [string, AffectingDroppedRow[]][] {
  const byDate = new Map<string, AffectingDroppedRow[]>();
  for (const row of rows) {
    const date = row.entry.exDate!; // The caller supplies reliably dated action rows.
    const datedRows = byDate.get(date) ?? [];
    datedRows.push(row);
    byDate.set(date, datedRows);
  }
  return [...byDate.entries()].sort(([a], [b]) => compareText(a, b));
}

function droppedIdentities(rows: readonly AffectingDroppedRow[]): string {
  return rows.map(({ entry }) => droppedRowIdentity(entry)).join(', ');
}

function buildCheck(
  group: DistributionGroup,
  cluster: IntervalCluster,
  splitActions: readonly CorporateAction[],
  droppedAffecting: readonly AffectingDroppedRow[],
  droppedSplitsAffecting: readonly AffectingDroppedRow[],
  droppedPossibleSplits: readonly AffectingDroppedRow[],
  droppedPricesAffecting: readonly AffectingDroppedRow[],
  config: AuditConfig,
  pricesUnavailableCode?: string,
): DistributionCheck {
  const dropped = droppedAffecting.map(({ entry }) => entry);
  const droppedSplits = droppedSplitsAffecting.map(({ entry }) => entry);
  const droppedPrices = droppedPricesAffecting.map(({ entry }) => entry);
  const { symbol, exDate, actions } = group;
  // Fix-2 N-03: a synthetic group whose cash rows were all dropped has
  // no surviving action rows; its evidence cites the dropped rows
  // instead of an empty reference list.
  const droppedCashRefs = dropped.map((entry) => ({ file: entry.file, row: entry.row }));
  const actionRefs = actions.length > 0 ? actions.map(rowRef) : droppedCashRefs;
  const { prevRow, exRow } = cluster;
  const intervalExDates = cluster.groups.map((entry) => entry.exDate);
  const joint = cluster.groups.length > 1;

  // R-06 semantic merge: cash_dividend records transcribe the source
  // Dividends field. Under INCLUDES_CAPITAL_GAINS that field already
  // contains the capital gains, so the ordinary amount is derived by
  // subtracting them (a negative result means the records contradict the
  // declaration). Under ORDINARY_ONLY (and UNKNOWN, where interpretations
  // are presented without a verdict) the field total is the ordinary amount.
  const includesCapitalGains = config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS';

  const isReliableCash = (entry: DroppedRow): boolean =>
    entry.reliableActionType && entry.actionType !== undefined
    && CASH_ACTION_TYPES.has(entry.actionType);
  // Fix-6 J-02/J-03: evidence inherits the amount computation's
  // constraints at the ex-date it describes. A reliable date rules
  // out other dates even when the row's symbol or type is unknown.
  const classifyDroppedCash = (date: string) => {
    const isOtherDate = (entry: DroppedRow): boolean => entry.reliableDate && entry.exDate !== date;
    const certainCashDropped = droppedAffecting.filter(({ entry, certain }) =>
      certain && isReliableCash(entry) && entry.exDate === date);
    const otherDateProvenCash = droppedAffecting.filter(({ entry }) =>
      isReliableCash(entry) && isOtherDate(entry));
    const attributionUnknownCash = droppedAffecting.filter(({ entry, certain }) =>
      isReliableCash(entry) && !(certain && entry.exDate === date) && !isOtherDate(entry));
    const unknownTypeThisDate = droppedAffecting.filter(({ entry }) =>
      !entry.reliableActionType && entry.reliableDate && entry.exDate === date);
    const unknownTypeOtherDate = droppedAffecting.filter(({ entry }) =>
      !entry.reliableActionType && isOtherDate(entry));
    const unknownTypeUnattributed = droppedAffecting.filter(({ entry }) =>
      !entry.reliableActionType && !entry.reliableDate);
    return {
      certainCashDropped, otherDateProvenCash, attributionUnknownCash,
      unknownTypeThisDate, unknownTypeOtherDate, unknownTypeUnattributed,
    };
  };
  const currentDroppedCash = classifyDroppedCash(exDate);

  // Interval-level aggregates: ex-dates sharing one (prevRow, exRow)
  // observation interval are judged jointly (R-03), so the conclusion
  // inputs come from the whole cluster, not this ex-date alone.
  const clusterActions = cluster.groups.flatMap((entry) => entry.actions);
  // Missing amounts, zero amounts, and absent categories add no currency participant.
  const clusterAmountRows = clusterActions.filter(
    (action) => action.cashAmount !== undefined && participatesInCurrencyBasis(action),
  );
  const priceRows = [prevRow, exRow].filter((row) => row !== undefined);
  const universe = [...clusterAmountRows, ...priceRows];
  const universeUndeclared = universe.every((row) => row.currency === undefined);
  const { declared: currencies, comparable: priceComparisonProven } = currencyBasis(universe, universeUndeclared);
  const currencyConflict = currencies.size > 1;
  const conflictingRows = currencyConflict ? declaredCurrencyRows(universe) : undefined;
  const clusterEvents = cluster.groups.map((entry) => {
    const possibleDropped = droppedAffecting.filter(({ entry: row, certain }) =>
      (certain && row.exDate === entry.exDate) || !(row.reliableDate && row.exDate !== entry.exDate));
    const category = (actionType: string) => {
      const droppedUnknown = possibleDropped.some(({ entry: row }) =>
        !row.reliableActionType || row.actionType === actionType);
      const rows = entry.actions.filter((action) => action.actionType === actionType);
      const amountRows = rows.filter(
        (action): action is CorporateAction & { cashAmount: Decimal } => action.cashAmount !== undefined,
      );
      const missingAmountRows = rows.filter((action) => action.cashAmount === undefined);
      const basis = currencyBasis(amountRows, universeUndeclared);
      const amount = sumDecimals(amountRows.map((action) => action.cashAmount));
      return { droppedUnknown, amountRows, missingAmountRows, basis, amount };
    };
    const cashCoverage = category('cash_dividend');
    const capGainCoverage = category('capital_gain_distribution');
    const rocCoverage = category('return_of_capital');
    const unknownCoverage = category('unknown_cash_distribution');
    const complete = (coverage: ReturnType<typeof category>) =>
      !coverage.droppedUnknown && coverage.missingAmountRows.length === 0;
    const cashCapGainComplete = complete(cashCoverage) && complete(capGainCoverage);
    const cashCapGainDroppedUnknown = cashCoverage.droppedUnknown || capGainCoverage.droppedUnknown;
    const subtractionBasis = currencyBasis(
      [...cashCoverage.amountRows, ...capGainCoverage.amountRows], universeUndeclared,
    );
    const subtractionComparable = subtractionBasis.comparable;
    const ordinaryBasis = includesCapitalGains ? subtractionBasis : cashCoverage.basis;
    const missingOrdinaryRows = includesCapitalGains
      ? [...cashCoverage.missingAmountRows, ...capGainCoverage.missingAmountRows]
      : cashCoverage.missingAmountRows;
    const ordinaryComputable = ordinaryBasis.comparable && missingOrdinaryRows.length === 0;
    const ordinary = ordinaryComputable
      ? includesCapitalGains ? cashCoverage.amount.minus(capGainCoverage.amount) : cashCoverage.amount
      : new Decimal(0);
    return {
      exDate: entry.exDate,
      cashCoverage, capGainCoverage, rocCoverage, unknownCoverage,
      unknownRows: [...unknownCoverage.amountRows, ...unknownCoverage.missingAmountRows],
      cashComplete: complete(cashCoverage),
      capGainComplete: complete(capGainCoverage),
      cashCapGainComplete,
      unknownComplete: complete(unknownCoverage),
      cashDroppedUnknown: cashCoverage.droppedUnknown,
      capGainDroppedUnknown: capGainCoverage.droppedUnknown,
      cashCapGainDroppedUnknown,
      rocDroppedUnknown: rocCoverage.droppedUnknown,
      amountsDroppedUnknown: cashCapGainDroppedUnknown || rocCoverage.droppedUnknown || unknownCoverage.droppedUnknown,
      amountsComplete: cashCapGainComplete && complete(rocCoverage) && complete(unknownCoverage),
      subtractionComparable,
      ordinaryBasis,
      ordinaryComputable,
      missingOrdinaryRows,
      ordinary,
      capitalGain: capGainCoverage.amount,
      unknown: unknownCoverage.amount,
    };
  });
  const provenNegativeDates = includesCapitalGains
    ? clusterEvents.filter((event) => event.cashCapGainComplete && event.subtractionComparable && event.ordinary.lt(0))
      .map((event) => event.exDate)
    : [];
  const currentEvent = clusterEvents.find((event) => event.exDate === exDate)!;
  const hasUnknownDistribution = currentEvent.unknownRows.length > 0;
  const {
    cashCoverage, capGainCoverage, rocCoverage, unknownCoverage,
    ordinaryBasis, ordinaryComputable, missingOrdinaryRows,
  } = currentEvent;
  const presentCategory = ({ amountRows, amount, basis, missingAmountRows }: typeof cashCoverage) => {
    const subtotal = basis.comparable ? decimalToString(amount) : currencyBreakdown(amountRows);
    if (missingAmountRows.length === 0) return subtotal;
    return amountRows.length === 0 ? 'unknown' : `unknown (usable subtotal ${subtotal})`;
  };
  const categoryPresentations = {
    cashDividend: presentCategory(cashCoverage),
    capitalGain: presentCategory(capGainCoverage),
    returnOfCapital: presentCategory(rocCoverage),
    unknown: presentCategory(unknownCoverage),
  };
  const cashDividendAmount = cashCoverage.amount;
  const capitalGainAmount = capGainCoverage.amount;
  const returnOfCapitalAmount = rocCoverage.amount;
  const unknownAmount = unknownCoverage.amount;
  const ordinaryCurrencyConflict = ordinaryBasis.declared.size > 1;
  const ordinaryAmountRows = includesCapitalGains
    ? [...cashCoverage.amountRows, ...capGainCoverage.amountRows]
    : cashCoverage.amountRows;
  const undeclaredOrdinaryRows = rowIdentities(ordinaryBasis.undeclared);
  const ordinaryUncomputableReason = ordinaryComputable ? undefined
    : missingOrdinaryRows.length > 0 ? `not computable (missing amount for ${rowIdentities(missingOrdinaryRows)})`
      : ordinaryCurrencyConflict ? `not computable (conflicting currencies: ${declaredCurrencyRows(ordinaryAmountRows)})`
        : `not computable (currency not declared for ${undeclaredOrdinaryRows})`;
  const ordinaryAmount = currentEvent.ordinary;
  const currentGroupProvenNegative = provenNegativeDates.includes(exDate);
  const clusterHasUnknown = clusterEvents.some((event) => event.unknownRows.length > 0);
  const clusterReturnOfCapital = sumDecimals(clusterEvents.map((event) => event.rocCoverage.amount));
  const clusterCapitalGain = sumDecimals(clusterEvents.map((event) => event.capitalGain));
  const missingAmount = clusterActions.some((action) => action.cashAmount === undefined)
    || dropped.length > 0;

  const prevClose = prevRow?.close;
  let fPrev: Decimal | undefined;
  let fEx: Decimal | undefined;
  let mObserved: Decimal | undefined;
  if (prevRow?.adjClose !== undefined && prevClose !== undefined) {
    fPrev = ratioOrUndefined(prevRow.adjClose, prevClose);
  }
  if (exRow?.adjClose !== undefined) {
    fEx = ratioOrUndefined(exRow.adjClose, exRow.close);
  }
  if (fPrev !== undefined && fEx !== undefined) {
    mObserved = ratioOrUndefined(fPrev, fEx);
  }

  // R-02: splits whose ex-date falls in (prevDate, exRowDate] contribute
  // their factor 1/r to m_observed; strip it back out (m_dist = m_obs × Πr)
  // so the distribution comparison sees only the distribution factor. D is
  // per share on the P_prev basis (Book §6.3), matching the stripped value.
  const intervalSplits = prevRow !== undefined && exRow !== undefined
    ? splitActions.filter((action) =>
      action.symbol === symbol
      && isValidSplit(action)
      && action.exDate > prevRow.date
      && action.exDate <= exRow.date)
    : [];
  let splitFactorProduct: Decimal | undefined;
  let mDistribution = mObserved;
  if (intervalSplits.length > 0 && mObserved !== undefined) {
    splitFactorProduct = intervalSplits.reduce(
      (product, action) => product.mul(
        new Decimal(action.splitNum!.toString()).div(new Decimal(action.splitDen!.toString())),
      ),
      new Decimal(1),
    );
    mDistribution = mObserved.mul(splitFactorProduct);
  }
  const splitActionRefs = intervalSplits.map(rowRef);
  const droppedSplitRefs = droppedSplits.map((entry) => ({ file: entry.file, row: entry.row }));
  const droppedActionRefs = [...droppedCashRefs, ...droppedSplitRefs];
  const droppedPriceRefs = droppedPrices.map((entry) => ({ file: entry.file, row: entry.row }));

  // Fix-2 N-13: a split record dropped inside the interval leaves the
  // split factor unknown, so the observed multiplier cannot be stripped
  // and the distribution cannot be judged.
  const splitFactorUnknown = droppedSplits.length > 0 || droppedPossibleSplits.length > 0;
  if (splitFactorUnknown) mDistribution = undefined;

  // An incomplete group's amounts already make missingAmount true for
  // the whole interval, even when its usable records suggest a negative.
  const theoryBroken = missingAmount || !priceComparisonProven || provenNegativeDates.length > 0;
  const computable = mDistribution !== undefined && priceComparisonProven && !missingAmount && !splitFactorUnknown;
  const computableKinds = new Set<DistributionInterpretationKind>();
  if (provenNegativeDates.length === 0) {
    const cashRows = clusterEvents.flatMap((event) => event.cashCoverage.amountRows);
    const totalRows = [...cashRows, ...clusterEvents.flatMap((event) => event.capGainCoverage.amountRows)];
    const unknownCountedRows = [...totalRows, ...clusterEvents.flatMap((event) => event.unknownCoverage.amountRows)];
    const cashComplete = clusterEvents.every((event) => event.cashComplete);
    const cashCapGainComplete = clusterEvents.every((event) => event.cashCapGainComplete);
    if ((includesCapitalGains ? cashCapGainComplete : cashComplete)
      && currencyBasis(includesCapitalGains ? totalRows : cashRows, universeUndeclared).comparable) {
      computableKinds.add('ORDINARY_ONLY');
    }
    if (cashCapGainComplete && currencyBasis(totalRows, universeUndeclared).comparable) {
      computableKinds.add('TOTAL');
      computableKinds.add('DOUBLE_COUNT');
    }
    if (cashCapGainComplete && clusterEvents.every((event) => event.unknownComplete)
      && currencyBasis(unknownCountedRows, universeUndeclared).comparable) {
      computableKinds.add('UNKNOWN_COUNTED');
    }
  }
  const interpretations = buildInterpretations(clusterEvents, prevClose, mDistribution, computableKinds, !theoryBroken);
  const presentsJointEventAmount = (event: (typeof clusterEvents)[number]) =>
    !provenNegativeDates.includes(event.exDate) && event.cashCapGainComplete && event.subtractionComparable;
  const commonCurrencyBasisAssumed = universeUndeclared && (
    interpretations.some((item) => item.distributionAmount !== undefined || item.theoreticalMultiplier !== undefined)
    || provenNegativeDates.length > 0
    || [cashCoverage, capGainCoverage, rocCoverage, unknownCoverage].some(
      ({ basis, amountRows }) => basis.comparable && amountRows.length >= 2,
    )
    || (includesCapitalGains && ordinaryComputable
      && cashCoverage.amountRows.length > 0 && capGainCoverage.amountRows.length > 0)
    || (joint && prevClose !== undefined && !prevClose.isZero() && clusterEvents.some(presentsJointEventAmount))
  );
  const outcome = distributionConclusion(
    computable, clusterHasUnknown, clusterReturnOfCapital, clusterCapitalGain,
    interpretations, config, provenNegativeDates,
  );
  const { code, conditionalNote } = outcome;
  // Fix-2 N-15: dropped price rows inside the interval downgrade the
  // conclusion (CONSISTENT -> INDETERMINATE, CONFIRMED -> SUSPECTED).
  const conclusion = droppedPrices.length > 0
    ? downgradeForDroppedRows(outcome.conclusion)
    : outcome.conclusion;

  const priceRefs: RowRef[] = [];
  if (prevRow !== undefined) priceRefs.push(rowRef(prevRow));
  if (exRow !== undefined) priceRefs.push(rowRef(exRow));
  const evidenceRefs = priceRefs.length > 0 ? priceRefs : actionRefs;

  // Fix-6 J-01/J-05: report the same date-scoped subsets the amount
  // computation uses. Reliable dates exclude event-date candidacy
  // even when the symbol or type is unknown.
  const {
    certainCashDropped, attributionUnknownCash, otherDateProvenCash,
    unknownTypeThisDate, unknownTypeOtherDate, unknownTypeUnattributed,
  } = currentDroppedCash;
  const amountsUnknown = actions.length === 0;
  const hasCertainCash = certainCashDropped.length > 0;
  const unknownTypeCandidates = new Set([...unknownTypeThisDate, ...unknownTypeUnattributed]);
  const syntheticClauses: string[] = [];
  const droppedMissingClauses: string[] = [];
  if (hasCertainCash) {
    droppedMissingClauses.push(`the dropped cash amounts for ${exDate} are unknown`);
  }
  if (attributionUnknownCash.length > 0) {
    const single = attributionUnknownCash.length === 1;
    const record = single ? 'record' : 'records';
    const belongs = single ? 'it belongs' : 'they belong';
    syntheticClauses.push(hasCertainCash
      ? `${single ? 'An additional' : 'Additional'} dropped cash-type ${record} `
        + `with attribution unknown (${droppedIdentities(attributionUnknownCash)}) `
        + `may also involve ${exDate}; `
        + `whether ${belongs} to this symbol and date cannot be proven`
      : `${single ? 'a dropped cash-type record' : 'dropped cash-type records'} with unreliable attribution `
        + `${single ? 'exists' : 'exist'} (${droppedIdentities(attributionUnknownCash)}), `
        + `but whether ${belongs} to this symbol and date cannot be proven`);
    droppedMissingClauses.push(
      `whether the cash-type ${single ? 'row' : 'rows'} with attribution unknown `
      + `${single ? 'belongs' : 'belong'} to this symbol and date is unknown`,
    );
  }
  const article = hasCertainCash ? 'A' : 'a';
  const droppedSubject = hasCertainCash ? 'Dropped' : 'dropped';
  for (const [date, rows] of droppedRowsByDate(otherDateProvenCash)) {
    const certainRows = rows.filter(({ certain }) => certain);
    const uncertainRows = rows.filter(({ certain }) => !certain);
    if (certainRows.length > 0) {
      const single = certainRows.length === 1;
      syntheticClauses.push(
        `${single ? `${article} dropped cash record` : `${droppedSubject} cash records`} `
        + `dated ${date} (${droppedIdentities(certainRows)}) `
        + `${single ? 'is' : 'are'} proven to belong to another ex-date of the joint interval`
        + (hasCertainCash ? ` and ${single ? 'is not a record' : 'are not records'} for ${exDate}` : ''),
      );
      droppedMissingClauses.push(
        single
          ? `the dropped cash record dated ${date} belongs to another ex-date of the interval and its amount is unknown`
          : `the dropped cash records dated ${date} belong to another ex-date of the interval and their amounts are unknown`,
      );
    }
    if (uncertainRows.length > 0) {
      const single = uncertainRows.length === 1;
      syntheticClauses.push(
        `${single ? `${article} dropped cash-type record` : `${droppedSubject} cash-type records`} `
        + `reliably dated ${date} (${droppedIdentities(uncertainRows)}) `
        + `${single ? 'is not a record' : 'are not records'} for ${exDate}, `
        + `although whether ${single ? 'it belongs' : 'they belong'} to this symbol cannot be proven`,
      );
      droppedMissingClauses.push(
        single
          ? `whether the dropped cash-type record reliably dated ${date} belongs to this symbol is unknown, `
            + `and records reliably dated ${date} are not records for ${exDate}`
          : `the dropped cash-type records reliably dated ${date} are not records for ${exDate}, `
            + 'and whether they belong to this symbol is unknown',
      );
    }
  }
  if (unknownTypeCandidates.size > 0) {
    const identities = droppedIdentities(droppedAffecting.filter((row) => unknownTypeCandidates.has(row)));
    const single = unknownTypeCandidates.size === 1;
    syntheticClauses.push(
      `${hasCertainCash ? (single ? 'An additional' : 'Additional') : 'the'} `
      + `dropped ${single ? 'row' : 'rows'} with unknown type`
      + ` (${identities}) may ${hasCertainCash ? 'also ' : ''}involve a cash distribution`,
    );
    droppedMissingClauses.push(
      `whether the unknown-type ${single ? 'row' : 'rows'} (${identities}) `
      + `${single ? 'involves' : 'involve'} a cash distribution for ${exDate} is unknown`,
    );
  }
  for (const [date, rows] of droppedRowsByDate(unknownTypeOtherDate)) {
    const single = rows.length === 1;
    const typeAndDate = single ? 'has unknown type and is not a record' : 'have unknown type and are not records';
    syntheticClauses.push(
      `${single ? `${article} dropped row` : `${droppedSubject} rows`} `
      + `reliably dated ${date} (${droppedIdentities(rows)}) ${typeAndDate} for ${exDate}`,
    );
    droppedMissingClauses.push(
      `the dropped ${single ? 'row' : 'rows'} reliably dated ${date} ${typeAndDate} for ${exDate}`,
    );
  }
  // A synthetic group always has at least one this-date candidate:
  // certain dropped cash or a dropped row of unknown type at this date.
  const syntheticExplanation = hasCertainCash
    ? `Every cash distribution record for ${exDate} was dropped during parsing or validation; `
      + 'the references cite the dropped records, whose amounts are unknown.'
      + (syntheticClauses.length > 0 ? ` ${syntheticClauses.join('. ')}. All amounts are unknown.` : '')
    : `No usable cash distribution record is available for ${exDate}; `
      + `${syntheticClauses.join('; ')}, so whether a cash distribution record exists cannot be determined for ${exDate} `
      + 'and any amount is unknown.';
  const ordinaryExplanation = ordinaryComputable
    ? 'The ordinary amount is derived by subtracting the capital-gain total.'
    : missingOrdinaryRows.length > 0
      ? 'The ordinary amount cannot be derived by subtraction while an input total is unknown.'
      : ordinaryCurrencyConflict
        ? 'The cash and capital-gain amounts are stated in conflicting currencies, '
          + 'so the ordinary amount cannot be derived by subtraction.'
        : `Currency is not declared for ${undeclaredOrdinaryRows}. A common pricing basis cannot be proven, `
          + 'so the ordinary amount cannot be derived by subtraction.';
  const missingAmountExplanation = (coverage: typeof cashCoverage, total: string) => {
    const rows = coverage.missingAmountRows;
    if (rows.length === 0) return '';
    const subject = rows.length === 1
      ? `A usable ${rows[0]!.actionType} record (${rowIdentities(rows)}) is missing its cash amount`
      : `Usable ${rows[0]!.actionType} records (${rowIdentities(rows)}) are missing their cash amounts`;
    return ` ${subject}, so the ${total} is unknown.`;
  };
  const supportingEvidence: EvidenceItem[] = [{
    formulaId: 'DIST.ACTION_RECORD',
    observed: amountsUnknown
      ? 'amounts unknown (no usable cash distribution record)'
      : `cashDividend=${categoryPresentations.cashDividend}, `
        + `ordinary=${ordinaryUncomputableReason ?? decimalToString(ordinaryAmount)}, `
        + `capitalGain=${categoryPresentations.capitalGain}, `
        + `returnOfCapital=${categoryPresentations.returnOfCapital}, `
        + `unknown=${categoryPresentations.unknown}`
        + (currentEvent.amountsDroppedUnknown ? ' (usable records only; dropped rows may add unknown amounts)' : ''),
    rowRefs: actionRefs,
    explanation: amountsUnknown
      ? syntheticExplanation
      : `Cash distribution records declare distributions on ${exDate}; same-day records are merged.`
        + (includesCapitalGains
          ? ' The cash_dividend records transcribe a Dividends field that already includes capital gains. '
            + ordinaryExplanation
          : '')
        + missingAmountExplanation(cashCoverage, 'cash total')
        + missingAmountExplanation(capGainCoverage, 'capital-gain total')
        + missingAmountExplanation(rocCoverage, 'return-of-capital total')
        + missingAmountExplanation(unknownCoverage, 'unknown cash distribution total')
        + (currentEvent.amountsDroppedUnknown
          ? ' The amounts sum only the usable records; dropped rows may add unknown amounts.'
          : ''),
  }];
  // Each adjustment factor divides two prices from the same row. The
  // observed and split-stripped multipliers are ratios of dimensionless factors.
  if (mObserved !== undefined && fPrev !== undefined && fEx !== undefined) {
    supportingEvidence.push({
      formulaId: 'DIST.ADJ_FACTOR',
      observed: decimalToString(mObserved),
      rowRefs: evidenceRefs,
      explanation:
        `F_prev = AdjClose/Close = ${decimalToString(fPrev)} and F_ex = ${decimalToString(fEx)}, `
        + 'so m_observed = F_prev/F_ex.',
    });
  }
  if (splitFactorProduct !== undefined && mObserved !== undefined && mDistribution !== undefined) {
    supportingEvidence.push({
      formulaId: 'DIST.SPLIT_FACTOR_STRIPPED',
      observed: decimalToString(mDistribution),
      expected: decimalToString(mObserved),
      rowRefs: [...splitActionRefs, ...evidenceRefs],
      explanation:
        `Split(s) in the observation interval contribute a factor of 1/${decimalToString(splitFactorProduct)} `
        + `to m_observed; stripping it gives m_dist = m_observed × ${decimalToString(splitFactorProduct)} `
        + `= ${decimalToString(mDistribution)}`
        + (!theoryBroken ? ', which is compared with the distribution multipliers.' : '.'),
    });
  } else if (splitFactorProduct !== undefined && mObserved !== undefined && droppedPossibleSplits.length > 0) {
    supportingEvidence.push({
      formulaId: 'DIST.SPLIT_FACTOR_STRIPPED',
      observed: 'unknown',
      expected: decimalToString(mObserved),
      rowRefs: [...splitActionRefs, ...evidenceRefs, ...droppedSplitRefs,
        ...droppedPossibleSplits.map(({ entry }) => ({ file: entry.file, row: entry.row }))],
      explanation:
        `The known split factor product ${decimalToString(splitFactorProduct)} is not provably complete because `
        + `dropped ${droppedPossibleSplits.length === 1 ? 'row' : 'rows'} with unknown type `
        + `(${droppedIdentities(droppedPossibleSplits)}) may be further split records, so the stripped multiplier is unknown.`,
    });
  }
  if (joint && prevClose !== undefined && !prevClose.isZero()) {
    const perEvent = clusterEvents.map((event) => {
      if (!presentsJointEventAmount(event)) {
        return `${event.exDate}: D=unknown, multiplier=unknown`;
      }
      const total = kindAmount('TOTAL', event);
      const multiplier = priceComparisonProven ? decimalToString(new Decimal(1).minus(total.div(prevClose))) : 'unknown';
      return `${event.exDate}: D=${decimalToString(total)}, multiplier=${multiplier}`;
    });
    const unknownEventAmounts = clusterEvents.some((event) => !event.cashCapGainComplete);
    // theoryBroken covers missing amounts (including categories outside D),
    // an unproven currency basis, and negated theories.
    const jointComparable = !theoryBroken && mDistribution !== undefined;
    const jointLimitations = [
      unknownEventAmounts
        ? 'The joint comparison cannot be completed because the marked ex-date amounts are unknown.'
        : 'The joint comparison cannot be completed.',
    ];
    if (!unknownEventAmounts && missingAmount) {
      jointLimitations.push(clusterEvents.some((event) => !event.amountsComplete)
        ? 'Other distribution amounts are unknown.'
        : 'Dropped distribution records leave the interval incomplete.');
    }
    if (conflictingRows !== undefined) {
      jointLimitations.push('Conflicting currencies prevent comparing amounts with prices.');
      jointLimitations.push(`The conflicting rows are ${conflictingRows}.`);
    } else if (!priceComparisonProven) {
      jointLimitations.push('Undeclared currencies prevent proving a common pricing basis for amounts and prices.');
    }
    if (provenNegativeDates.length > 0) {
      const dateLabel = provenNegativeDates.length === 1 ? 'ex-date' : 'ex-dates';
      jointLimitations.push(
        `The INCLUDES_CAPITAL_GAINS theory is negated for ${dateLabel} ${provenNegativeDates.join(', ')} `
        + 'because the records contradict the declared semantics.',
      );
    }
    if (mDistribution === undefined) {
      jointLimitations.push('The observed distribution multiplier is unavailable.');
    }
    supportingEvidence.push({
      formulaId: 'DIST.INTERVAL_JOINT',
      observed: perEvent.join('; '),
      rowRefs: [...clusterActions.map(rowRef), ...priceRefs, ...droppedCashRefs],
      explanation:
        `Ex-dates ${intervalExDates.join(', ')} share one observation interval, so their `
        + (jointComparable
          ? 'multipliers are multiplied together and compared once with the single observed '
            + 'multiplier; the interval is never counted twice.'
          : 'multipliers would be combined into a single product for one comparison. '
            + jointLimitations.join(' '))
        + (clusterEvents.some((event) => event.cashCapGainDroppedUnknown)
          ? ' The references include dropped records that may add amounts.'
          : ''),
    });
  }
  // Match and mismatch evidence require a theoretical multiplier, which
  // already requires a proven amount-to-price basis.
  for (const interpretation of interpretations) {
    if (!interpretation.matches || interpretation.theoreticalMultiplier === undefined
      || interpretation.distributionAmount === undefined) continue;
    supportingEvidence.push({
      formulaId: 'DIST.MULTIPLIER_MATCH',
      observed: decimalToString(mDistribution!),
      expected: decimalToString(interpretation.theoreticalMultiplier),
      rowRefs: evidenceRefs,
      explanation:
        `The observed multiplier matches the ${INTERPRETATION_LABELS[interpretation.kind]} `
        + (joint
          ? `interpretation (product of per-event 1 - D_i/P_prev multipliers; combined D = ${decimalToString(interpretation.distributionAmount)}).`
          : `interpretation (1 - D/P_prev with D = ${decimalToString(interpretation.distributionAmount)}).`),
    });
  }
  if (rocCoverage.amountRows.some((action) => action.cashAmount.gt(0))) {
    supportingEvidence.push({
      formulaId: 'DIST.RETURN_OF_CAPITAL',
      observed: categoryPresentations.returnOfCapital,
      rowRefs: actionRefs,
      explanation:
        'The return of capital is reported separately and is not counted as an '
        + 'ordinary dividend in any multiplier interpretation.'
        + (currentEvent.rocDroppedUnknown
          ? ' The amount sums only the usable records; dropped rows may add unknown amounts.'
          : ''),
    });
  }

  const counterEvidence: EvidenceItem[] = [];
  // A contradiction depends on complete, comparable subtraction participants
  // for this event, even when those amounts cannot be compared with prices.
  if (currentGroupProvenNegative) {
    counterEvidence.push({
      formulaId: 'DIST.FIELD_SEMANTICS_CONTRADICTION',
      observed:
        `cashDividend=${decimalToString(cashDividendAmount)}, `
        + `capitalGain=${decimalToString(capitalGainAmount)}, `
        + `derivedOrdinary=${decimalToString(ordinaryAmount)}`,
      rowRefs: actionRefs,
      explanation:
        'The Dividends field is declared to include capital gains, yet the cash_dividend total '
        + `is smaller than the capital-gain total for ex-date ${exDate}. Subtracting would make `
        + 'the ordinary amount negative, so the records contradict the declared semantics.',
    });
  }
  if (dropped.length > 0) {
    counterEvidence.push({
      formulaId: 'DIST.DROPPED_ACTION',
      observed: dropped.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
      rowRefs: droppedCashRefs,
      explanation:
        `${intervalCoverageText(droppedAffecting, 'action row')} during parsing or validation, `
        + 'so the total distribution amount '
        + 'across the observation interval is unknown and the interval comparison cannot be completed.',
    });
  }
  if (droppedSplits.length > 0) {
    counterEvidence.push({
      formulaId: 'DIST.DROPPED_SPLIT_ACTION',
      observed: droppedSplits.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
      rowRefs: droppedSplitRefs,
      explanation:
        `${intervalCoverageText(droppedSplitsAffecting, 'split record')} during parsing or validation, `
        + 'so the split factor in the observed '
        + 'multiplier is unknown and cannot be stripped.',
    });
  }
  if (droppedPrices.length > 0) {
    counterEvidence.push({
      formulaId: 'DIST.DROPPED_PRICE_ROW',
      observed: droppedPrices.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
      rowRefs: droppedPriceRefs,
      explanation:
        `${intervalCoverageText(droppedPricesAffecting, 'price row')} during parsing or validation, `
        + 'so the interval endpoints and '
        + 'factors rest on incomplete input.',
    });
  }
  for (const interpretation of interpretations) {
    if (interpretation.matches || interpretation.theoreticalMultiplier === undefined) continue;
    if (mDistribution === undefined) continue;
    counterEvidence.push({
      formulaId: 'DIST.MULTIPLIER_MISMATCH',
      observed: decimalToString(mDistribution),
      expected: decimalToString(interpretation.theoreticalMultiplier),
      rowRefs: evidenceRefs,
      explanation:
        `The observed multiplier does not match the ${INTERPRETATION_LABELS[interpretation.kind]} `
        + `interpretation (residual ${decimalToString(interpretation.residual ?? new Decimal(0))}).`,
    });
  }
  if (code === 'CAPITAL_GAIN_DOUBLE_COUNT') {
    counterEvidence.push({
      formulaId: 'DIST.DOUBLE_COUNT',
      observed: decimalToString(mDistribution!),
      expected: decimalToString(
        interpretations.find((item) => item.kind === 'TOTAL')!.theoreticalMultiplier!,
      ),
      rowRefs: evidenceRefs,
      explanation: config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS'
        ? 'The observed multiplier matches the double-count interpretation: the '
          + 'Dividends field already includes the capital-gain distribution, and '
          + 'the separately listed capital gain appears to have been added again, '
          + 'counting it twice.'
        : 'The observed multiplier matches the double-count interpretation: the '
          + 'capital-gain distribution appears to be counted twice in the '
          + 'adjustment.',
    });
  }
  if (code === 'CAPITAL_GAIN_NOT_ADJUSTED') {
    counterEvidence.push({
      formulaId: 'DIST.CAPITAL_GAIN_NOT_ADJUSTED',
      observed: decimalToString(mDistribution!),
      expected: decimalToString(
        interpretations.find((item) => item.kind === 'TOTAL')!.theoreticalMultiplier!,
      ),
      rowRefs: evidenceRefs,
      explanation: config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS'
        ? 'The observed multiplier matches the ordinary-only interpretation even '
          + 'though the Dividends field includes capital gains: the capital-gain '
          + 'distribution is not reflected in the adjustment factor.'
        : 'The observed multiplier matches the ordinary-only interpretation: the '
          + 'adjustment reflects the ordinary dividend only, so the capital-gain '
          + 'distribution is not reflected in the adjustment factor.',
    });
  }
  if (counterEvidence.length === 0) {
    counterEvidence.push({
      formulaId: 'DIST.COUNTER_EVIDENCE_SCAN',
      observed: 'none',
      rowRefs: actionRefs,
      explanation: 'The available multiplier comparisons yielded no counter-evidence.',
    });
  }

  const missingEvidence: string[] = [];
  if (prevRow === undefined) {
    missingEvidence.push('No price row before the ex-date provides the previous close P_prev.');
  }
  if (exRow === undefined) {
    missingEvidence.push('No price row on or after the ex-date provides the ex-date adjustment factor.');
  }
  if (pricesUnavailableCode !== undefined) {
    missingEvidence.push(
      `The prices file is unavailable (${pricesUnavailableCode}); `
      + 'no usable price rows could be read for the observation interval.',
    );
  }
  if (prevRow !== undefined && prevRow.adjClose === undefined) {
    missingEvidence.push('The previous row has no Adj Close value.');
  }
  if (exRow !== undefined && exRow.adjClose === undefined) {
    missingEvidence.push('The ex-date row has no Adj Close value.');
  }
  if (clusterActions.some((action) => action.cashAmount === undefined)) {
    missingEvidence.push('A cash distribution record is missing its cash amount.');
  }
  if (dropped.length > 0) {
    missingEvidence.push(
      `${intervalCoverageText(droppedAffecting, 'action row')} before the audit `
      + `(${dropped.map((entry) => entry.code).join(', ')}); `
      + `${droppedMissingClauses.join('; ')}.`,
    );
  }
  if (droppedSplits.length > 0) {
    missingEvidence.push(
      `${intervalCoverageText(droppedSplitsAffecting, 'split record')} before the audit `
      + `(${droppedSplits.map((entry) => entry.code).join(', ')}); `
      + 'the split factor is unknown.',
    );
  }
  if (droppedPossibleSplits.length > 0) {
    missingEvidence.push(
      `The split factor is unknown: dropped ${droppedPossibleSplits.length === 1 ? 'row' : 'rows'} with unknown type `
      + `(${droppedIdentities(droppedPossibleSplits)}) may be split records in the interval.`,
    );
  }
  if (droppedPrices.length > 0) {
    missingEvidence.push(
      `${intervalCoverageText(droppedPricesAffecting, 'price row')} before the audit `
      + `(${droppedPrices.map((entry) => entry.code).join(', ')}); `
      + 'the interval input is incomplete.',
    );
  }
  if (conflictingRows !== undefined) {
    missingEvidence.push(
      `Conflicting currencies prevent comparing amounts with prices: ${conflictingRows}.`,
    );
  }
  if (!priceComparisonProven) {
    const undeclaredAmounts = clusterAmountRows.filter((row) => row.currency === undefined);
    const undeclaredPrices = priceRows.filter((row) => row.currency === undefined);
    const undeclaredRows = [
      ...(undeclaredAmounts.length > 0
        ? [`amount ${undeclaredAmounts.length === 1 ? 'row' : 'rows'} ${rowIdentities(undeclaredAmounts)}`] : []),
      // The byte-identical R9 control pins the existing label for two undeclared prices.
      ...(undeclaredPrices.length > 0
        ? [`price ${undeclaredPrices.length === 1 ? 'row' : 'row(s)'} ${rowIdentities(undeclaredPrices)}`] : []),
    ];
    if (undeclaredRows.length > 0) {
      missingEvidence.push(
        `Currency is not declared for ${undeclaredRows.join(' and ')}, `
        + 'so a common pricing basis for the amounts and prices cannot be proven.',
      );
    }
  }
  if (config.adjCloseSemantics === 'UNKNOWN') {
    missingEvidence.push('The Adj Close semantics are undeclared.');
  }
  if (config.dividendsFieldSemantics === 'UNKNOWN') {
    missingEvidence.push('The Dividends field semantics are undeclared.');
  }
  if (config.priceBasis === 'UNKNOWN') {
    missingEvidence.push(
      'The price basis is undeclared, so whether the distribution amounts and P_prev share a '
      + 'basis cannot be verified.',
    );
  }
  if (currentGroupProvenNegative) {
    missingEvidence.push(
      'Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total '
      + 'at least the capital-gain total), or a corrected field-semantics declaration.',
    );
  }
  if (includesCapitalGains && !currentEvent.cashCapGainComplete) {
    const { cashComplete, capGainComplete, cashDroppedUnknown, capGainDroppedUnknown } = currentEvent;
    const bothUnknown = !cashComplete && !capGainComplete;
    const unknownTotals = bothUnknown ? 'the cash and capital-gain totals'
      : !cashComplete ? 'the cash total' : 'the capital-gain total';
    const droppedTotals = cashDroppedUnknown && capGainDroppedUnknown ? 'the cash and capital-gain totals'
      : cashDroppedUnknown ? 'the cash total' : 'the capital-gain total';
    const mixedCauses = bothUnknown && cashDroppedUnknown !== capGainDroppedUnknown;
    const cause = mixedCauses
      ? `. Dropped rows may add to ${droppedTotals}. The ${cashDroppedUnknown ? 'capital-gain' : 'cash'} total `
        + 'is unknown because a usable record is missing its cash amount.'
      : currentEvent.cashCapGainDroppedUnknown
        ? ` because dropped rows may add to ${droppedTotals}.`
        : ' because a usable record is missing its cash amount.';
    missingEvidence.push(
      `Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date ${exDate} `
      + `since ${unknownTotals} ${bothUnknown ? 'are' : 'is'} unknown${cause}`,
    );
  }
  if (hasUnknownDistribution) {
    missingEvidence.push('The type of the unknown cash distribution is undeclared.');
  }
  for (const event of clusterEvents) {
    if (event.exDate === exDate || event.unknownRows.length === 0) continue;
    missingEvidence.push(
      `An unknown cash distribution on ex-date ${event.exDate} (${rowIdentities(event.unknownRows)}) `
      + 'shares this observation interval; its type is undeclared, so the joint conclusion for this finding cannot be completed.',
    );
  }
  if (missingEvidence.length === 0) {
    missingEvidence.push(distributionCompletenessText(commonCurrencyBasisAssumed));
  }

  return {
    symbol,
    exDate,
    actionRefs,
    prevRowRef: prevRow !== undefined ? rowRef(prevRow) : undefined,
    exRowRef: exRow !== undefined ? rowRef(exRow) : undefined,
    prevClose,
    fPrev,
    fEx,
    mObserved,
    mDistribution,
    splitFactorProduct,
    splitActionRefs,
    intervalExDates,
    droppedActionRefs,
    droppedPriceRefs,
    amountsUnknown,
    cashCapGainDroppedUnknown: currentEvent.cashCapGainDroppedUnknown,
    rocDroppedUnknown: currentEvent.rocDroppedUnknown,
    amountsDroppedUnknown: currentEvent.amountsDroppedUnknown,
    ordinaryComputable,
    ordinaryUncomputableReason,
    currencyBasisProven: priceComparisonProven,
    commonCurrencyBasisAssumed,
    categoryPresentations,
    cashDividendAmount,
    ordinaryAmount,
    capitalGainAmount,
    returnOfCapitalAmount,
    unknownAmount,
    hasUnknownDistribution,
    interpretations,
    conclusion,
    code,
    conditionalNote,
    supportingEvidence,
    counterEvidence,
    alternatives: [
      'The provider Adj Close semantics may differ from the declared semantics.',
      'A distribution may be misclassified in the source records.',
      'Close and Adj Close may come from different data vintages.',
      'The ex-date may be misaligned with the price rows.',
    ],
    missingEvidence,
  };
}

const SPLIT_ACTION_TYPES = new Set(['stock_split', 'reverse_split']);

export function checkDistributionEvents(
  prices: readonly PriceRow[],
  actions: readonly CorporateAction[],
  config: AuditConfig,
  droppedActions: readonly DroppedRow[] = [],
  droppedPrices: readonly DroppedRow[] = [],
  unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
): DistributionCheck[] {
  const pricesBySymbol = new Map<string, PriceRow[]>();
  for (const row of prices) {
    const rows = pricesBySymbol.get(row.symbol) ?? [];
    rows.push(row);
    pricesBySymbol.set(row.symbol, rows);
  }
  for (const rows of pricesBySymbol.values()) {
    rows.sort((a, b) => compareText(a.date, b.date) || a.sourceRow - b.sourceRow);
  }

  const groups = groupCashActions(actions);

  // R-05 + fix-2 (N-01/N-13/N-14), scoped by the fix-3 per-field
  // reliability contract: dropped action rows must reach every
  // distribution check they could bear on. Reliably split-typed rows
  // bear on the interval containing their ex-date (N-13); every other
  // dropped action row (cash-typed, unrecognized type, or unreliable
  // type — possibly cash, N-14) is cash-possible. A cash-possible row
  // with reliable symbol+exDate is attributed to that ex-date and
  // creates a synthetic group when no surviving cash row shares it.
  // Scoping uses reliable fields only (fix-3 ruling 5): a reliable
  // date bounds propagation to intervals covering that date even when
  // the symbol is unreliable (M-05), a reliable symbol bounds it to
  // that symbol's checks when the date is unreliable, and a row with
  // neither reliable reaches every check.
  const isReliableSplit = (entry: DroppedRow): boolean =>
    entry.reliableActionType && entry.actionType !== undefined
    && SPLIT_ACTION_TYPES.has(entry.actionType);
  const cashDropped = droppedActions.filter((entry) => !isReliableSplit(entry));
  const splitDropped = droppedActions.filter(isReliableSplit);
  const possibleSplitsDropped = droppedActions.filter((entry) => entry.role === 'actions' && !entry.reliableActionType);
  const droppedByKey = new Map<string, DroppedRow[]>();
  const unattributable: DroppedRow[] = [];
  for (const entry of cashDropped) {
    if (entry.reliableSymbol && entry.symbol !== undefined
      && entry.reliableDate && entry.exDate !== undefined) {
      const key = `${entry.symbol}\u0000${entry.exDate}`;
      const list = droppedByKey.get(key) ?? [];
      list.push(entry);
      droppedByKey.set(key, list);
      if (!groups.some((group) => group.symbol === entry.symbol && group.exDate === entry.exDate)) {
        groups.push({ symbol: entry.symbol, exDate: entry.exDate, actions: [] });
      }
    } else {
      unattributable.push(entry);
    }
  }
  groups.sort((a, b) => compareText(a.symbol, b.symbol) || compareText(a.exDate, b.exDate));

  /** Whether ex-date `date` maps into the cluster's (prevRow, exRow] interval. */
  const cashDateInInterval = (cluster: IntervalCluster, date: string): boolean =>
    (cluster.prevRow === undefined || date > cluster.prevRow.date)
    && (cluster.exRow === undefined || date <= cluster.exRow.date);

  // Fix-2 N-01: members of one observation interval share one observed
  // multiplier, so they share the dropped-row facts of the whole
  // interval: the cluster's cash-dropped set is the union over its
  // ex-dates (certain attribution) plus unattributable rows scoped by
  // whichever fields are reliable, passed to every member check.
  const clusterCashDropped = (cluster: IntervalCluster): AffectingDroppedRow[] => {
    const symbol = cluster.groups[0]!.symbol;
    const union: AffectingDroppedRow[] = [];
    const seen = new Set<string>();
    const add = (entry: DroppedRow, certain: boolean) => {
      const key = `${entry.file}\u0000${entry.row}`;
      if (seen.has(key)) return;
      seen.add(key);
      union.push({ entry, certain });
    };
    for (const group of cluster.groups) {
      for (const entry of droppedByKey.get(`${group.symbol}\u0000${group.exDate}`) ?? []) {
        add(entry, true);
      }
    }
    for (const entry of unattributable) {
      if (droppedSymbolExcluded(entry, symbol)) continue;
      if (entry.reliableDate && entry.exDate !== undefined
        && !cashDateInInterval(cluster, entry.exDate)) continue;
      add(entry, false);
    }
    return union;
  };
  // Fix-2 N-13: a dropped split record whose ex-date falls in
  // (prevDate, exRowDate] leaves the interval's split factor unknown.
  const clusterSplitDropped = (cluster: IntervalCluster, candidates: readonly DroppedRow[]): AffectingDroppedRow[] => {
    const symbol = cluster.groups[0]!.symbol;
    const affecting: AffectingDroppedRow[] = [];
    for (const entry of candidates) {
      if (droppedSymbolExcluded(entry, symbol)) continue;
      const inScope = entry.reliableDate && entry.exDate !== undefined
        ? cashDateInInterval(cluster, entry.exDate)
        : undefined;
      if (inScope === false) continue;
      affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
    }
    return affecting;
  };
  // Fix-2 N-15: a dropped price row dated within [prevDate, exRowDate]
  // could have been an interval endpoint (or displaced one), so the
  // interval input is incomplete.
  const clusterPriceDropped = (cluster: IntervalCluster): AffectingDroppedRow[] => {
    const symbol = cluster.groups[0]!.symbol;
    const affecting: AffectingDroppedRow[] = [];
    for (const entry of droppedPrices) {
      if (droppedSymbolExcluded(entry, symbol)) continue;
      const inScope = entry.reliableDate && entry.date !== undefined
        ? (cluster.prevRow === undefined || entry.date >= cluster.prevRow.date)
          && (cluster.exRow === undefined || entry.date <= cluster.exRow.date)
        : undefined;
      if (inScope === false) continue;
      affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
    }
    return affecting;
  };

  // R-03: cluster ex-dates by observation interval (prevRow, exRow). The
  // interval identity is the pair of price rows the ex-date maps to.
  const clusters = new Map<string, IntervalCluster>();
  const clusterOf = new Map<DistributionGroup, IntervalCluster>();
  for (const group of groups) {
    const rows = pricesBySymbol.get(group.symbol) ?? [];
    const prevRow = [...rows].reverse().find((row) => row.date < group.exDate);
    const exRow = rows.find((row) => row.date >= group.exDate);
    const rowKey = (row: PriceRow | undefined) =>
      row === undefined ? 'none' : `${row.sourceFile}\u0000${row.sourceRow}`;
    const key = `${group.symbol}\u0000${rowKey(prevRow)}\u0000${rowKey(exRow)}`;
    const cluster = clusters.get(key) ?? { groups: [], prevRow, exRow };
    cluster.groups.push(group);
    clusters.set(key, cluster);
    clusterOf.set(group, cluster);
  }

  const checks = groups.map((group) => {
    const cluster = clusterOf.get(group)!;
    return buildCheck(
      group, cluster, actions,
      clusterCashDropped(cluster), clusterSplitDropped(cluster, splitDropped),
      clusterSplitDropped(cluster, possibleSplitsDropped), clusterPriceDropped(cluster),
      config, unavailableFiles.prices,
    );
  });

  // Multi-interval accumulation per symbol, in ex-date order. Each
  // observation interval multiplies the chain exactly once (R-03), and a
  // broken chain stays broken: once a link is uncomputable the cumulative
  // value remains undefined instead of restarting from 1 (R-16).
  const checksByGroup = new Map<DistributionGroup, DistributionCheck>();
  groups.forEach((group, index) => checksByGroup.set(group, checks[index]!));
  const orderedClusters = [...clusters.values()].sort((a, b) =>
    compareText(a.groups[0]!.symbol, b.groups[0]!.symbol)
    || compareText(a.groups[0]!.exDate, b.groups[0]!.exDate));
  const cumulativeBySymbol = new Map<string, {
    started: boolean;
    observed?: Decimal;
    theoretical: Map<DistributionInterpretationKind, Decimal | undefined>;
  }>();
  for (const cluster of orderedClusters) {
    const symbol = cluster.groups[0]!.symbol;
    const state = cumulativeBySymbol.get(symbol) ?? {
      started: false,
      observed: undefined,
      theoretical: new Map(),
    };
    const representative = checksByGroup.get(cluster.groups[0]!)!;
    // Fix-3 M-09: an interval whose endpoints may have been displaced
    // by dropped price rows breaks the cumulative chains (theoretical
    // and observed), exactly like an uncomputable link (R-16): the
    // interval's own multipliers still judge its conclusion (with the
    // dropped-row downgrade), but no cumulative value may silently
    // carry through contested endpoints.
    const chainBroken = representative.droppedPriceRefs.length > 0;
    const observedBase = state.started ? state.observed : new Decimal(1);
    state.observed = !chainBroken && observedBase !== undefined && representative.mDistribution !== undefined
      ? observedBase.mul(representative.mDistribution)
      : undefined;
    for (const interpretation of representative.interpretations) {
      const previous = state.started ? state.theoretical.get(interpretation.kind) : new Decimal(1);
      const cumulative = !chainBroken && previous !== undefined && interpretation.theoreticalMultiplier !== undefined
        ? previous.mul(interpretation.theoreticalMultiplier)
        : undefined;
      state.theoretical.set(interpretation.kind, cumulative);
    }
    state.started = true;
    cumulativeBySymbol.set(symbol, state);
    for (const group of cluster.groups) {
      const check = checksByGroup.get(group)!;
      check.cumulativeObservedMultiplier = state.observed;
      for (const interpretation of check.interpretations) {
        interpretation.cumulativeTheoreticalMultiplier = state.theoretical.get(interpretation.kind);
      }
    }
  }
  return checks;
}
