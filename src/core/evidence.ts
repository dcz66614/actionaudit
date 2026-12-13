import { decimalToString } from './decimal';
import { distributionCompletenessText, type DistributionCheck } from './distribution-audit';
import type { SessionCheck } from './session-audit';
import { droppedPriceGapText, splitWindowCompletenessText, type SplitEventCheck, type SplitHypothesis } from './split-audit';
import type {
  AuditFinding,
  AuditInput,
  AuditStatus,
  EvidenceItem,
  FindingCategory,
  RowRef,
  Severity,
  ValidationIssue,
} from './types';

// Book §5 FR-10 / §7.2: every finding states supporting evidence,
// counter-evidence, alternative explanations, and missing evidence, each
// evidence item anchored to real source rows. This module only converts the
// frozen T005–T008 check results into findings; it never upgrades a status
// (Book §6.5) and never invents a row reference or a hash. Finding ids are
// assigned by audit.ts after the deterministic sort.

export type FindingDraft = Omit<AuditFinding, 'id'>;

/** Finding code for a split-like jump with no corporate action record. */
export const SPLIT_LIKE_JUMP_NO_RECORD = 'SPLIT_LIKE_JUMP_NO_RECORD';
/** Finding code for a recorded split whose observed factor contradicts the record. */
export const SPLIT_FACTOR_MISMATCH = 'SPLIT_FACTOR_MISMATCH';

/**
 * Severity follows the four-state conclusion (Book §6.5): a confirmed
 * inconsistency is HIGH, a suspected anomaly MEDIUM, an indeterminate result
 * LOW, and a consistent result INFO. Validation WARNINGs are the one
 * exception: they stay LOW because a warning alone does not assert an
 * anomaly in the audited values.
 */
export function severityForStatus(status: AuditStatus, category?: FindingCategory): Severity {
  if (category === 'VALIDATION' && status === 'SUSPECTED_ANOMALY') return 'LOW';
  switch (status) {
    case 'CONFIRMED_INCONSISTENCY':
      return 'HIGH';
    case 'SUSPECTED_ANOMALY':
      return 'MEDIUM';
    case 'INDETERMINATE':
      return 'LOW';
    case 'CONSISTENT':
      return 'INFO';
  }
}

function copyEvidence(items: readonly EvidenceItem[]): EvidenceItem[] {
  return items.map((item) => ({ ...item, rowRefs: item.rowRefs.map((ref) => ({ ...ref })) }));
}

/**
 * Guarantees the frozen report shape without fabricating evidence: items
 * missing row references inherit the finding's own anchor refs (taken from
 * the underlying check), and an empty array gains an explicit scan entry.
 */
function ensureEvidence(
  items: readonly EvidenceItem[],
  fallbackRefs: readonly RowRef[],
  scanFormulaId: string,
  scanExplanation: string,
): EvidenceItem[] {
  const copied = copyEvidence(items).map((item) =>
    item.rowRefs.length > 0 ? item : { ...item, rowRefs: fallbackRefs.map((ref) => ({ ...ref })) },
  );
  if (copied.length === 0) {
    copied.push({
      formulaId: scanFormulaId,
      observed: 'none',
      rowRefs: fallbackRefs.map((ref) => ({ ...ref })),
      explanation: scanExplanation,
    });
  }
  return copied;
}

function ensureStrings(items: readonly string[], fallback: string): string[] {
  return items.length > 0 ? [...items] : [fallback];
}

function refKey(ref: RowRef): string {
  return `${ref.file}\u0000${ref.row}`;
}

const UNPROVEN_SPLIT_CURRENCY_TEXT =
  'the window price currency basis is unproven, so the window price ratios cannot be judged.';

function splitRecordHypothesisText(hypothesis: SplitHypothesis): string {
  const { candidate, eventDate, firstObservedDate, gapDroppedPrices } = hypothesis;
  const ratioLabel = hypothesis.measurementGapDroppedPrices?.length ? 'surviving-row ratio' : 'single-day ratio';
  let observed = '';
  if (firstObservedDate !== eventDate) {
    observed = gapDroppedPrices?.length
      ? `, first observed in the surviving price rows on trading day ${firstObservedDate}; `
        + droppedPriceGapText(gapDroppedPrices)
      : `, first observed on trading day ${firstObservedDate}`;
  }
  return (
    `${hypothesis.symbol} declares a ${candidate.num}:${candidate.den} split ex-date `
    + `${eventDate}${observed}; `
    + (hypothesis.priceCurrencyBasisProven
      ? `the window-median close ratio is ${decimalToString(hypothesis.priceRatio)} `
        + `(${ratioLabel} ${decimalToString(hypothesis.singleDayRatio)})`
        + ` (window ${hypothesis.windowStartDate} to ${hypothesis.windowEndDate})`
        + (hypothesis.priceRatio.isZero()
          ? ', but the pre-split median close is 0 and is not a usable price observation, '
            + 'so the window-median ratio cannot be judged as a split factor.'
          : '.')
      : UNPROVEN_SPLIT_CURRENCY_TEXT)
  );
}

function splitCheckHypothesisText(check: SplitEventCheck): string {
  const { factor } = check;
  const declaration = `${check.symbol} declares a ${factor.num}:${factor.den} split ex-date ${check.exDate}; `;
  if (!check.priceCurrencyBasisProven) return declaration + UNPROVEN_SPLIT_CURRENCY_TEXT;

  const observed = check.price.observedRatio !== undefined
    ? decimalToString(check.price.observedRatio)
    : 'unavailable';
  const expected = check.preMedianClose?.isZero()
    ? ', and no expected post-split median close can be judged because the pre-split median close is 0 and is not a usable price observation'
    : check.expectedPostClose !== undefined
      ? `, expected post-split median close ${decimalToString(check.expectedPostClose)}`
      : '';
  const window = check.windowStartDate !== undefined && check.windowEndDate !== undefined
    ? ` (window ${check.windowStartDate} to ${check.windowEndDate})`
    : '';
  return declaration + `the window-median close ratio is ${observed}${expected}${window}.`;
}

function splitNoRecordHypothesisText(hypothesis: SplitHypothesis): string {
  const { candidate, eventDate, firstObservedDate, gapDroppedPrices, legs, priceRatio } = hypothesis;
  const volume = hypothesis.volumeRatio !== undefined
    ? `, window-median volume ratio ${decimalToString(hypothesis.volumeRatio)}`
    : '';
  // Fix-4 K-02 record-existence tiers (fix-5 L-05 adds
  // 'not-provided'): the absent tier and the off-date-only
  // unknown variant both rule out an event-date split record.
  const recordNote = hypothesis.recordExistence === 'dropped'
    ? 'with a split action record that was provided but dropped before the audit and cannot be used.'
    : hypothesis.recordExistence === 'unknown'
      ? hypothesis.unknownOffDateOnly
        ? 'with no split action record for the event date. The dropped rows with unresolved symbol attribution '
          + `are reliably dated ${hypothesis.offDateUnknownDates?.join(', ')}. `
          + 'Whether they belong to this symbol cannot be determined.'
        : 'with no usable split action record; whether one exists cannot be determined '
          + '(dropped rows with unknown attribution may include one).'
      : hypothesis.recordExistence === 'not-provided'
        ? 'with no usable split action record; no actions file was provided, so whether '
          + 'one exists cannot be determined.'
        : hypothesis.actionsUnavailableCode !== undefined
          ? `with no usable split action record (the actions file is unavailable: ${hypothesis.actionsUnavailableCode}).`
          : 'with no split action record.';
  // Fix-9 F-01: when a certain price row dropped inside the anchor
  // gap dates the event earlier than the first surviving post-jump
  // row, say so; the move is first observed on firstObservedDate.
  let observedNote = '';
  if (firstObservedDate !== eventDate) {
    observedNote = ` The move is first observed on trading day ${firstObservedDate}; `
      + 'the audit dropped price data dated in between, '
      + 'so the first day of the move cannot be proven.';
  } else if (gapDroppedPrices?.length) {
    const gapText = droppedPriceGapText(
      gapDroppedPrices, `between the previous surviving row and ${eventDate}`,
    );
    observedNote = ` ${gapText.charAt(0).toUpperCase()}${gapText.slice(1)}, so the first day of the move cannot be proven.`;
  }
  if (!hypothesis.priceCurrencyBasisProven) {
    return `For ${hypothesis.symbol} on ${hypothesis.eventDate}, the close ratio across the window cannot be judged `
      + `as split-like because the price currency basis is unproven. The event is reported ${recordNote}${observedNote}`;
  }
  let move: string;
  if (legs.length === 1) {
    const leg = legs[0]!;
    const description = leg.splitLike ? 'split-like ratio' : 'close ratio';
    move = `by a ${description} of ${decimalToString(leg.ratio)} on ${leg.date}, `
      + `a window-median ratio of ${decimalToString(priceRatio)}`;
  } else {
    const legMoves = legs.map(({ date, ratio, splitLike }, index) => {
      const description = splitLike ? 'split-like ratio' : 'close ratio';
      const further = index === 0 ? '' : 'further ';
      return `by a ${further}${description} of ${decimalToString(ratio)} on ${date}`;
    });
    const separator = legMoves.length === 2 ? ' and ' : ', and ';
    move = legMoves.slice(0, -1).join(', ') + separator + legMoves[legMoves.length - 1]
      + `, a combined window ratio of ${decimalToString(priceRatio)}`;
  }
  return `${hypothesis.symbol} close moved ${move} `
    + `(window ${hypothesis.windowStartDate} to ${hypothesis.windowEndDate}; `
    + `candidate ${candidate.num}:${candidate.den}${volume}) `
    + recordNote + observedNote;
}

function splitCode(status: AuditStatus): string | undefined {
  return status === 'CONFIRMED_INCONSISTENCY' ? SPLIT_FACTOR_MISMATCH : undefined;
}

/**
 * Assembles SPLIT findings with the coordinator's deduplication rule:
 * a hypothesis anchored on an action record carries that record's T005
 * conclusion (the matching event check is not repeated), event checks with
 * no anchoring hypothesis stand alone, and record-less hypotheses are
 * capped by their T006 conclusion.
 */
export function splitFindingDrafts(
  hypotheses: readonly SplitHypothesis[],
  checks: readonly SplitEventCheck[],
): FindingDraft[] {
  const drafts: FindingDraft[] = [];
  const anchoredRefs = new Set<string>();

  for (const hypothesis of hypotheses) {
    if (!hypothesis.hasActionRecord || hypothesis.actionRef === undefined) continue;
    const key = refKey(hypothesis.actionRef);
    if (anchoredRefs.has(key)) continue;
    anchoredRefs.add(key);
    const fallbackRefs = [hypothesis.actionRef];
    drafts.push({
      category: 'SPLIT',
      code: splitCode(hypothesis.conclusion),
      status: hypothesis.conclusion,
      severity: severityForStatus(hypothesis.conclusion, 'SPLIT'),
      symbol: hypothesis.symbol,
      eventDate: hypothesis.eventDate,
      hypothesis: splitRecordHypothesisText(hypothesis),
      supportingEvidence: ensureEvidence(
        hypothesis.supportingEvidence, fallbackRefs,
        'SPLIT.SUPPORTING_EVIDENCE_SCAN', 'The split factor comparisons yielded no supporting evidence.',
      ),
      counterEvidence: ensureEvidence(
        hypothesis.counterEvidence, fallbackRefs,
        'SPLIT.COUNTER_EVIDENCE_SCAN', 'The available factor comparisons yielded no counter-evidence.',
      ),
      alternatives: ensureStrings(
        hypothesis.alternatives,
        'Market price movement during the window can affect the median ratios.',
      ),
      missingEvidence: ensureStrings(
        hypothesis.missingEvidence,
        splitWindowCompletenessText(hypothesis.commonCurrencyBasisAssumed),
      ),
    });
  }

  for (const check of checks) {
    if (anchoredRefs.has(refKey(check.actionRef))) continue;
    const fallbackRefs = [check.actionRef];
    drafts.push({
      category: 'SPLIT',
      code: splitCode(check.conclusion),
      status: check.conclusion,
      severity: severityForStatus(check.conclusion, 'SPLIT'),
      symbol: check.symbol,
      eventDate: check.exDate,
      hypothesis: splitCheckHypothesisText(check),
      supportingEvidence: ensureEvidence(
        check.supportingEvidence, fallbackRefs,
        'SPLIT.SUPPORTING_EVIDENCE_SCAN', 'The split factor comparisons yielded no supporting evidence.',
      ),
      counterEvidence: ensureEvidence(
        check.counterEvidence, fallbackRefs,
        'SPLIT.COUNTER_EVIDENCE_SCAN', 'The available factor comparisons yielded no counter-evidence.',
      ),
      alternatives: ensureStrings(
        check.alternatives,
        'Market price movement during the window can affect the median ratios.',
      ),
      missingEvidence: ensureStrings(
        check.missingEvidence,
        splitWindowCompletenessText(check.commonCurrencyBasisAssumed),
      ),
    });
  }

  for (const hypothesis of hypotheses) {
    if (hypothesis.hasActionRecord) continue;
    const fallbackRefs = [...hypothesis.preRowRefs, ...hypothesis.postRowRefs];
    drafts.push({
      category: 'SPLIT',
      code: hypothesis.priceCurrencyBasisProven ? SPLIT_LIKE_JUMP_NO_RECORD : undefined,
      status: hypothesis.conclusion,
      severity: severityForStatus(hypothesis.conclusion, 'SPLIT'),
      symbol: hypothesis.symbol,
      eventDate: hypothesis.eventDate,
      hypothesis: splitNoRecordHypothesisText(hypothesis),
      supportingEvidence: ensureEvidence(
        hypothesis.supportingEvidence, fallbackRefs,
        'SPLIT.HYPOTHESIS.SUPPORTING_EVIDENCE_SCAN', 'The price-ratio scan yielded no supporting evidence.',
      ),
      counterEvidence: ensureEvidence(
        hypothesis.counterEvidence, fallbackRefs,
        'SPLIT.HYPOTHESIS.COUNTER_EVIDENCE_SCAN', 'The price-ratio scan yielded no counter-evidence.',
      ),
      alternatives: ensureStrings(
        hypothesis.alternatives,
        'A genuine market price shock can move the price by a split-like ratio.',
      ),
      missingEvidence: ensureStrings(
        hypothesis.missingEvidence,
        'A usable corporate action record for this event is unavailable.',
      ),
    });
  }

  return drafts;
}

function distributionHypothesisText(check: DistributionCheck): string {
  const total = check.interpretations.find((item) => item.kind === 'TOTAL');
  const observed = check.mObserved !== undefined
    ? `observed Adj Close multiplier ${decimalToString(check.mObserved)}`
    : 'no computable Adj Close multiplier';
  const stripped = check.splitFactorProduct !== undefined && check.mDistribution !== undefined
    ? `, distribution multiplier after stripping the in-interval split factor ${decimalToString(check.mDistribution)}`
    : '';
  // The theoretical multiplier is available only on a proven currency basis.
  const expected = total?.theoreticalMultiplier !== undefined
    ? `, total-distribution expectation ${decimalToString(total.theoreticalMultiplier)}`
    : '';
  const joint = check.intervalExDates.length > 1
    ? ` Ex-dates ${check.intervalExDates.join(', ')} share one observation interval and are judged jointly.`
    : '';
  const note = check.conditionalNote !== undefined ? ` ${check.conditionalNote}` : '';
  // Fix-4 K-03: a synthetic group has no usable cash record, so its
  // zero amount placeholders must never read as observed amounts.
  // Qualify the displayed amounts when dropped rows can change either total.
  const amounts = check.amountsUnknown
    ? '(distribution amounts unknown: no usable cash distribution record)'
    : `(ordinary ${check.ordinaryUncomputableReason ?? decimalToString(check.ordinaryAmount)}, `
      + `capital gain ${check.categoryPresentations.capitalGain}`
      + (check.cashCapGainDroppedUnknown ? ', usable records only (dropped rows may add unknown amounts)' : '')
      + ')';
  return (
    `${check.symbol} distribution ex-date ${check.exDate}: ${observed}${stripped}${expected} `
    + `${amounts}.${joint}${note}`
  );
}

export function distributionFindingDrafts(checks: readonly DistributionCheck[]): FindingDraft[] {
  return checks.map((check) => ({
    category: 'DISTRIBUTION' as const,
    code: check.code,
    status: check.conclusion,
    severity: severityForStatus(check.conclusion, 'DISTRIBUTION'),
    symbol: check.symbol,
    eventDate: check.exDate,
    hypothesis: distributionHypothesisText(check),
    // Fix-2 N-03: a synthetic group (all cash rows dropped) anchors its
    // evidence on the dropped rows, never on an empty reference list.
    supportingEvidence: ensureEvidence(
      check.supportingEvidence,
      check.actionRefs.length > 0 ? check.actionRefs : check.droppedActionRefs,
      'DIST.SUPPORTING_EVIDENCE_SCAN', 'The multiplier comparisons yielded no supporting evidence.',
    ),
    counterEvidence: ensureEvidence(
      check.counterEvidence,
      check.actionRefs.length > 0 ? check.actionRefs : check.droppedActionRefs,
      'DIST.COUNTER_EVIDENCE_SCAN', 'The available multiplier comparisons yielded no counter-evidence.',
    ),
    alternatives: ensureStrings(
      check.alternatives,
      'The provider Adj Close semantics may differ from the declared semantics.',
    ),
    missingEvidence: ensureStrings(
      check.missingEvidence,
      distributionCompletenessText(check.commonCurrencyBasisAssumed),
    ),
  }));
}

function sessionHypothesisText(check: SessionCheck): string {
  const regular = check.regularMatchesDaily === undefined
    ? 'could not be compared with'
    : check.regularMatchesDaily
      ? 'matches'
      : 'differs from';
  const all = check.allMatchesDaily === undefined
    ? 'could not be compared with'
    : check.allMatchesDaily
      ? 'matches'
      : 'differs from';
  const unknown = check.unknownBarCount > 0
    ? ` ${check.unknownBarCount} ${check.unknownBarCount === 1 ? 'bar carries' : 'bars carry'} the unknown session label.`
    : '';
  const dropped = check.droppedBarCount > 0
    ? ` ${check.droppedBarCount} intraday ${check.droppedBarCount === 1 ? 'row was' : 'rows were'} dropped before the audit.`
    : '';
  const droppedDaily = check.droppedDailyCount > 0
    ? ` ${check.droppedDailyCount} daily price ${check.droppedDailyCount === 1 ? 'row was' : 'rows were'} dropped before the audit.`
    : '';
  return (
    `${check.symbol} session ${check.sessionDate}: the regular-only aggregation ${regular} the daily bar `
    + `and the all-session aggregation ${all} the daily bar.${unknown}${dropped}${droppedDaily}`
  );
}

export function sessionFindingDrafts(checks: readonly SessionCheck[]): FindingDraft[] {
  return checks.map((check) => {
    const fallbackRefs = check.regularOnly?.rowRefs
      ?? check.allSessions?.rowRefs
      ?? (check.dailyRowRef !== undefined ? [check.dailyRowRef] : check.unknownRowRefs);
    return {
      category: 'SESSION' as const,
      code: check.code,
      status: check.conclusion,
      severity: severityForStatus(check.conclusion, 'SESSION'),
      symbol: check.symbol,
      eventDate: check.sessionDate,
      hypothesis: sessionHypothesisText(check),
      supportingEvidence: ensureEvidence(
        check.supportingEvidence, fallbackRefs,
        'SESSION.SUPPORTING_EVIDENCE_SCAN', 'The session comparisons yielded no supporting evidence.',
      ),
      counterEvidence: ensureEvidence(
        check.counterEvidence, fallbackRefs,
        'SESSION.COUNTER_EVIDENCE_SCAN', 'The available session comparisons yielded no counter-evidence.',
      ),
      alternatives: ensureStrings(
        check.alternatives,
        'Session labels in the source data may be wrong; labels are taken as given.',
      ),
      missingEvidence: ensureStrings(
        check.missingEvidence,
        'Session labels, timestamps, and the daily bar are complete.',
      ),
    };
  });
}

interface IssueAnchor {
  ref: RowRef;
  note: string;
  symbol?: string;
  eventDate?: string;
}

function lookupIssueRow(
  input: AuditInput, file: string, row: number,
): { symbol: string; eventDate: string } | undefined {
  const price = input.prices.find((entry) => entry.sourceFile === file && entry.sourceRow === row);
  if (price !== undefined) return { symbol: price.symbol, eventDate: price.date };
  const action = input.actions.find((entry) => entry.sourceFile === file && entry.sourceRow === row);
  if (action !== undefined) return { symbol: action.symbol, eventDate: action.exDate };
  const bar = input.intraday.find((entry) => entry.sourceFile === file && entry.sourceRow === row);
  if (bar !== undefined) return { symbol: bar.symbol, eventDate: bar.sessionDate };
  return undefined;
}

/**
 * Anchors a validation issue to a real source row. An issue with a file and
 * row points at that row; a file-level issue points at the header row (row
 * 1) and says so; an issue with no file points at the header row of the
 * manifest's prices file (or the first manifest entry). Row numbers are
 * never invented beyond the header row that every CSV has.
 */
function anchorIssue(issue: ValidationIssue, input: AuditInput): IssueAnchor {
  if (issue.file !== undefined && issue.row !== undefined) {
    const located = lookupIssueRow(input, issue.file, issue.row);
    return {
      ref: { file: issue.file, row: issue.row },
      note: 'The issue was reported against this source row.',
      symbol: located?.symbol,
      eventDate: located?.eventDate,
    };
  }
  if (issue.file !== undefined) {
    return {
      ref: { file: issue.file, row: 1 },
      note: 'This is a file-level issue, so the reference points at the header row (row 1) of the file.',
    };
  }
  const manifestEntry = input.manifest.find((entry) => entry.role === 'prices') ?? input.manifest[0];
  // Fix-2 N-05: RowRef.file is the file identity `${role}:${fileName}`;
  // the manifest stores the original name, so rebuild the identity.
  const file = manifestEntry !== undefined
    ? `${manifestEntry.role}:${manifestEntry.fileName}`
    : input.prices[0]?.sourceFile ?? 'prices:prices.csv';
  return {
    ref: { file, row: 1 },
    note:
      'The issue named no source file or row, so the reference points at the header row (row 1) '
      + `of ${file}; no data row is asserted.`,
  };
}

/**
 * R-14 validation grading (Book §6.5), completed by fix-2 N-06: only
 * deterministic data contradictions — parsed values that violate a
 * formula or domain rule on their face (negative volume, non-positive
 * price, OHLC relations, duplicate keys, cash amount <= 0, split
 * direction/ratio contradictions, currency conflicts) — confirm an
 * inconsistency. Parse failures (INVALID_NUMBER and every other
 * unparseable value: bad dates, bad timestamps, ragged rows) and input
 * insufficiency (missing, oversized, or structurally ambiguous input)
 * cannot confirm anything about the audited values and stay
 * INDETERMINATE. Every code emitted by src/io/csv.ts and
 * src/core/validate.ts is classified in exactly one set below (a unit
 * test enumerates the emitted codes and fails on any unclassified
 * code); an unlisted code defaults to INDETERMINATE (fail-safe).
 * WARNINGs remain SUSPECTED_ANOMALY/LOW.
 */
export const CONFIRMED_VALIDATION_CODES: ReadonlySet<string> = new Set([
  'INVALID_OHLC',
  'DUPLICATE_SYMBOL_DATE',
  'NON_POSITIVE_PRICE',
  'INVALID_VOLUME',
  'INVALID_CASH_AMOUNT',
  'INVALID_SPLIT_RATIO',
  'CURRENCY_CONFLICT',
]);

export const INDETERMINATE_VALIDATION_CODES: ReadonlySet<string> = new Set([
  'AMBIGUOUS_STRUCTURE',
  'EMPTY_FILE',
  'FILE_TOO_LARGE',
  'INVALID_CSV',
  'INVALID_DATE',
  'INVALID_NUMBER',
  'INVALID_SESSION_LABEL',
  'INVALID_TIMESTAMP',
  'INVALID_UTF8',
  'MISSING_ACTION_FIELD',
  'MISSING_REQUIRED_COLUMN',
  'MISSING_SYMBOL',
  'MISSING_VALUE',
  'MULTI_LAYER_HEADER',
  'PARSE_UNTERMINATED_QUOTE',
  'RAGGED_ROW',
  'SESSION_LABEL_MISSING',
  'TIMESTAMP_MISSING_OFFSET',
  'TOO_MANY_ROWS',
  'TOO_MANY_SYMBOLS',
  'UNKNOWN_ACTION_TYPE',
]);

/** Codes only ever emitted at WARNING severity (SUSPECTED_ANOMALY/LOW). */
export const WARNING_VALIDATION_CODES: ReadonlySet<string> = new Set([
  'UNKNOWN_COLUMN',
  'UNEXPECTED_FIELD',
]);

export function validationStatusForIssue(issue: ValidationIssue): AuditStatus {
  if (issue.severity === 'WARNING') return 'SUSPECTED_ANOMALY';
  return CONFIRMED_VALIDATION_CODES.has(issue.code)
    ? 'CONFIRMED_INCONSISTENCY'
    : 'INDETERMINATE';
}

export function validationFindingDrafts(
  issues: readonly ValidationIssue[],
  input: AuditInput,
): FindingDraft[] {
  return issues.map((issue) => {
    const anchor = anchorIssue(issue, input);
    const status: AuditStatus = validationStatusForIssue(issue);
    const fieldNote = issue.field !== undefined ? ` Field: ${issue.field}.` : '';
    const where = anchor.eventDate !== undefined ? ` on ${anchor.eventDate}` : '';
    return {
      category: 'VALIDATION' as const,
      code: issue.code,
      status,
      severity: severityForStatus(status, 'VALIDATION'),
      symbol: anchor.symbol,
      eventDate: anchor.eventDate,
      hypothesis:
        `Validation issue ${issue.code} (${issue.severity}) at ${anchor.ref.file}:${anchor.ref.row}${where}: `
        + issue.message,
      supportingEvidence: [{
        formulaId: `VALIDATION.${issue.code}`,
        observed: issue.message,
        rowRefs: [anchor.ref],
        explanation: `${anchor.note}${fieldNote}`,
      }],
      counterEvidence: [{
        formulaId: 'VALIDATION.COUNTER_EVIDENCE_SCAN',
        observed: 'none',
        rowRefs: [anchor.ref],
        explanation: 'No counter-evidence was recorded for this validation issue.',
      }],
      alternatives: [
        'The source export may use a different column layout, locale, or unit convention than declared.',
        'The file may have been edited, truncated, or merged from multiple exports after creation.',
      ],
      missingEvidence: [
        issue.field !== undefined
          ? `A corrected value for field "${issue.field}", or the original unedited export, is needed to clear this issue.`
          : 'A corrected source file, or the original unedited export, is needed to clear this issue.',
      ],
    };
  });
}
