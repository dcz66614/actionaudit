## src/core/evidence.ts (part 2/2)
SHA-256: aac1a3f2a5f34289ae6fdbeb578e091f7462c52c6bb0b216d98a673bd1fa889c
Bytes: 25753
Lines: 595
Part: 2/2, lines 214-595

````text
0214|   const anchoredRefs = new Set<string>();
0215| 
0216|   for (const hypothesis of hypotheses) {
0217|     if (!hypothesis.hasActionRecord || hypothesis.actionRef === undefined) continue;
0218|     const key = refKey(hypothesis.actionRef);
0219|     if (anchoredRefs.has(key)) continue;
0220|     anchoredRefs.add(key);
0221|     const fallbackRefs = [hypothesis.actionRef];
0222|     drafts.push({
0223|       category: 'SPLIT',
0224|       code: splitCode(hypothesis.conclusion),
0225|       status: hypothesis.conclusion,
0226|       severity: severityForStatus(hypothesis.conclusion, 'SPLIT'),
0227|       symbol: hypothesis.symbol,
0228|       eventDate: hypothesis.eventDate,
0229|       hypothesis: splitRecordHypothesisText(hypothesis),
0230|       supportingEvidence: ensureEvidence(
0231|         hypothesis.supportingEvidence, fallbackRefs,
0232|         'SPLIT.SUPPORTING_EVIDENCE_SCAN', 'The split factor comparisons yielded no supporting evidence.',
0233|       ),
0234|       counterEvidence: ensureEvidence(
0235|         hypothesis.counterEvidence, fallbackRefs,
0236|         'SPLIT.COUNTER_EVIDENCE_SCAN', 'The available factor comparisons yielded no counter-evidence.',
0237|       ),
0238|       alternatives: ensureStrings(
0239|         hypothesis.alternatives,
0240|         'Market price movement during the window can affect the median ratios.',
0241|       ),
0242|       missingEvidence: ensureStrings(
0243|         hypothesis.missingEvidence,
0244|         splitWindowCompletenessText(hypothesis.commonCurrencyBasisAssumed),
0245|       ),
0246|     });
0247|   }
0248| 
0249|   for (const check of checks) {
0250|     if (anchoredRefs.has(refKey(check.actionRef))) continue;
0251|     const fallbackRefs = [check.actionRef];
0252|     drafts.push({
0253|       category: 'SPLIT',
0254|       code: splitCode(check.conclusion),
0255|       status: check.conclusion,
0256|       severity: severityForStatus(check.conclusion, 'SPLIT'),
0257|       symbol: check.symbol,
0258|       eventDate: check.exDate,
0259|       hypothesis: splitCheckHypothesisText(check),
0260|       supportingEvidence: ensureEvidence(
0261|         check.supportingEvidence, fallbackRefs,
0262|         'SPLIT.SUPPORTING_EVIDENCE_SCAN', 'The split factor comparisons yielded no supporting evidence.',
0263|       ),
0264|       counterEvidence: ensureEvidence(
0265|         check.counterEvidence, fallbackRefs,
0266|         'SPLIT.COUNTER_EVIDENCE_SCAN', 'The available factor comparisons yielded no counter-evidence.',
0267|       ),
0268|       alternatives: ensureStrings(
0269|         check.alternatives,
0270|         'Market price movement during the window can affect the median ratios.',
0271|       ),
0272|       missingEvidence: ensureStrings(
0273|         check.missingEvidence,
0274|         splitWindowCompletenessText(check.commonCurrencyBasisAssumed),
0275|       ),
0276|     });
0277|   }
0278| 
0279|   for (const hypothesis of hypotheses) {
0280|     if (hypothesis.hasActionRecord) continue;
0281|     const fallbackRefs = [...hypothesis.preRowRefs, ...hypothesis.postRowRefs];
0282|     drafts.push({
0283|       category: 'SPLIT',
0284|       code: hypothesis.priceCurrencyBasisProven ? SPLIT_LIKE_JUMP_NO_RECORD : undefined,
0285|       status: hypothesis.conclusion,
0286|       severity: severityForStatus(hypothesis.conclusion, 'SPLIT'),
0287|       symbol: hypothesis.symbol,
0288|       eventDate: hypothesis.eventDate,
0289|       hypothesis: splitNoRecordHypothesisText(hypothesis),
0290|       supportingEvidence: ensureEvidence(
0291|         hypothesis.supportingEvidence, fallbackRefs,
0292|         'SPLIT.HYPOTHESIS.SUPPORTING_EVIDENCE_SCAN', 'The price-ratio scan yielded no supporting evidence.',
0293|       ),
0294|       counterEvidence: ensureEvidence(
0295|         hypothesis.counterEvidence, fallbackRefs,
0296|         'SPLIT.HYPOTHESIS.COUNTER_EVIDENCE_SCAN', 'The price-ratio scan yielded no counter-evidence.',
0297|       ),
0298|       alternatives: ensureStrings(
0299|         hypothesis.alternatives,
0300|         'A genuine market price shock can move the price by a split-like ratio.',
0301|       ),
0302|       missingEvidence: ensureStrings(
0303|         hypothesis.missingEvidence,
0304|         'A usable corporate action record for this event is unavailable.',
0305|       ),
0306|     });
0307|   }
0308| 
0309|   return drafts;
0310| }
0311| 
0312| function distributionHypothesisText(check: DistributionCheck): string {
0313|   const total = check.interpretations.find((item) => item.kind === 'TOTAL');
0314|   const observed = check.mObserved !== undefined
0315|     ? `observed Adj Close multiplier ${decimalToString(check.mObserved)}`
0316|     : 'no computable Adj Close multiplier';
0317|   const stripped = check.splitFactorProduct !== undefined && check.mDistribution !== undefined
0318|     ? `, distribution multiplier after stripping the in-interval split factor ${decimalToString(check.mDistribution)}`
0319|     : '';
0320|   // The theoretical multiplier is available only on a proven currency basis.
0321|   const expected = total?.theoreticalMultiplier !== undefined
0322|     ? `, total-distribution expectation ${decimalToString(total.theoreticalMultiplier)}`
0323|     : '';
0324|   const joint = check.intervalExDates.length > 1
0325|     ? ` Ex-dates ${check.intervalExDates.join(', ')} share one observation interval and are judged jointly.`
0326|     : '';
0327|   const note = check.conditionalNote !== undefined ? ` ${check.conditionalNote}` : '';
0328|   // Fix-4 K-03: a synthetic group has no usable cash record, so its
0329|   // zero amount placeholders must never read as observed amounts.
0330|   // Qualify the displayed amounts when dropped rows can change either total.
0331|   const amounts = check.amountsUnknown
0332|     ? '(distribution amounts unknown: no usable cash distribution record)'
0333|     : `(ordinary ${check.ordinaryUncomputableReason ?? decimalToString(check.ordinaryAmount)}, `
0334|       + `capital gain ${check.categoryPresentations.capitalGain}`
0335|       + (check.cashCapGainDroppedUnknown ? ', usable records only (dropped rows may add unknown amounts)' : '')
0336|       + ')';
0337|   return (
0338|     `${check.symbol} distribution ex-date ${check.exDate}: ${observed}${stripped}${expected} `
0339|     + `${amounts}.${joint}${note}`
0340|   );
0341| }
0342| 
0343| export function distributionFindingDrafts(checks: readonly DistributionCheck[]): FindingDraft[] {
0344|   return checks.map((check) => ({
0345|     category: 'DISTRIBUTION' as const,
0346|     code: check.code,
0347|     status: check.conclusion,
0348|     severity: severityForStatus(check.conclusion, 'DISTRIBUTION'),
0349|     symbol: check.symbol,
0350|     eventDate: check.exDate,
0351|     hypothesis: distributionHypothesisText(check),
0352|     // Fix-2 N-03: a synthetic group (all cash rows dropped) anchors its
0353|     // evidence on the dropped rows, never on an empty reference list.
0354|     supportingEvidence: ensureEvidence(
0355|       check.supportingEvidence,
0356|       check.actionRefs.length > 0 ? check.actionRefs : check.droppedActionRefs,
0357|       'DIST.SUPPORTING_EVIDENCE_SCAN', 'The multiplier comparisons yielded no supporting evidence.',
0358|     ),
0359|     counterEvidence: ensureEvidence(
0360|       check.counterEvidence,
0361|       check.actionRefs.length > 0 ? check.actionRefs : check.droppedActionRefs,
0362|       'DIST.COUNTER_EVIDENCE_SCAN', 'The available multiplier comparisons yielded no counter-evidence.',
0363|     ),
0364|     alternatives: ensureStrings(
0365|       check.alternatives,
0366|       'The provider Adj Close semantics may differ from the declared semantics.',
0367|     ),
0368|     missingEvidence: ensureStrings(
0369|       check.missingEvidence,
0370|       distributionCompletenessText(check.commonCurrencyBasisAssumed),
0371|     ),
0372|   }));
0373| }
0374| 
0375| function sessionHypothesisText(check: SessionCheck): string {
0376|   const regular = check.regularMatchesDaily === undefined
0377|     ? 'could not be compared with'
0378|     : check.regularMatchesDaily
0379|       ? 'matches'
0380|       : 'differs from';
0381|   const all = check.allMatchesDaily === undefined
0382|     ? 'could not be compared with'
0383|     : check.allMatchesDaily
0384|       ? 'matches'
0385|       : 'differs from';
0386|   const unknown = check.unknownBarCount > 0
0387|     ? ` ${check.unknownBarCount} ${check.unknownBarCount === 1 ? 'bar carries' : 'bars carry'} the unknown session label.`
0388|     : '';
0389|   const dropped = check.droppedBarCount > 0
0390|     ? ` ${check.droppedBarCount} intraday ${check.droppedBarCount === 1 ? 'row was' : 'rows were'} dropped before the audit.`
0391|     : '';
0392|   const droppedDaily = check.droppedDailyCount > 0
0393|     ? ` ${check.droppedDailyCount} daily price ${check.droppedDailyCount === 1 ? 'row was' : 'rows were'} dropped before the audit.`
0394|     : '';
0395|   return (
0396|     `${check.symbol} session ${check.sessionDate}: the regular-only aggregation ${regular} the daily bar `
0397|     + `and the all-session aggregation ${all} the daily bar.${unknown}${dropped}${droppedDaily}`
0398|   );
0399| }
0400| 
0401| export function sessionFindingDrafts(checks: readonly SessionCheck[]): FindingDraft[] {
0402|   return checks.map((check) => {
0403|     const fallbackRefs = check.regularOnly?.rowRefs
0404|       ?? check.allSessions?.rowRefs
0405|       ?? (check.dailyRowRef !== undefined ? [check.dailyRowRef] : check.unknownRowRefs);
0406|     return {
0407|       category: 'SESSION' as const,
0408|       code: check.code,
0409|       status: check.conclusion,
0410|       severity: severityForStatus(check.conclusion, 'SESSION'),
0411|       symbol: check.symbol,
0412|       eventDate: check.sessionDate,
0413|       hypothesis: sessionHypothesisText(check),
0414|       supportingEvidence: ensureEvidence(
0415|         check.supportingEvidence, fallbackRefs,
0416|         'SESSION.SUPPORTING_EVIDENCE_SCAN', 'The session comparisons yielded no supporting evidence.',
0417|       ),
0418|       counterEvidence: ensureEvidence(
0419|         check.counterEvidence, fallbackRefs,
0420|         'SESSION.COUNTER_EVIDENCE_SCAN', 'The available session comparisons yielded no counter-evidence.',
0421|       ),
0422|       alternatives: ensureStrings(
0423|         check.alternatives,
0424|         'Session labels in the source data may be wrong; labels are taken as given.',
0425|       ),
0426|       missingEvidence: ensureStrings(
0427|         check.missingEvidence,
0428|         'Session labels, timestamps, and the daily bar are complete.',
0429|       ),
0430|     };
0431|   });
0432| }
0433| 
0434| interface IssueAnchor {
0435|   ref: RowRef;
0436|   note: string;
0437|   symbol?: string;
0438|   eventDate?: string;
0439| }
0440| 
0441| function lookupIssueRow(
0442|   input: AuditInput, file: string, row: number,
0443| ): { symbol: string; eventDate: string } | undefined {
0444|   const price = input.prices.find((entry) => entry.sourceFile === file && entry.sourceRow === row);
0445|   if (price !== undefined) return { symbol: price.symbol, eventDate: price.date };
0446|   const action = input.actions.find((entry) => entry.sourceFile === file && entry.sourceRow === row);
0447|   if (action !== undefined) return { symbol: action.symbol, eventDate: action.exDate };
0448|   const bar = input.intraday.find((entry) => entry.sourceFile === file && entry.sourceRow === row);
0449|   if (bar !== undefined) return { symbol: bar.symbol, eventDate: bar.sessionDate };
0450|   return undefined;
0451| }
0452| 
0453| /**
0454|  * Anchors a validation issue to a real source row. An issue with a file and
0455|  * row points at that row; a file-level issue points at the header row (row
0456|  * 1) and says so; an issue with no file points at the header row of the
0457|  * manifest's prices file (or the first manifest entry). Row numbers are
0458|  * never invented beyond the header row that every CSV has.
0459|  */
0460| function anchorIssue(issue: ValidationIssue, input: AuditInput): IssueAnchor {
0461|   if (issue.file !== undefined && issue.row !== undefined) {
0462|     const located = lookupIssueRow(input, issue.file, issue.row);
0463|     return {
0464|       ref: { file: issue.file, row: issue.row },
0465|       note: 'The issue was reported against this source row.',
0466|       symbol: located?.symbol,
0467|       eventDate: located?.eventDate,
0468|     };
0469|   }
0470|   if (issue.file !== undefined) {
0471|     return {
0472|       ref: { file: issue.file, row: 1 },
0473|       note: 'This is a file-level issue, so the reference points at the header row (row 1) of the file.',
0474|     };
0475|   }
0476|   const manifestEntry = input.manifest.find((entry) => entry.role === 'prices') ?? input.manifest[0];
0477|   // Fix-2 N-05: RowRef.file is the file identity `${role}:${fileName}`;
0478|   // the manifest stores the original name, so rebuild the identity.
0479|   const file = manifestEntry !== undefined
0480|     ? `${manifestEntry.role}:${manifestEntry.fileName}`
0481|     : input.prices[0]?.sourceFile ?? 'prices:prices.csv';
0482|   return {
0483|     ref: { file, row: 1 },
0484|     note:
0485|       'The issue named no source file or row, so the reference points at the header row (row 1) '
0486|       + `of ${file}; no data row is asserted.`,
0487|   };
0488| }
0489| 
0490| /**
0491|  * R-14 validation grading (Book §6.5), completed by fix-2 N-06: only
0492|  * deterministic data contradictions — parsed values that violate a
0493|  * formula or domain rule on their face (negative volume, non-positive
0494|  * price, OHLC relations, duplicate keys, cash amount <= 0, split
0495|  * direction/ratio contradictions, currency conflicts) — confirm an
0496|  * inconsistency. Parse failures (INVALID_NUMBER and every other
0497|  * unparseable value: bad dates, bad timestamps, ragged rows) and input
0498|  * insufficiency (missing, oversized, or structurally ambiguous input)
0499|  * cannot confirm anything about the audited values and stay
0500|  * INDETERMINATE. Every code emitted by src/io/csv.ts and
0501|  * src/core/validate.ts is classified in exactly one set below (a unit
0502|  * test enumerates the emitted codes and fails on any unclassified
0503|  * code); an unlisted code defaults to INDETERMINATE (fail-safe).
0504|  * WARNINGs remain SUSPECTED_ANOMALY/LOW.
0505|  */
0506| export const CONFIRMED_VALIDATION_CODES: ReadonlySet<string> = new Set([
0507|   'INVALID_OHLC',
0508|   'DUPLICATE_SYMBOL_DATE',
0509|   'NON_POSITIVE_PRICE',
0510|   'INVALID_VOLUME',
0511|   'INVALID_CASH_AMOUNT',
0512|   'INVALID_SPLIT_RATIO',
0513|   'CURRENCY_CONFLICT',
0514| ]);
0515| 
0516| export const INDETERMINATE_VALIDATION_CODES: ReadonlySet<string> = new Set([
0517|   'AMBIGUOUS_STRUCTURE',
0518|   'EMPTY_FILE',
0519|   'FILE_TOO_LARGE',
0520|   'INVALID_CSV',
0521|   'INVALID_DATE',
0522|   'INVALID_NUMBER',
0523|   'INVALID_SESSION_LABEL',
0524|   'INVALID_TIMESTAMP',
0525|   'INVALID_UTF8',
0526|   'MISSING_ACTION_FIELD',
0527|   'MISSING_REQUIRED_COLUMN',
0528|   'MISSING_SYMBOL',
0529|   'MISSING_VALUE',
0530|   'MULTI_LAYER_HEADER',
0531|   'PARSE_UNTERMINATED_QUOTE',
0532|   'RAGGED_ROW',
0533|   'SESSION_LABEL_MISSING',
0534|   'TIMESTAMP_MISSING_OFFSET',
0535|   'TOO_MANY_ROWS',
0536|   'TOO_MANY_SYMBOLS',
0537|   'UNKNOWN_ACTION_TYPE',
0538| ]);
0539| 
0540| /** Codes only ever emitted at WARNING severity (SUSPECTED_ANOMALY/LOW). */
0541| export const WARNING_VALIDATION_CODES: ReadonlySet<string> = new Set([
0542|   'UNKNOWN_COLUMN',
0543|   'UNEXPECTED_FIELD',
0544| ]);
0545| 
0546| export function validationStatusForIssue(issue: ValidationIssue): AuditStatus {
0547|   if (issue.severity === 'WARNING') return 'SUSPECTED_ANOMALY';
0548|   return CONFIRMED_VALIDATION_CODES.has(issue.code)
0549|     ? 'CONFIRMED_INCONSISTENCY'
0550|     : 'INDETERMINATE';
0551| }
0552| 
0553| export function validationFindingDrafts(
0554|   issues: readonly ValidationIssue[],
0555|   input: AuditInput,
0556| ): FindingDraft[] {
0557|   return issues.map((issue) => {
0558|     const anchor = anchorIssue(issue, input);
0559|     const status: AuditStatus = validationStatusForIssue(issue);
0560|     const fieldNote = issue.field !== undefined ? ` Field: ${issue.field}.` : '';
0561|     const where = anchor.eventDate !== undefined ? ` on ${anchor.eventDate}` : '';
0562|     return {
0563|       category: 'VALIDATION' as const,
0564|       code: issue.code,
0565|       status,
0566|       severity: severityForStatus(status, 'VALIDATION'),
0567|       symbol: anchor.symbol,
0568|       eventDate: anchor.eventDate,
0569|       hypothesis:
0570|         `Validation issue ${issue.code} (${issue.severity}) at ${anchor.ref.file}:${anchor.ref.row}${where}: `
0571|         + issue.message,
0572|       supportingEvidence: [{
0573|         formulaId: `VALIDATION.${issue.code}`,
0574|         observed: issue.message,
0575|         rowRefs: [anchor.ref],
0576|         explanation: `${anchor.note}${fieldNote}`,
0577|       }],
0578|       counterEvidence: [{
0579|         formulaId: 'VALIDATION.COUNTER_EVIDENCE_SCAN',
0580|         observed: 'none',
0581|         rowRefs: [anchor.ref],
0582|         explanation: 'No counter-evidence was recorded for this validation issue.',
0583|       }],
0584|       alternatives: [
0585|         'The source export may use a different column layout, locale, or unit convention than declared.',
0586|         'The file may have been edited, truncated, or merged from multiple exports after creation.',
0587|       ],
0588|       missingEvidence: [
0589|         issue.field !== undefined
0590|           ? `A corrected value for field "${issue.field}", or the original unedited export, is needed to clear this issue.`
0591|           : 'A corrected source file, or the original unedited export, is needed to clear this issue.',
0592|       ],
0593|     };
0594|   });
0595| }
````

## src/core/session-audit.ts
SHA-256: 4274e5b3c6f0a176978e5625a0e136a444ffd80286373084ba833ab2bfe630d2
Bytes: 25416
Lines: 609

````text
0001| import Decimal from 'decimal.js';
0002| import { decimalFromBigInt, decimalToString, withinRelativeTolerance } from './decimal';
0003| import {
0004|   affectingCertainty, droppedRowIdentity, droppedSymbolExcluded,
0005|   type AffectingDroppedRow,
0006|   type AuditConfig, type AuditStatus, type DroppedRow, type EvidenceItem,
0007|   type FindingCategory, type IntradayBar, type PriceRow, type RowRef,
0008| } from './types';
0009| 
0010| // Book §6.4: intraday bars carry explicit pre/regular/post/unknown labels.
0011| // regular_only aggregates regular bars; all_sessions aggregates pre+regular+
0012| // post and excludes unknown. Labels are trusted as given, never inferred.
0013| 
0014| export interface SessionAggregate {
0015|   open: Decimal;
0016|   high: Decimal;
0017|   low: Decimal;
0018|   close: Decimal;
0019|   volume: bigint;
0020|   barCount: number;
0021|   /** Contributing bars in time order, one ref per bar. */
0022|   rowRefs: RowRef[];
0023| }
0024| 
0025| export interface SessionFieldComparison {
0026|   field: 'open' | 'high' | 'low' | 'close' | 'volume';
0027|   regularValue?: Decimal;
0028|   allValue?: Decimal;
0029|   dailyValue?: Decimal;
0030|   regularWithinTolerance?: boolean;
0031|   allWithinTolerance?: boolean;
0032| }
0033| 
0034| export interface SessionCheck {
0035|   symbol: string;
0036|   sessionDate: string;
0037|   category: FindingCategory;
0038|   code?: string;
0039|   regularOnly?: SessionAggregate;
0040|   allSessions?: SessionAggregate;
0041|   dailyRowRef?: RowRef;
0042|   unknownBarCount: number;
0043|   unknownRowRefs: RowRef[];
0044|   /** Intraday rows dropped before this check ran (R-04). */
0045|   droppedBarCount: number;
0046|   droppedRowRefs: RowRef[];
0047|   /** Daily price rows dropped for this session date (fix-3 M-03). */
0048|   droppedDailyCount: number;
0049|   droppedPriceRefs: RowRef[];
0050|   regularMatchesDaily?: boolean;
0051|   allMatchesDaily?: boolean;
0052|   fieldComparisons: SessionFieldComparison[];
0053|   conclusion: AuditStatus;
0054|   supportingEvidence: EvidenceItem[];
0055|   counterEvidence: EvidenceItem[];
0056|   alternatives: string[];
0057|   missingEvidence: string[];
0058| }
0059| 
0060| const KNOWN_SESSIONS = new Set(['pre', 'regular', 'post']);
0061| 
0062| /**
0063|  * Fix-4 K-05 per-row coverage clauses for session evidence: rows
0064|  * certainly belonging to this session date and rows that may belong
0065|  * to it (attribution unknown) are stated separately, each tied to
0066|  * its own rows, never collapsed into one may-belong claim.
0067|  */
0068| function sessionCoverageClauses(
0069|   affecting: readonly AffectingDroppedRow[],
0070|   certainClause: (rows: readonly AffectingDroppedRow[]) => string,
0071|   possibleClause: (rows: readonly AffectingDroppedRow[]) => string,
0072| ): string {
0073|   const certain = affecting.filter(({ certain: isCertain }) => isCertain);
0074|   const possible = affecting.filter(({ certain: isCertain }) => !isCertain);
0075|   const parts: string[] = [];
0076|   if (certain.length > 0) parts.push(certainClause(certain));
0077|   if (possible.length > 0) parts.push(possibleClause(possible));
0078|   return parts.join('; ');
0079| }
0080| 
0081| function rowCount(count: number, label: string): string {
0082|   return `${count} ${label} ${count === 1 ? 'row' : 'rows'}`;
0083| }
0084| 
0085| function wasOrWere(count: number): string {
0086|   return count === 1 ? 'was' : 'were';
0087| }
0088| 
0089| function rowList(rows: readonly AffectingDroppedRow[]): string {
0090|   // Per-row file identity (fix-5 L-03): rows from different files
0091|   // sharing a physical row number stay distinguishable in prose.
0092|   return rows.map(({ entry }) => droppedRowIdentity(entry)).join(', ');
0093| }
0094| 
0095| function compareText(a: string, b: string): number {
0096|   if (a < b) return -1;
0097|   return a === b ? 0 : 1;
0098| }
0099| 
0100| function barRef(bar: IntradayBar): RowRef {
0101|   return { file: bar.sourceFile, row: bar.sourceRow };
0102| }
0103| 
0104| const TIMESTAMP_PARTS = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.(\d+))?)?)(Z|[+-]\d{2}:\d{2})$/;
0105| 
0106| interface InstantKey {
0107|   /** Millisecond instant of the whole-second/millisecond part. */
0108|   millis: number;
0109|   /** Sub-millisecond remainder, padded to 6 digits (nanosecond scale). */
0110|   remainder: string;
0111| }
0112| 
0113| /**
0114|  * R-10: Date.parse resolves only milliseconds, so sub-millisecond bars
0115|  * (.0001 vs .0002) would tie and fall back to file order. The key pairs
0116|  * the millisecond instant with the fractional remainder beyond the third
0117|  * digit, padded to nanosecond scale and compared as a string — matching
0118|  * the oracle's microsecond-aware ordering. Returns undefined when the
0119|  * timestamp cannot be parsed, so callers downgrade instead of guessing.
0120|  */
0121| function instantKeyOf(timestamp: string): InstantKey | undefined {
0122|   const match = TIMESTAMP_PARTS.exec(timestamp);
0123|   if (match === null) return undefined;
0124|   const millis = Date.parse(timestamp);
0125|   if (Number.isNaN(millis)) return undefined;
0126|   const fraction = match[2] ?? '';
0127|   const remainder = fraction.slice(3, 9).padEnd(6, '0');
0128|   return { millis, remainder };
0129| }
0130| 
0131| /**
0132|  * Orders bars by actual instant; bars sharing an instant keep file order
0133|  * (sourceRow), matching the oracle's stable sort. Returns undefined when a
0134|  * timestamp cannot be parsed, so callers downgrade instead of guessing.
0135|  */
0136| function orderBars(bars: readonly IntradayBar[]): IntradayBar[] | undefined {
0137|   const decorated = bars.map((bar) => ({ bar, key: instantKeyOf(bar.timestamp) }));
0138|   if (decorated.some(({ key }) => key === undefined)) return undefined;
0139|   decorated.sort((a, b) =>
0140|     a.key!.millis - b.key!.millis
0141|     || compareText(a.key!.remainder, b.key!.remainder)
0142|     || a.bar.sourceRow - b.bar.sourceRow);
0143|   return decorated.map(({ bar }) => bar);
0144| }
0145| 
0146| export function aggregateSessionBars(bars: readonly IntradayBar[]): SessionAggregate | undefined {
0147|   const ordered = orderBars(bars);
0148|   if (ordered === undefined || ordered.length === 0) return undefined;
0149|   let high = ordered[0]!.high;
0150|   let low = ordered[0]!.low;
0151|   let volume = 0n;
0152|   for (const bar of ordered) {
0153|     if (bar.high.gt(high)) high = bar.high;
0154|     if (bar.low.lt(low)) low = bar.low;
0155|     volume += bar.volume;
0156|   }
0157|   return {
0158|     open: ordered[0]!.open,
0159|     high,
0160|     low,
0161|     close: ordered[ordered.length - 1]!.close,
0162|     volume,
0163|     barCount: ordered.length,
0164|     rowRefs: ordered.map(barRef),
0165|   };
0166| }
0167| 
0168| function aggregateMatchesDaily(
0169|   aggregate: SessionAggregate | undefined,
0170|   daily: PriceRow | undefined,
0171|   config: AuditConfig,
0172| ): boolean | undefined {
0173|   if (aggregate === undefined || daily === undefined) return undefined;
0174|   const priceFields: [Decimal, Decimal][] = [
0175|     [aggregate.open, daily.open],
0176|     [aggregate.high, daily.high],
0177|     [aggregate.low, daily.low],
0178|     [aggregate.close, daily.close],
0179|   ];
0180|   const pricesMatch = priceFields.every(([value, dailyValue]) =>
0181|     withinRelativeTolerance(value, dailyValue, config.sessionPriceTolerancePct));
0182|   const volumeMatches = withinRelativeTolerance(
0183|     decimalFromBigInt(aggregate.volume),
0184|     decimalFromBigInt(daily.volume),
0185|     config.sessionVolumeTolerancePct,
0186|   );
0187|   return pricesMatch && volumeMatches;
0188| }
0189| 
0190| function buildFieldComparisons(
0191|   regularOnly: SessionAggregate | undefined,
0192|   allSessions: SessionAggregate | undefined,
0193|   daily: PriceRow | undefined,
0194|   config: AuditConfig,
0195| ): SessionFieldComparison[] {
0196|   const fields: SessionFieldComparison['field'][] = ['open', 'high', 'low', 'close', 'volume'];
0197|   return fields.map((field) => {
0198|     const tolerance = field === 'volume'
0199|       ? config.sessionVolumeTolerancePct
0200|       : config.sessionPriceTolerancePct;
0201|     const valueOf = (source: SessionAggregate | PriceRow | undefined): Decimal | undefined => {
0202|       if (source === undefined) return undefined;
0203|       return field === 'volume' ? decimalFromBigInt(source.volume) : source[field];
0204|     };
0205|     const regularValue = valueOf(regularOnly);
0206|     const allValue = valueOf(allSessions);
0207|     const dailyValue = valueOf(daily);
0208|     const comparison: SessionFieldComparison = { field, regularValue, allValue, dailyValue };
0209|     if (regularValue !== undefined && dailyValue !== undefined) {
0210|       comparison.regularWithinTolerance = withinRelativeTolerance(regularValue, dailyValue, tolerance);
0211|     }
0212|     if (allValue !== undefined && dailyValue !== undefined) {
0213|       comparison.allWithinTolerance = withinRelativeTolerance(allValue, dailyValue, tolerance);
0214|     }
0215|     return comparison;
0216|   });
0217| }
0218| 
0219| function aggregateText(aggregate: SessionAggregate): string {
0220|   return `open=${decimalToString(aggregate.open)}, high=${decimalToString(aggregate.high)}, `
0221|     + `low=${decimalToString(aggregate.low)}, close=${decimalToString(aggregate.close)}, `
0222|     + `volume=${aggregate.volume.toString()}`;
0223| }
0224| 
0225| function buildCheck(
0226|   symbol: string,
0227|   sessionDate: string,
0228|   bars: readonly IntradayBar[],
0229|   daily: PriceRow | undefined,
0230|   config: AuditConfig,
0231|   droppedAffecting: readonly AffectingDroppedRow[] = [],
0232|   droppedPricesAffecting: readonly AffectingDroppedRow[] = [],
0233|   pricesUnavailableCode?: string,
0234| ): SessionCheck {
0235|   const dropped = droppedAffecting.map(({ entry }) => entry);
0236|   const droppedPrices = droppedPricesAffecting.map(({ entry }) => entry);
0237|   const ordered = orderBars(bars);
0238|   const regularBars = bars.filter((bar) => bar.session === 'regular');
0239|   const knownBars = bars.filter((bar) => KNOWN_SESSIONS.has(bar.session));
0240|   const unknownBars = bars.filter((bar) => bar.session === 'unknown');
0241|   const unknownRowRefs = unknownBars.map(barRef);
0242| 
0243|   const regularOnly = ordered === undefined ? undefined : aggregateSessionBars(regularBars);
0244|   const allSessions = ordered === undefined ? undefined : aggregateSessionBars(knownBars);
0245|   const regularMatchesDaily = aggregateMatchesDaily(regularOnly, daily, config);
0246|   const allMatchesDaily = aggregateMatchesDaily(allSessions, daily, config);
0247|   const fieldComparisons = buildFieldComparisons(regularOnly, allSessions, daily, config);
0248| 
0249|   const droppedRowRefs = dropped.map((entry) => ({ file: entry.file, row: entry.row }));
0250|   const droppedPriceRefs = droppedPrices.map((entry) => ({ file: entry.file, row: entry.row }));
0251| 
0252|   let conclusion: AuditStatus;
0253|   let code: string | undefined;
0254|   if (
0255|     ordered === undefined
0256|     || daily === undefined
0257|     || regularOnly === undefined
0258|     || unknownBars.length > 0
0259|     || dropped.length > 0
0260|     // Fix-3 M-03: a dropped daily bar for this session date (for
0261|     // example a competing duplicate removed by validation) makes the
0262|     // comparison benchmark ambiguous or missing, so the session
0263|     // cannot be verified either way.
0264|     || droppedPrices.length > 0
0265|   ) {
0266|     // Missing daily bar, missing regular bars, unparseable timestamps, or an
0267|     // unknown label: no verified regular-session conclusion is possible.
0268|     conclusion = 'INDETERMINATE';
0269|   } else if (regularMatchesDaily === true && allMatchesDaily === true) {
0270|     conclusion = 'CONSISTENT';
0271|   } else if (regularMatchesDaily === true && allMatchesDaily === false) {
0272|     conclusion = 'SUSPECTED_ANOMALY';
0273|     code = 'SESSION_CONTAMINATION_SUSPECTED';
0274|   } else if (regularMatchesDaily === false && allMatchesDaily === true) {
0275|     conclusion = 'SUSPECTED_ANOMALY';
0276|     code = 'SESSION_CONTAMINATION_SUSPECTED';
0277|   } else {
0278|     conclusion = 'CONFIRMED_INCONSISTENCY';
0279|   }
0280| 
0281|   // R-08 (Plan §0.5): the comparison presumes the daily and intraday series
0282|   // share declared price/volume bases. With either basis UNKNOWN a numeric
0283|   // match stays conditional (INDETERMINATE) and a numeric mismatch cannot
0284|   // be confirmed (SUSPECTED_ANOMALY); SUSPECTED outcomes are unchanged.
0285|   const basisUnknown = config.priceBasis === 'UNKNOWN' || config.volumeBasis === 'UNKNOWN';
0286|   if (basisUnknown && conclusion === 'CONSISTENT') {
0287|     conclusion = 'INDETERMINATE';
0288|   } else if (basisUnknown && conclusion === 'CONFIRMED_INCONSISTENCY') {
0289|     conclusion = 'SUSPECTED_ANOMALY';
0290|   }
0291| 
0292|   const supportingEvidence: EvidenceItem[] = [];
0293|   const counterEvidence: EvidenceItem[] = [];
0294|   if (regularOnly !== undefined) {
0295|     supportingEvidence.push({
0296|       formulaId: 'SESSION.REGULAR_AGGREGATE',
0297|       observed: aggregateText(regularOnly),
0298|       expected: daily !== undefined
0299|         ? `open=${decimalToString(daily.open)}, high=${decimalToString(daily.high)}, `
0300|           + `low=${decimalToString(daily.low)}, close=${decimalToString(daily.close)}, `
0301|           + `volume=${daily.volume.toString()}`
0302|         : undefined,
0303|       rowRefs: regularOnly.rowRefs,
0304|       explanation: regularMatchesDaily === true
0305|         ? 'The regular-only aggregation matches the daily bar within session tolerances.'
0306|         : 'The regular-only aggregation of the labelled regular bars.',
0307|     });
0308|   }
0309|   if (allSessions !== undefined && regularOnly !== undefined
0310|     && allSessions.barCount !== regularOnly.barCount) {
0311|     // R-17: the text is generated from both comparison results, so it can
0312|     // never claim the regular-only track differs when it matches (or the
0313|     // reverse). Undefined comparisons make no comparative claim.
0314|     const explanation = regularMatchesDaily === true && allMatchesDaily === true
0315|       ? 'The all-session aggregation matches the daily bar, as does the regular-only aggregation; '
0316|         + 'the pre/post bars do not change the daily values.'
0317|       : regularMatchesDaily === true && allMatchesDaily === false
0318|         ? 'The all-session aggregation (pre+regular+post) differs from the daily bar while the '
0319|           + 'regular-only aggregation matches; including pre/post bars would change the daily values.'
0320|         : regularMatchesDaily === false && allMatchesDaily === true
0321|           ? 'The all-session aggregation matches the daily bar, while the regular-only aggregation '
0322|             + 'differs; the daily bar appears to include pre/post bars.'
0323|           : regularMatchesDaily === false && allMatchesDaily === false
0324|             ? 'The all-session aggregation (pre+regular+post) differs from the daily bar, as does '
0325|               + 'the regular-only aggregation; neither track reproduces the daily values.'
0326|             : 'The all-session aggregation (pre+regular+post) of the labelled bars.';
0327|     const evidence: EvidenceItem = {
0328|       formulaId: 'SESSION.ALL_AGGREGATE',
0329|       observed: aggregateText(allSessions),
0330|       rowRefs: allSessions.rowRefs,
0331|       explanation,
0332|     };
0333|     (code === 'SESSION_CONTAMINATION_SUSPECTED' ? counterEvidence : supportingEvidence).push(evidence);
0334|   }
0335|   // R-12: the compared daily row and any unknown-label bars are evidence
0336|   // in their own right; their row refs must reach the finding.
0337|   if (daily !== undefined) {
0338|     supportingEvidence.push({
0339|       formulaId: 'SESSION.DAILY_BAR',
0340|       observed:
0341|         `open=${decimalToString(daily.open)}, high=${decimalToString(daily.high)}, `
0342|         + `low=${decimalToString(daily.low)}, close=${decimalToString(daily.close)}, `
0343|         + `volume=${daily.volume.toString()}`,
0344|       rowRefs: [{ file: daily.sourceFile, row: daily.sourceRow }],
0345|       explanation: 'The daily bar the session aggregations are compared against.',
0346|     });
0347|   }
0348|   if (unknownBars.length > 0) {
0349|     counterEvidence.push({
0350|       formulaId: 'SESSION.UNKNOWN_LABELS',
0351|       observed: `${unknownBars.length} ${unknownBars.length === 1 ? 'bar' : 'bars'} labelled unknown`,
0352|       rowRefs: unknownRowRefs,
0353|       explanation:
0354|         `${unknownBars.length === 1 ? 'A bar with the unknown session label is' : 'Bars with the unknown session label are'} `
0355|         + `excluded from both aggregations; because ${unknownBars.length === 1 ? 'its' : 'their'} `
0356|         + 'true session is undeclared, the regular-session reconstruction cannot be verified.',
0357|     });
0358|   }
0359|   if (dropped.length > 0) {
0360|     counterEvidence.push({
0361|       formulaId: 'SESSION.DROPPED_ROWS',
0362|       observed: dropped.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
0363|       rowRefs: droppedRowRefs,
0364|       explanation:
0365|         sessionCoverageClauses(
0366|           droppedAffecting,
0367|           (rows) => `${rowCount(rows.length, 'intraday')} for this session date ${wasOrWere(rows.length)} dropped during parsing or `
0368|             + `validation (for example a missing session label) (${rowList(rows)})`,
0369|           (rows) => `${rowCount(rows.length, 'dropped intraday')} may belong to this session date `
0370|             + `(attribution unknown) and ${wasOrWere(rows.length)} dropped during parsing or validation (${rowList(rows)})`,
0371|         )
0372|         + ', so the surviving bars cannot verify the regular-session reconstruction.',
0373|     });
0374|   }
0375|   if (droppedPrices.length > 0) {
0376|     counterEvidence.push({
0377|       formulaId: 'SESSION.DROPPED_DAILY_BAR',
0378|       observed: droppedPrices.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
0379|       rowRefs: droppedPriceRefs,
0380|       explanation:
0381|         sessionCoverageClauses(
0382|           droppedPricesAffecting,
0383|           (rows) => `${rowCount(rows.length, 'daily price')} for this session date ${wasOrWere(rows.length)} dropped during `
0384|             + `parsing or validation (${rowList(rows)})`,
0385|           (rows) => `${rowCount(rows.length, 'dropped daily price')} may belong to this session date `
0386|             + `(attribution unknown) and ${wasOrWere(rows.length)} dropped during parsing or validation (${rowList(rows)})`,
0387|         )
0388|         + ', so the daily bar identity is ambiguous or missing and the session comparison '
0389|         + 'benchmark cannot be trusted.',
0390|     });
0391|   }
0392|   if (regularMatchesDaily === false && allMatchesDaily === false && daily !== undefined) {
0393|     const differing = fieldComparisons
0394|       .filter((field) => field.regularWithinTolerance === false)
0395|       .map((field) => field.field)
0396|       .join(', ');
0397|     counterEvidence.push({
0398|       formulaId: 'SESSION.DAILY_MISMATCH',
0399|       observed: differing,
0400|       rowRefs: [{ file: daily.sourceFile, row: daily.sourceRow }],
0401|       explanation:
0402|         'The daily bar matches neither the regular-only nor the all-session '
0403|         + `aggregation; differing fields: ${differing}.`,
0404|     });
0405|   }
0406|   const fallbackRefs = droppedRowRefs.length > 0
0407|     ? droppedRowRefs
0408|     : droppedPriceRefs.length > 0
0409|       ? droppedPriceRefs
0410|       : bars.length > 0 ? [barRef(bars[0]!)] : [{ file: 'intraday.csv', row: 1 }];
0411|   if (supportingEvidence.length === 0) {
0412|     supportingEvidence.push({
0413|       formulaId: 'SESSION.AGGREGATE_SCAN',
0414|       observed: 'no regular-session aggregation available',
0415|       rowRefs: fallbackRefs,
0416|       explanation: 'No regular-session aggregation could be formed for this session date.',
0417|     });
0418|   }
0419|   if (counterEvidence.length === 0) {
0420|     counterEvidence.push({
0421|       formulaId: 'SESSION.COUNTER_EVIDENCE_SCAN',
0422|       observed: 'none',
0423|       rowRefs: regularOnly?.rowRefs ?? fallbackRefs,
0424|       explanation: 'The available session comparisons yielded no counter-evidence.',
0425|     });
0426|   }
0427| 
0428|   const missingEvidence: string[] = [];
0429|   if (ordered === undefined) {
0430|     missingEvidence.push('A bar timestamp cannot be parsed, so time ordering is unavailable.');
0431|   }
0432|   if (daily === undefined) {
0433|     missingEvidence.push(`No daily bar for ${sessionDate} is available for comparison.`);
0434|   }
0435|   if (pricesUnavailableCode !== undefined) {
0436|     missingEvidence.push(
0437|       `The prices file is unavailable (${pricesUnavailableCode}); `
0438|       + 'no daily price rows could be read for comparison.',
0439|     );
0440|   }
0441|   if (droppedPrices.length > 0) {
0442|     missingEvidence.push(
0443|       sessionCoverageClauses(
0444|         droppedPricesAffecting,
0445|         (rows) => `${rowCount(rows.length, 'daily price')} for this session date ${wasOrWere(rows.length)} dropped before `
0446|           + `the audit (${rows.map(({ entry }) => entry.code).join(', ')}) (${rowList(rows)})`,
0447|         (rows) => `${rowCount(rows.length, 'dropped daily price')} may belong to this session date `
0448|           + `(attribution unknown) and ${wasOrWere(rows.length)} dropped before the audit `
0449|           + `(${rows.map(({ entry }) => entry.code).join(', ')}) (${rowList(rows)})`,
0450|       )
0451|       + '; the daily bar identity is ambiguous or missing.',
0452|     );
0453|   }
0454|   if (regularOnly === undefined && ordered !== undefined) {
0455|     missingEvidence.push('No bars are labelled regular for this session date.');
0456|   }
0457|   if (unknownBars.length > 0) {
0458|     missingEvidence.push(
0459|       `${unknownBars.length} ${unknownBars.length === 1 ? 'bar carries' : 'bars carry'} the unknown session label; `
0460|       + 'the regular-session reconstruction cannot be verified.',
0461|     );
0462|   }
0463|   if (dropped.length > 0) {
0464|     missingEvidence.push(
0465|       sessionCoverageClauses(
0466|         droppedAffecting,
0467|         (rows) => `${rowCount(rows.length, 'intraday')} for this session date ${wasOrWere(rows.length)} dropped before the audit `
0468|           + `(${rows.map(({ entry }) => entry.code).join(', ')}) (${rowList(rows)})`,
0469|         (rows) => `${rowCount(rows.length, 'dropped intraday')} may belong to this session date `
0470|           + `(attribution unknown) and ${wasOrWere(rows.length)} dropped before the audit `
0471|           + `(${rows.map(({ entry }) => entry.code).join(', ')}) (${rowList(rows)})`,
0472|       )
0473|       + (dropped.length === 1
0474|         ? '; its session label and values are unavailable.'
0475|         : '; their session labels and values are unavailable.'),
0476|     );
0477|   }
0478|   if (config.priceBasis === 'UNKNOWN') {
0479|     missingEvidence.push(
0480|       'The price basis is undeclared, so whether the daily and intraday prices share a basis '
0481|       + 'cannot be verified.',
0482|     );
0483|   }
0484|   if (config.volumeBasis === 'UNKNOWN') {
0485|     missingEvidence.push(
0486|       'The volume basis is undeclared, so whether the daily and intraday volumes share a basis '
0487|       + 'cannot be verified.',
0488|     );
0489|   }
0490|   if (missingEvidence.length === 0) {
0491|     missingEvidence.push('Session labels, timestamps, and the daily bar are complete.');
0492|   }
0493| 
0494|   return {
0495|     symbol,
0496|     sessionDate,
0497|     category: 'SESSION',
0498|     code,
0499|     regularOnly,
0500|     allSessions,
0501|     dailyRowRef: daily !== undefined ? { file: daily.sourceFile, row: daily.sourceRow } : undefined,
0502|     unknownBarCount: unknownBars.length,
0503|     unknownRowRefs,
0504|     droppedBarCount: dropped.length,
0505|     droppedRowRefs,
0506|     droppedDailyCount: droppedPrices.length,
0507|     droppedPriceRefs,
0508|     regularMatchesDaily,
0509|     allMatchesDaily,
0510|     fieldComparisons,
0511|     conclusion,
0512|     supportingEvidence,
0513|     counterEvidence,
0514|     alternatives: [
0515|       'Session labels in the source data may be wrong; labels are taken as given.',
0516|       'The daily bar may come from a different vendor or session definition.',
0517|       'The intraday file may be incomplete for this session date.',
0518|     ],
0519|     missingEvidence,
0520|   };
0521| }
0522| 
0523| export function checkSessions(
0524|   prices: readonly PriceRow[],
0525|   intraday: readonly IntradayBar[],
0526|   config: AuditConfig,
0527|   droppedIntraday: readonly DroppedRow[] = [],
0528|   droppedPrices: readonly DroppedRow[] = [],
0529|   unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
0530| ): SessionCheck[] {
0531|   const dailyByKey = new Map<string, PriceRow>();
0532|   for (const row of prices) {
0533|     dailyByKey.set(`${row.symbol}\u0000${row.date}`, row);
0534|   }
0535| 
0536|   interface SessionGroup {
0537|     symbol: string;
0538|     sessionDate: string;
0539|     bars: IntradayBar[];
0540|     dropped: AffectingDroppedRow[];
0541|   }
0542|   const groups = new Map<string, SessionGroup>();
0543|   const groupFor = (symbol: string, sessionDate: string): SessionGroup => {
0544|     const key = `${symbol}\u0000${sessionDate}`;
0545|     const group = groups.get(key) ?? { symbol, sessionDate, bars: [], dropped: [] };
0546|     groups.set(key, group);
0547|     return group;
0548|   };
0549|   for (const bar of intraday) groupFor(bar.symbol, bar.sessionDate).bars.push(bar);
0550| 
0551|   // Dropped intraday rows (R-04) are scoped by the fix-3 per-field
0552|   // reliability contract: a row with reliable symbol+sessionDate is
0553|   // attributed to that session day (a day whose bars were all dropped
0554|   // still gets a check). Otherwise propagation uses whichever fields
0555|   // are reliable (ruling 5): a reliable session date bounds the row
0556|   // to that date's session checks across symbols, a reliable symbol
0557|   // bounds it to that symbol's checks, and a row with neither
0558|   // reliable reaches every check.
0559|   const unattributable: DroppedRow[] = [];
0560|   for (const entry of droppedIntraday) {
0561|     if (entry.reliableSymbol && entry.symbol !== undefined
0562|       && entry.reliableDate && entry.sessionDate !== undefined) {
0563|       groupFor(entry.symbol, entry.sessionDate).dropped.push({ entry, certain: true });
0564|     } else {
0565|       unattributable.push(entry);
0566|     }
0567|   }
0568|   for (const entry of unattributable) {
0569|     for (const group of groups.values()) {
0570|       if (droppedSymbolExcluded(entry, group.symbol)) continue;
0571|       if (entry.reliableDate && entry.sessionDate !== group.sessionDate) continue;
0572|       group.dropped.push({
0573|         entry,
0574|         certain: affectingCertainty(entry, group.symbol, entry.sessionDate === group.sessionDate),
0575|       });
0576|     }
0577|   }
0578| 
0579|   // Fix-3 M-03: dropped daily bars reach the session check of their
0580|   // (symbol, sessionDate), scoped by the same per-field reliability
0581|   // rules as dropped intraday rows. Dropped price rows never create
0582|   // session groups on their own: without intraday bars there is no
0583|   // session reconstruction to judge.
0584|   const affectingPricesFor = (group: SessionGroup): AffectingDroppedRow[] => {
0585|     const affecting: AffectingDroppedRow[] = [];
0586|     for (const entry of droppedPrices) {
0587|       if (droppedSymbolExcluded(entry, group.symbol)) continue;
0588|       if (entry.reliableDate && entry.date !== group.sessionDate) continue;
0589|       affecting.push({
0590|         entry,
0591|         certain: affectingCertainty(entry, group.symbol, entry.date === group.sessionDate),
0592|       });
0593|     }
0594|     return affecting;
0595|   };
0596| 
0597|   return [...groups.values()]
0598|     .sort((a, b) => compareText(a.symbol, b.symbol) || compareText(a.sessionDate, b.sessionDate))
0599|     .map((group) => buildCheck(
0600|       group.symbol,
0601|       group.sessionDate,
0602|       group.bars,
0603|       dailyByKey.get(`${group.symbol}\u0000${group.sessionDate}`),
0604|       config,
0605|       group.dropped,
0606|       affectingPricesFor(group),
0607|       unavailableFiles.prices,
0608|     ));
0609| }
````

## src/core/split-audit.ts (part 1/2)
SHA-256: ceb152ab0c53691958884154ac1bf71a87620525e729ac08b3d0a0f6d81d7f21
Bytes: 66218
Lines: 1438
Part: 1/2, lines 1-1381

````text
0001| import Decimal from 'decimal.js';
0002| import {
0003|   decimalFromBigInt, decimalToString, logResidual, medianDecimal, ratioOrUndefined,
0004|   relativeResidual, withinRelativeTolerance,
0005| } from './decimal';
0006| import {
0007|   CANDIDATE_SPLIT_RATIOS,
0008|   affectingCertainty, droppedCoverageText, droppedRowIdentity, droppedSymbolExcluded,
0009|   type AffectingDroppedRow,
0010|   type AuditConfig, type AuditStatus, type CorporateAction, type DroppedRow, type EvidenceItem,
0011|   type PriceBasis, type PriceRow, type RowRef,
0012| } from './types';
0013| 
0014| export const SPLIT_WINDOW_SIZE = 5;
0015| 
0016| export interface SplitFactor {
0017|   num: bigint;
0018|   den: bigint;
0019|   ratio: Decimal;
0020|   priceFactor: Decimal;
0021|   volumeFactor: Decimal;
0022| }
0023| 
0024| export function splitFactor(num: bigint, den: bigint): SplitFactor {
0025|   const ratio = decimalFromBigInt(num).div(decimalFromBigInt(den));
0026|   return { num, den, ratio, priceFactor: new Decimal(1).div(ratio), volumeFactor: ratio };
0027| }
0028| 
0029| export function cumulativeSplitFactors(
0030|   factors: readonly SplitFactor[],
0031| ): { priceFactor: Decimal; volumeFactor: Decimal } {
0032|   let priceFactor = new Decimal(1);
0033|   let volumeFactor = new Decimal(1);
0034|   for (const factor of factors) {
0035|     priceFactor = priceFactor.mul(factor.priceFactor);
0036|     volumeFactor = volumeFactor.mul(factor.volumeFactor);
0037|   }
0038|   return { priceFactor, volumeFactor };
0039| }
0040| 
0041| function compareText(a: string, b: string): number {
0042|   if (a < b) return -1;
0043|   return a === b ? 0 : 1;
0044| }
0045| 
0046| function comparePriceRows(a: PriceRow, b: PriceRow): number {
0047|   return compareText(a.date, b.date) || a.sourceRow - b.sourceRow;
0048| }
0049| 
0050| interface WindowBounds {
0051|   /** Previous split ex-date for the symbol: the pre window stops there (R-01). */
0052|   prevExDate?: string;
0053|   /** Next split ex-date for the symbol: the post window stops there (R-01). */
0054|   nextExDate?: string;
0055| }
0056| 
0057| function firstIndexOnOrAfter(rows: readonly PriceRow[], date: string): number {
0058|   let start = 0;
0059|   let end = rows.length;
0060|   while (start < end) {
0061|     const middle = Math.floor((start + end) / 2);
0062|     const row = rows[middle];
0063|     if (row !== undefined && row.date < date) start = middle + 1;
0064|     else end = middle;
0065|   }
0066|   return start;
0067| }
0068| 
0069| function sortedPriceWindows(
0070|   rows: readonly PriceRow[], exDate: string, bounds: WindowBounds = {},
0071| ): { pre: PriceRow[]; post: PriceRow[] } {
0072|   // Find the first row on or after the ex-date so each event only slices its
0073|   // own window. Neighboring split ex-dates bound the windows (R-01): rows
0074|   // from another split's segment never enter this event's medians, so two
0075|   // correct adjacent splits cannot contaminate each other.
0076|   const start = firstIndexOnOrAfter(rows, exDate);
0077|   const preFloor = bounds.prevExDate !== undefined ? firstIndexOnOrAfter(rows, bounds.prevExDate) : 0;
0078|   const postCeiling = bounds.nextExDate !== undefined ? firstIndexOnOrAfter(rows, bounds.nextExDate) : rows.length;
0079|   return {
0080|     pre: rows.slice(Math.max(preFloor, start - SPLIT_WINDOW_SIZE), start),
0081|     post: rows.slice(start, Math.min(postCeiling, start + SPLIT_WINDOW_SIZE)),
0082|   };
0083| }
0084| 
0085| export function priceWindows(rows: readonly PriceRow[], exDate: string): { pre: PriceRow[]; post: PriceRow[] } {
0086|   return sortedPriceWindows([...rows].sort(comparePriceRows), exDate);
0087| }
0088| 
0089| export interface SplitSideCheck {
0090|   basis: PriceBasis;
0091|   expectedRatio?: Decimal;
0092|   observedRatio?: Decimal;
0093|   relativeResidual?: Decimal;
0094|   supported?: boolean;
0095| }
0096| 
0097| export interface SplitEventCheck {
0098|   symbol: string;
0099|   exDate: string;
0100|   actionRef: RowRef;
0101|   factor: SplitFactor;
0102|   preRowRefs: RowRef[];
0103|   postRowRefs: RowRef[];
0104|   windowStartDate?: string;
0105|   windowEndDate?: string;
0106|   /** Dropped rows falling inside the judged window (fix-2 N-13/N-14/N-15). */
0107|   droppedRowRefs: RowRef[];
0108|   preMedianClose?: Decimal;
0109|   postMedianClose?: Decimal;
0110|   preMedianVolume?: Decimal;
0111|   postMedianVolume?: Decimal;
0112|   price: SplitSideCheck;
0113|   priceCurrencyBasisProven: boolean;
0114|   commonCurrencyBasisAssumed: boolean;
0115|   volume: SplitSideCheck;
0116|   expectedPostClose?: Decimal;
0117|   conclusion: AuditStatus;
0118|   supportingEvidence: EvidenceItem[];
0119|   counterEvidence: EvidenceItem[];
0120|   alternatives: string[];
0121|   missingEvidence: string[];
0122| }
0123| 
0124| type ValidSplitAction = CorporateAction & { splitNum: bigint; splitDen: bigint };
0125| 
0126| function isValidSplitAction(action: CorporateAction): action is ValidSplitAction {
0127|   const { actionType, splitNum, splitDen } = action;
0128|   if (splitNum === undefined || splitDen === undefined || splitNum <= 0n || splitDen <= 0n) return false;
0129|   return (actionType === 'stock_split' && splitNum > splitDen)
0130|     || (actionType === 'reverse_split' && splitNum < splitDen);
0131| }
0132| 
0133| function rowRef(row: PriceRow | CorporateAction): RowRef {
0134|   return { file: row.sourceFile, row: row.sourceRow };
0135| }
0136| 
0137| function unprovenWindowCurrencyEvidence(
0138|   rows: readonly PriceRow[], formulaId: string,
0139|   droppedConflict: readonly AffectingDroppedRow[] = [],
0140| ): EvidenceItem | undefined {
0141|   const currencies = new Set(rows.flatMap((row) => row.currency === undefined ? [] : [row.currency]));
0142|   const undeclared = rows.filter((row) => row.currency === undefined);
0143|   const usableUnproven = currencies.size > 0 && !(currencies.size === 1 && undeclared.length === 0);
0144|   if (!usableUnproven && droppedConflict.length === 0) return undefined;
0145| 
0146|   const conflicts = currencies.size > 1 ? rows.filter((row) => row.currency !== undefined) : [];
0147|   const usableRows = usableUnproven ? [...undeclared, ...conflicts] : [];
0148|   const usableObserved = usableRows.map((row) =>
0149|     `${row.sourceFile}:${row.sourceRow} (${row.currency ?? 'undeclared'})`).join(', ');
0150|   const droppedObserved = droppedConflict.map(({ entry }) =>
0151|     `${entry.file}:${entry.row} (dropped before the audit: CURRENCY_CONFLICT)`).join(', ');
0152|   const observed = [usableObserved, droppedObserved].filter((part) => part !== '').join(', ');
0153|   const explanationParts: string[] = [];
0154|   if (usableUnproven) {
0155|     explanationParts.push(
0156|       `The window price currency basis is unproven for ${usableObserved}, `
0157|       + 'so the window price ratios that use these rows cannot be judged.',
0158|     );
0159|   }
0160|   if (droppedConflict.length > 0) {
0161|     // Fix-9 F-01 (Worker channel): a price row inside the window that
0162|     // validation dropped for a currency conflict declared a different
0163|     // currency than the surviving rows, so the basis across the event
0164|     // cannot be proven from the survivors alone.
0165|     const single = droppedConflict.length === 1;
0166|     explanationParts.push(
0167|       `${single ? 'A price row' : 'Price rows'} inside the window ${single ? 'was' : 'were'} `
0168|       + `dropped before the audit for a currency conflict (${droppedObserved}), `
0169|       + 'so the window price currency basis cannot be proven.',
0170|     );
0171|   }
0172|   return {
0173|     formulaId,
0174|     observed,
0175|     rowRefs: [
0176|       ...usableRows.map(rowRef),
0177|       ...droppedConflict.map(({ entry }) => ({ file: entry.file, row: entry.row })),
0178|     ],
0179|     explanation: explanationParts.join(' '),
0180|   };
0181| }
0182| 
0183| /**
0184|  * Fix-9 F-01: certain price rows dropped inside the window for a
0185|  * currency conflict join the currency gate set. The surviving rows'
0186|  * shared currency does not prove the basis across a row that declared
0187|  * a different currency and was dropped for exactly that conflict.
0188|  */
0189| function droppedCurrencyConflictRows(
0190|   dropped: readonly AffectingDroppedRow[],
0191| ): AffectingDroppedRow[] {
0192|   return dropped.filter(({ entry, certain }) =>
0193|     certain && entry.role === 'prices' && entry.code === 'CURRENCY_CONFLICT');
0194| }
0195| 
0196| function checkSide(
0197|   basis: PriceBasis, splitRatio: Decimal, numerator: Decimal | undefined,
0198|   denominator: Decimal | undefined, tolerancePct: number,
0199| ): SplitSideCheck {
0200|   const side: SplitSideCheck = { basis };
0201|   if (basis === 'UNADJUSTED') side.expectedRatio = splitRatio;
0202|   if (basis === 'SPLIT_ADJUSTED') side.expectedRatio = new Decimal(1);
0203|   if (numerator !== undefined && denominator !== undefined) {
0204|     const observedRatio = ratioOrUndefined(numerator, denominator);
0205|     if (observedRatio !== undefined) side.observedRatio = observedRatio;
0206|   }
0207|   const { observedRatio, expectedRatio } = side;
0208|   if (observedRatio !== undefined && expectedRatio !== undefined) {
0209|     side.relativeResidual = relativeResidual(observedRatio, expectedRatio);
0210|     side.supported = withinRelativeTolerance(observedRatio, expectedRatio, tolerancePct);
0211|   }
0212|   return side;
0213| }
0214| 
0215| /**
0216|  * R-07 confirmation standard (separation condition accepted by the
0217|  * fix-2 N-08 ruling): a median-ratio deviation is heuristic evidence
0218|  * (Book §6.1: market movement is not a mathematical identity), so it
0219|  * confirms an inconsistency only when the observed ratio matches a
0220|  * different concrete factor — another frozen candidate, or 1.0 (no
0221|  * split effect) — within tolerance, refutes the recorded factor beyond
0222|  * tolerance, and the alternative candidate is itself separated from
0223|  * the recorded factor beyond tolerance. The separation condition
0224|  * matters: when the candidate and the recorded factor are within
0225|  * tolerance of each other, an observation matching the candidate
0226|  * cannot deterministically distinguish "candidate factor" from
0227|  * "recorded factor plus market drift", so it stays SUSPECTED_ANOMALY.
0228|  * A deviation matching no concrete alternative also stays
0229|  * SUSPECTED_ANOMALY.
0230|  */
0231| function matchedAlternativeCandidate(
0232|   observed: Decimal, expected: Decimal, tolerancePct: number,
0233| ): Decimal | undefined {
0234|   const candidates = [
0235|     ...CANDIDATE_SPLIT_RATIOS.map(({ num, den }) => splitFactor(num, den).ratio),
0236|     new Decimal(1),
0237|   ];
0238|   return candidates.find((candidate) =>
0239|     withinRelativeTolerance(observed, candidate, tolerancePct)
0240|     && !withinRelativeTolerance(candidate, expected, tolerancePct));
0241| }
0242| 
0243| const CASH_ACTION_TYPES = new Set([
0244|   'cash_dividend', 'capital_gain_distribution', 'return_of_capital', 'unknown_cash_distribution',
0245| ]);
0246| 
0247| /**
0248|  * Fix-2 dropped-row downgrade (downgrade only, never upgrade): a check
0249|  * whose judged window or interval lost input rows cannot stay CONSISTENT
0250|  * (input is not sufficient) and cannot stay CONFIRMED (the deviation may
0251|  * be an artifact of the missing rows).
0252|  */
0253| export function downgradeForDroppedRows(status: AuditStatus): AuditStatus {
0254|   if (status === 'CONSISTENT') return 'INDETERMINATE';
0255|   if (status === 'CONFIRMED_INCONSISTENCY') return 'SUSPECTED_ANOMALY';
0256|   return status;
0257| }
0258| 
0259| /**
0260|  * Whether a dropped row dated `date` would have fallen inside the judged
0261|  * window: within the isolation bounds, and not displaced by a full
0262|  * window on its side (a full pre window of 5 rows already excludes
0263|  * earlier dates; a short window would have included them).
0264|  */
0265| function windowCoversDate(
0266|   pre: readonly PriceRow[],
0267|   post: readonly PriceRow[],
0268|   date: string,
0269|   lowerInclusive?: string,
0270|   upperExclusive?: string,
0271| ): boolean {
0272|   if (lowerInclusive !== undefined && date < lowerInclusive) return false;
0273|   if (upperExclusive !== undefined && date >= upperExclusive) return false;
0274|   if (pre.length >= SPLIT_WINDOW_SIZE && date < pre[0]!.date) return false;
0275|   if (post.length >= SPLIT_WINDOW_SIZE && date > post[post.length - 1]!.date) return false;
0276|   return true;
0277| }
0278| 
0279| /**
0280|  * Dropped rows bearing on one split window (fix-2, scoped by the
0281|  * fix-3 per-field reliability contract): price rows dated inside the
0282|  * window (N-15), dropped split records whose ex-date the window
0283|  * covers (N-13), and dropped action rows of unrecognized or
0284|  * unreliable type (N-14 — possibly splits; the window-coverage test
0285|  * includes the same-exDate case). Reliably-known cash rows cannot
0286|  * affect a split factor and are excluded. Scoping uses reliable
0287|  * fields only: a reliable symbol different from the check's excludes
0288|  * the row, a reliable date outside the window excludes it, and an
0289|  * unreliable field is treated as unknown (the row may belong to the
0290|  * window). Each result records whether attribution to this window is
0291|  * certain, for evidence wording (fix-3 ruling 5).
0292|  */
0293| function affectingDroppedRows(
0294|   symbol: string,
0295|   pre: readonly PriceRow[],
0296|   post: readonly PriceRow[],
0297|   bounds: WindowBounds,
0298|   droppedPrices: readonly DroppedRow[],
0299|   droppedActions: readonly DroppedRow[],
0300| ): AffectingDroppedRow[] {
0301|   const affecting: AffectingDroppedRow[] = [];
0302|   for (const entry of droppedPrices) {
0303|     if (droppedSymbolExcluded(entry, symbol)) continue;
0304|     const inScope = entry.reliableDate && entry.date !== undefined
0305|       ? windowCoversDate(pre, post, entry.date, bounds.prevExDate, bounds.nextExDate)
0306|       : undefined;
0307|     if (inScope === false) continue;
0308|     affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
0309|   }
0310|   for (const entry of droppedActions) {
0311|     // Reliably-known cash rows cannot affect a split factor; split
0312|     // records and rows whose type is unrecognized or unreliable
0313|     // (possibly splits) can.
0314|     if (entry.reliableActionType && entry.actionType !== undefined
0315|       && CASH_ACTION_TYPES.has(entry.actionType)) continue;
0316|     if (droppedSymbolExcluded(entry, symbol)) continue;
0317|     const inScope = entry.reliableDate && entry.exDate !== undefined
0318|       ? windowCoversDate(pre, post, entry.exDate, bounds.prevExDate, bounds.nextExDate)
0319|       : undefined;
0320|     if (inScope === false) continue;
0321|     affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
0322|   }
0323|   return affecting;
0324| }
0325| 
0326| type GapDroppedPrice =
0327|   | { date: string; identity: string; certain: true }
0328|   | { identity: string; certain: false };
0329| 
0330| function gapDroppedPriceRows(
0331|   dropped: readonly AffectingDroppedRow[], start: string, end: string, includeStart = true,
0332| ) {
0333|   if (end <= start) return { definite: [], possible: [] };
0334|   const definite: (Extract<GapDroppedPrice, { certain: true }> & { entry: DroppedRow })[] = [];
0335|   const possible: (Extract<GapDroppedPrice, { certain: false }> & { entry: DroppedRow })[] = [];
0336|   for (const { entry, certain } of dropped) {
0337|     if (entry.role !== 'prices') continue;
0338|     const date = entry.date;
0339|     const identity = droppedRowIdentity(entry);
0340|     if (!entry.reliableDate) {
0341|       possible.push({ entry, identity, certain: false });
0342|     } else if (date !== undefined && (date > start || (includeStart && date === start)) && date < end) {
0343|       if (certain) definite.push({ entry, date, identity, certain: true });
0344|       else possible.push({ entry, identity, certain: false });
0345|     }
0346|   }
0347|   return { definite, possible };
0348| }
0349| 
0350| export function droppedPriceGapText(
0351|   rows: readonly GapDroppedPrice[], between = 'between the ex-date and that row',
0352| ): string {
0353|   const definite = rows.filter((row) => row.certain).sort((a, b) => compareText(a.date, b.date));
0354|   const possible = rows.filter((row) => !row.certain);
0355|   const clauses: string[] = [];
0356|   if (definite.length > 0) {
0357|     clauses.push(
0358|       `dropped price data dated ${definite.map(({ date }) => date).join(', ')} `
0359|       + `(${definite.map(({ identity }) => identity).join(', ')}) `
0360|       + `${definite.length === 1 ? 'falls' : 'fall'} ${between}`,
0361|     );
0362|   }
0363|   if (possible.length > 0) {
0364|     clauses.push(
0365|       `dropped price data with unknown attribution (${possible.map(({ identity }) => identity).join(', ')}) `
0366|       + `may fall ${between}`,
0367|     );
0368|   }
0369|   return clauses.join(', and ');
0370| }
0371| 
0372| function droppedEvidenceText(dropped: readonly AffectingDroppedRow[]): string {
0373|   return dropped.map(({ entry }) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; ');
0374| }
0375| 
0376| /**
0377|  * Fix-3 ruling 5 wording, per-row by fix-4 K-05: certain coverage is
0378|  * stated as falling in the scope; coverage that rests on an
0379|  * unreliable attribution field is stated as possibly falling in it,
0380|  * never as certain; a mixed set states both, each tied to its rows.
0381|  */
0382| function windowCoverageText(dropped: readonly AffectingDroppedRow[]): string {
0383|   // Fix-8 G-07 same-family: the certain-coverage verb agrees with
0384|   // the dropped set's actual count, as in the distribution templates.
0385|   return droppedCoverageText(
0386|     dropped,
0387|     dropped.length === 1 ? 'falls in the judged window' : 'fall in the judged window',
0388|     'may fall in the judged window (attribution unknown)',
0389|   );
0390| }
0391| 
0392| function droppedWindowEvidence(
0393|   dropped: readonly AffectingDroppedRow[], rowRefs: RowRef[], hasMedians: boolean,
0394| ): { evidence: EvidenceItem; missing: string } {
0395|   const prices = dropped.filter(({ entry }) => entry.role === 'prices');
0396|   const actions = dropped.filter(({ entry }) => entry.role === 'actions');
0397|   const single = dropped.length === 1;
0398|   const coverage = `${dropped.length} dropped ${single ? 'row' : 'rows'} ${windowCoverageText(dropped)}`;
0399|   const explanation: string[] = [`${coverage}.`];
0400|   const missing: string[] = [
0401|     `${coverage} and ${single ? 'was' : 'were'} dropped before the audit (${dropped.map(({ entry }) => entry.code).join(', ')}).`,
0402|   ];
0403|   if (prices.length > 0) {
0404|     const certain = prices.some((row) => row.certain);
0405|     const priceInput = certain ? 'The window price input is incomplete.' : 'The window price input may be incomplete.';
0406|     explanation.push(hasMedians
0407|       ? certain
0408|         ? 'The dropped price input means the window medians were computed from incomplete input.'
0409|         : 'The dropped price input means the window medians may rest on incomplete input.'
0410|       : priceInput);
0411|     missing.push(priceInput);
0412|   }
0413|   if (actions.length > 0) {
0414|     const actionInput = actions.some((row) => row.certain)
0415|       ? 'The corporate-action input for the window is incomplete.'
0416|       : 'The corporate-action input for the window may be incomplete.';
0417|     explanation.push(actionInput);
0418|     missing.push(actionInput);
0419|   }
0420|   return {
0421|     evidence: {
0422|       formulaId: 'SPLIT.DROPPED_ROWS',
0423|       observed: droppedEvidenceText(dropped),
0424|       rowRefs,
0425|       explanation: explanation.join(' '),
0426|     },
0427|     missing: missing.join(' '),
0428|   };
0429| }
0430| 
0431| function splitConclusion(price: SplitSideCheck, volume: SplitSideCheck, priceTolerancePct: number): AuditStatus {
0432|   // Price support requires usable windows and proven price and currency bases.
0433|   if (price.supported === undefined) return 'INDETERMINATE';
0434|   if (!price.supported) {
0435|     const { observedRatio, expectedRatio } = price;
0436|     if (observedRatio !== undefined && expectedRatio !== undefined
0437|       && matchedAlternativeCandidate(observedRatio, expectedRatio, priceTolerancePct) !== undefined) {
0438|       return 'CONFIRMED_INCONSISTENCY';
0439|     }
0440|     return 'SUSPECTED_ANOMALY';
0441|   }
0442|   // Plan §0.5: an unknown volume basis (or an uncomputable volume ratio) must
0443|   // never be reported as CONSISTENT, even when the price factor checks out.
0444|   if (volume.supported === undefined) return 'INDETERMINATE';
0445|   if (volume.supported === false) return 'SUSPECTED_ANOMALY';
0446|   return 'CONSISTENT';
0447| }
0448| 
0449| function addSideEvidence(
0450|   label: 'price' | 'volume', side: SplitSideCheck, rowRefs: RowRef[],
0451|   supportingEvidence: EvidenceItem[], counterEvidence: EvidenceItem[],
0452| ): void {
0453|   const { observedRatio, expectedRatio, supported } = side;
0454|   // R-13: under an UNKNOWN basis there is no expected ratio to judge
0455|   // against, but the observed ratio and the price rows it came from are
0456|   // still evidence (Book §6.2: UNKNOWN reports the observed change).
0457|   if (observedRatio !== undefined && (expectedRatio === undefined || supported === undefined)) {
0458|     supportingEvidence.push({
0459|       formulaId: label === 'price' ? 'SPLIT.PRICE_OBSERVED' : 'SPLIT.VOLUME_OBSERVED',
0460|       observed: decimalToString(observedRatio),
0461|       rowRefs,
0462|       explanation:
0463|         `The observed median ${label} ratio across the split window; the ${label} basis is `
0464|         + 'undeclared, so no expected factor can be judged against it.',
0465|     });
0466|     return;
0467|   }
0468|   if (observedRatio === undefined || expectedRatio === undefined || supported === undefined) return;
0469|   const evidence = {
0470|     formulaId: label === 'price' ? 'SPLIT.PRICE_FACTOR' : 'SPLIT.VOLUME_FACTOR',
0471|     observed: decimalToString(observedRatio),
0472|     expected: decimalToString(expectedRatio),
0473|     rowRefs,
0474|     explanation: supported
0475|       ? `The median ${label} ratio is within tolerance for the declared ${side.basis} basis.`
0476|       : `The median ${label} ratio falls outside tolerance for the declared ${side.basis} basis.`,
0477|   };
0478|   (supported ? supportingEvidence : counterEvidence).push(evidence);
0479| }
0480| 
0481| export function splitWindowCompletenessText(commonCurrencyBasisAssumed: boolean): string {
0482|   return commonCurrencyBasisAssumed
0483|     ? 'The window and basis declarations are complete apart from currency declarations: '
0484|       + 'no currency is declared for the window price rows, so this check assumes a common currency basis.'
0485|     : 'The window and basis declarations are complete.';
0486| }
0487| 
0488| function checkSplitWindow(
0489|   { pre, post }: ReturnType<typeof priceWindows>, action: ValidSplitAction, config: AuditConfig,
0490|   dropped: readonly AffectingDroppedRow[] = [],
0491|   pricesUnavailableCode?: string,
0492| ): SplitEventCheck {
0493|   const { symbol, exDate, splitNum, splitDen } = action;
0494|   const factor = splitFactor(splitNum, splitDen);
0495|   const actionRef = rowRef(action);
0496|   const preRowRefs = pre.map(rowRef);
0497|   const postRowRefs = post.map(rowRef);
0498|   const windowRows = [...pre, ...post];
0499|   const currencyEvidence = unprovenWindowCurrencyEvidence(
0500|     windowRows, 'SPLIT.CURRENCY_BASIS_UNPROVEN', droppedCurrencyConflictRows(dropped),
0501|   );
0502|   const priceCurrencyBasisProven = currencyEvidence === undefined;
0503|   const preMedianClose = priceCurrencyBasisProven ? medianDecimal(pre.map((row) => row.close)) : undefined;
0504|   const postMedianClose = priceCurrencyBasisProven ? medianDecimal(post.map((row) => row.close)) : undefined;
0505|   const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
0506|   const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
0507|   const priceNumerator = preMedianClose?.isZero() ? undefined : preMedianClose;
0508|   const price = priceCurrencyBasisProven
0509|     ? checkSide(config.priceBasis, factor.ratio, priceNumerator, postMedianClose, config.priceTolerancePct)
0510|     : { basis: config.priceBasis };
0511|   const volume = checkSide(
0512|     config.volumeBasis, factor.ratio, postMedianVolume, preMedianVolume, config.volumeSupportTolerancePct,
0513|   );
0514| 
0515|   let expectedPostClose: Decimal | undefined;
0516|   if (preMedianClose !== undefined && !preMedianClose.isZero()) {
0517|     if (price.basis === 'UNADJUSTED') expectedPostClose = preMedianClose.div(factor.ratio);
0518|     if (price.basis === 'SPLIT_ADJUSTED') expectedPostClose = preMedianClose;
0519|   }
0520|   const commonCurrencyBasisAssumed = preMedianClose !== undefined
0521|     && (postMedianClose !== undefined || expectedPostClose !== undefined)
0522|     && windowRows.every((row) => row.currency === undefined);
0523| 
0524|   const actionRecordRefs = [actionRef];
0525|   const firstPost = post[0];
0526|   let firstPostEvidence = '';
0527|   if (firstPost !== undefined) {
0528|     const { definite, possible } = gapDroppedPriceRows(dropped, exDate, firstPost.date);
0529|     const gapRows = [...definite, ...possible];
0530|     if (gapRows.length === 0) {
0531|       firstPostEvidence = ` The first trading day on or after the ex-date in the price data is ${firstPost.date}.`;
0532|     } else {
0533|       const gapText = droppedPriceGapText(gapRows);
0534|       firstPostEvidence = ` The first surviving usable price row on or after the ex-date is ${firstPost.date}. `
0535|         + gapText.charAt(0).toUpperCase() + gapText.slice(1)
0536|         + ', so the first trading day in the supplied price data cannot be proven from the surviving rows.';
0537|       actionRecordRefs.push(...gapRows.map(({ entry }) => ({ file: entry.file, row: entry.row })));
0538|     }
0539|   }
0540|   const supportingEvidence: EvidenceItem[] = [{
0541|     formulaId: 'SPLIT.ACTION_RECORD',
0542|     observed: `${splitNum}:${splitDen}`,
0543|     rowRefs: actionRecordRefs,
0544|     explanation:
0545|       `The corporate action record declares a ${action.actionType} ex-date ${exDate}.`
0546|       + firstPostEvidence,
0547|   }];
0548|   const counterEvidence: EvidenceItem[] = [];
0549|   const windowRefs = [...preRowRefs, ...postRowRefs];
0550|   addSideEvidence('price', price, windowRefs, supportingEvidence, counterEvidence);
0551|   addSideEvidence('volume', volume, windowRefs, supportingEvidence, counterEvidence);
0552|   if (price.supported === false && price.observedRatio !== undefined && price.expectedRatio !== undefined) {
0553|     const alternative = matchedAlternativeCandidate(
0554|       price.observedRatio, price.expectedRatio, config.priceTolerancePct,
0555|     );
0556|     counterEvidence.push(alternative !== undefined
0557|       ? {
0558|         formulaId: 'SPLIT.ALTERNATIVE_FACTOR_MATCH',
0559|         observed: decimalToString(price.observedRatio),
0560|         expected: decimalToString(alternative),
0561|         rowRefs: windowRefs,
0562|         explanation:
0563|           `The observed price ratio matches the alternative factor ${decimalToString(alternative)} `
0564|           + `within tolerance while refuting the recorded factor ${decimalToString(price.expectedRatio)}; `
0565|           + 'the data deterministically follow a different concrete factor than the record declares.',
0566|       }
0567|       : {
0568|         formulaId: 'SPLIT.PRICE_DEVIATION_UNCONFIRMED',
0569|         observed: decimalToString(price.observedRatio),
0570|         expected: decimalToString(price.expectedRatio),
0571|         rowRefs: windowRefs,
0572|         explanation:
0573|           'The median price ratio deviates from the recorded factor but matches no other concrete '
0574|           + 'candidate factor (including 1.0, no split effect); market movement inside the window '
0575|           + 'can produce such a deviation, so it is suspected, not confirmed.',
0576|       });
0577|   }
0578|   const droppedRowRefs = dropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
0579|   const missingEvidence: string[] = [];
0580|   if (currencyEvidence !== undefined) {
0581|     counterEvidence.push(currencyEvidence);
0582|     missingEvidence.push(currencyEvidence.explanation);
0583|   }
0584|   if (dropped.length > 0) {
0585|     const { evidence, missing } = droppedWindowEvidence(dropped, droppedRowRefs, pre.length + post.length > 0);
0586|     counterEvidence.push(evidence);
0587|     missingEvidence.push(missing);
0588|   }
0589|   if (counterEvidence.length === 0) {
0590|     counterEvidence.push({
0591|       formulaId: 'SPLIT.COUNTER_EVIDENCE_SCAN', observed: 'none', rowRefs: [actionRef],
0592|       explanation: 'The available factor comparisons yielded no counter-evidence.',
0593|     });
0594|   }
0595| 
0596|   if (pre.length === 0 || post.length === 0) {
0597|     missingEvidence.push('The price window needs rows both before and on or after the ex-date.');
0598|   }
0599|   if (pricesUnavailableCode !== undefined) {
0600|     missingEvidence.push(
0601|       `The prices file is unavailable (${pricesUnavailableCode}); `
0602|       + 'no usable price rows could be read for the window.',
0603|     );
0604|   }
0605|   if (price.basis === 'UNKNOWN') missingEvidence.push('The price basis is undeclared.');
0606|   if (preMedianClose?.isZero()) {
0607|     missingEvidence.push('A zero pre-split median close is not a usable price observation, so the price ratio cannot be judged.');
0608|   }
0609|   if (postMedianClose?.isZero()) {
0610|     missingEvidence.push('A zero post-split median close is not a usable price observation, so the price ratio cannot be judged.');
0611|   }
0612|   if (volume.basis === 'UNKNOWN') {
0613|     missingEvidence.push('The undeclared volume basis prevents checking the volume factor.');
0614|   }
0615|   if (preMedianVolume?.isZero()) {
0616|     missingEvidence.push('A zero pre-split median volume prevents computing the volume ratio.');
0617|   }
0618|   if (missingEvidence.length === 0) missingEvidence.push(splitWindowCompletenessText(commonCurrencyBasisAssumed));
0619| 
0620|   const baseConclusion = splitConclusion(price, volume, config.priceTolerancePct);
0621|   return {
0622|     symbol, exDate, actionRef, factor, preRowRefs, postRowRefs, droppedRowRefs,
0623|     ...(pre.length > 0 && post.length > 0 ? {
0624|       windowStartDate: pre[0]!.date,
0625|       windowEndDate: post[post.length - 1]!.date,
0626|     } : {}),
0627|     preMedianClose, postMedianClose, preMedianVolume, postMedianVolume,
0628|     price, priceCurrencyBasisProven, commonCurrencyBasisAssumed, volume, expectedPostClose,
0629|     conclusion: dropped.length > 0 ? downgradeForDroppedRows(baseConclusion) : baseConclusion,
0630|     supportingEvidence, counterEvidence,
0631|     alternatives: ['Market price movement or trading activity during the window can affect the median ratios.'],
0632|     missingEvidence,
0633|   };
0634| }
0635| 
0636| export function checkSplitEvent(
0637|   prices: readonly PriceRow[], action: CorporateAction, config: AuditConfig,
0638|   droppedPrices: readonly DroppedRow[] = [],
0639|   droppedActions: readonly DroppedRow[] = [],
0640| ): SplitEventCheck {
0641|   if (!isValidSplitAction(action)) throw new RangeError('The action must declare a valid stock or reverse split ratio.');
0642|   const window = priceWindows(prices.filter((row) => row.symbol === action.symbol), action.exDate);
0643|   return checkSplitWindow(
0644|     window, action, config,
0645|     affectingDroppedRows(action.symbol, window.pre, window.post, {}, droppedPrices, droppedActions),
0646|   );
0647| }
0648| 
0649| export function checkSplitEvents(
0650|   prices: readonly PriceRow[], actions: readonly CorporateAction[], config: AuditConfig,
0651|   droppedPrices: readonly DroppedRow[] = [],
0652|   droppedActions: readonly DroppedRow[] = [],
0653|   unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
0654| ): SplitEventCheck[] {
0655|   const splitActions = actions.filter(isValidSplitAction).sort((a, b) =>
0656|     compareText(a.symbol, b.symbol) || compareText(a.exDate, b.exDate) || a.sourceRow - b.sourceRow,
0657|   );
0658|   const pricesBySymbol = new Map<string, PriceRow[]>();
0659|   for (const { symbol } of splitActions) pricesBySymbol.set(symbol, []);
0660|   for (const row of prices) pricesBySymbol.get(row.symbol)?.push(row);
0661|   for (const rows of pricesBySymbol.values()) rows.sort(comparePriceRows);
0662| 
0663|   const exDatesBySymbol = new Map<string, string[]>();
0664|   for (const action of splitActions) {
0665|     const dates = exDatesBySymbol.get(action.symbol) ?? [];
0666|     if (!dates.includes(action.exDate)) dates.push(action.exDate);
0667|     exDatesBySymbol.set(action.symbol, dates);
0668|   }
0669| 
0670|   return splitActions.map((action) => {
0671|     const dates = exDatesBySymbol.get(action.symbol) ?? [];
0672|     const position = dates.indexOf(action.exDate);
0673|     const bounds: WindowBounds = {
0674|       prevExDate: position > 0 ? dates[position - 1] : undefined,
0675|       nextExDate: position >= 0 && position < dates.length - 1 ? dates[position + 1] : undefined,
0676|     };
0677|     const window = sortedPriceWindows(pricesBySymbol.get(action.symbol) ?? [], action.exDate, bounds);
0678|     return checkSplitWindow(
0679|       window,
0680|       action,
0681|       config,
0682|       affectingDroppedRows(action.symbol, window.pre, window.post, bounds, droppedPrices, droppedActions),
0683|       unavailableFiles.prices,
0684|     );
0685|   });
0686| }
0687| 
0688| // --- T006: split-like hypotheses -------------------------------------------
0689| // Book §6.2: a split-like jump is scored from window medians, volume is only
0690| // weak corroboration, and without an explicit action record the conclusion
0691| // can never exceed SUSPECTED_ANOMALY.
0692| 
0693| export interface SplitCandidateSelection {
0694|   factor: SplitFactor;
0695|   logResidual: Decimal;
0696|   relativeResidual: Decimal;
0697| }
0698| 
0699| /**
0700|  * Picks the frozen candidate ratio closest to the observed price ratio in
0701|  * log space. Exact ties keep the earlier entry of CANDIDATE_SPLIT_RATIOS.
0702|  */
0703| export function selectSplitCandidate(priceRatio: Decimal): SplitCandidateSelection {
0704|   let best: SplitCandidateSelection | undefined;
0705|   for (const { num, den } of CANDIDATE_SPLIT_RATIOS) {
0706|     const factor = splitFactor(num, den);
0707|     const residual = logResidual(priceRatio, factor.ratio);
0708|     if (best === undefined || residual.lt(best.logResidual)) {
0709|       best = {
0710|         factor,
0711|         logResidual: residual,
0712|         relativeResidual: relativeResidual(priceRatio, factor.ratio),
0713|       };
0714|     }
0715|   }
0716|   // CANDIDATE_SPLIT_RATIOS is frozen non-empty, so a selection always exists.
0717|   return best!;
0718| }
0719| 
0720| function legIsSplitLike(ratio: Decimal, tolerancePct: number): boolean {
0721|   const candidate = selectSplitCandidate(ratio);
0722|   // R13 B-01 requires the same configured tolerance as other split matches
0723|   // for the nearest frozen candidate. Log distance alone only showed it beat no-jump.
0724|   return withinRelativeTolerance(ratio, candidate.factor.ratio, tolerancePct)
0725|     && candidate.logResidual.lt(logResidual(ratio, new Decimal(1)));
0726| }
0727| 
0728| export type VolumeSupport = 'SUPPORTS' | 'CONTRADICTS' | 'MISSING' | 'UNDECLARED_BASIS' | 'UNPROVEN_PRICE_CURRENCY';
0729| 
0730| export interface SplitHypothesis {
0731|   symbol: string;
0732|   /**
0733|    * Finding event date: the declared ex-date for a recorded split (R-15),
0734|    * else the first trading day on/after the suspected ex-date.
0735|    */
0736|   eventDate: string;
0737|   /** Declared ex-date from the action record, when one exists. */
0738|   declaredExDate?: string;
0739|   /** Date of the surviving price row where the jump is first observed. */
0740|   firstObservedDate: string;
0741|   gapDroppedPrices?: readonly GapDroppedPrice[];
0742|   /**
0743|    * Dropped price rows falling inside the anchor measurement interval (previous
0744|    * surviving row date to anchor row date). Drives the single-day vs surviving-row label.
0745|    */
0746|   measurementGapDroppedPrices?: readonly GapDroppedPrice[];
0747|   fromDate: string;
0748|   /** First pre-window row date of the judged window. */
0749|   windowStartDate: string;
0750|   /** Last post-window row date of the judged window. */
0751|   windowEndDate: string;
0752|   /** Recorded factor when an action record exists, else the window candidate. */
0753|   candidate: SplitFactor;
0754|   windowCandidate: SplitCandidateSelection;
0755|   singleDayRatio: Decimal;
0756|   /** Single-day ratios of every merged anchor (C-01); one entry when unmerged. */
0757|   singleDayRatios: Decimal[];
0758|   legs: { date: string; ratio: Decimal; splitLike: boolean }[];
0759|   /** Scan ratio used to locate candidate windows. Judging it requires a proven currency basis. */
0760|   priceRatio: Decimal;
0761|   priceCurrencyBasisProven: boolean;
0762|   commonCurrencyBasisAssumed: boolean;
0763|   volumeRatio?: Decimal;
0764|   volumeSupport: VolumeSupport;
0765|   hasActionRecord: boolean;
0766|   /**
0767|    * Record-existence evidence (fix-4 K-02 five tiers, fix-5 L-01/L-05):
0768|    * 'usable' — a usable split record exists (recorded hypothesis);
0769|    * 'dropped' — a split record was provided for this symbol and this
0770|    * exact event date but dropped before the audit (a dropped split
0771|    * record reliably dated inside the window but on another date is
0772|    * window evidence only, never event-date existence); 'unavailable'
0773|    * — the actions file was rejected as a whole; 'not-provided' — no
0774|    * actions file was provided, so no record could be consulted;
0775|    * 'absent' — the usable actions file contains no split record for
0776|    * this date; 'unknown' — dropped rows may include an event-date split
0777|    * record, or all uncertain rows are reliably off-date but some have
0778|    * unknown symbol attribution. Only 'absent' supports a definite
0779|    * no-record claim.
0780|    */
0781|   recordExistence: 'usable' | 'dropped' | 'unavailable' | 'not-provided' | 'absent' | 'unknown';
0782|   unknownOffDateOnly?: boolean;
0783|   offDateUnknownDates?: string[];
0784|   /**
0785|    * File-level error code when the actions file was rejected as a
0786|    * whole (fix-3 M-04): the hypothesis then reports no *usable*
0787|    * record, never that no record exists.
0788|    */
0789|   actionsUnavailableCode?: string;
0790|   actionRef?: RowRef;
0791|   preRowRefs: RowRef[];
0792|   postRowRefs: RowRef[];
0793|   /** Dropped rows falling inside the judged window (fix-2). */
0794|   droppedRowRefs: RowRef[];
0795|   conclusion: AuditStatus;
0796|   supportingEvidence: EvidenceItem[];
0797|   counterEvidence: EvidenceItem[];
0798|   alternatives: string[];
0799|   missingEvidence: string[];
0800| }
0801| 
0802| const HYPOTHESIS_ALTERNATIVES = [
0803|   'A genuine market price shock can move the price by a split-like ratio.',
0804|   'A currency or unit change in the source data can mimic a split ratio.',
0805|   'A provider basis change (adjusted vs unadjusted history) can mimic a split ratio.',
0806| ];
0807| 
0808| function hypothesisVolumeSupport(
0809|   volumeRatio: Decimal | undefined, candidateRatio: Decimal, config: AuditConfig,
0810| ): VolumeSupport {
0811|   if (volumeRatio === undefined) return 'MISSING';
0812|   if (config.volumeBasis === 'UNKNOWN') return 'UNDECLARED_BASIS';
0813|   const expected = config.volumeBasis === 'UNADJUSTED' ? candidateRatio : new Decimal(1);
0814|   return withinRelativeTolerance(volumeRatio, expected, config.volumeSupportTolerancePct)
0815|     ? 'SUPPORTS'
0816|     : 'CONTRADICTS';
0817| }
0818| 
0819| interface JumpAnchor {
0820|   /** Index of the first post-jump row. */
0821|   index: number;
0822|   singleDayRatio: Decimal;
0823|   record?: ValidSplitAction;
0824| }
0825| 
0826| function findAnchors(
0827|   rows: PriceRow[], actions: readonly CorporateAction[], config: AuditConfig,
0828| ): JumpAnchor[] {
0829|   const anchors: JumpAnchor[] = [];
0830|   for (let index = 1; index < rows.length; index += 1) {
0831|     const previous = rows[index - 1]!;
0832|     const current = rows[index]!;
0833|     if (previous.close.lte(0) || current.close.lte(0)) continue;
0834|     const singleDayRatio = previous.close.div(current.close);
0835|     // Anchor on an actual overnight jump; the window median below does the scoring.
0836|     if (withinRelativeTolerance(singleDayRatio, new Decimal(1), config.priceTolerancePct)) continue;
0837|     const record = actions
0838|       .filter(isValidSplitAction)
0839|       .filter((action) =>
0840|         action.symbol === current.symbol
0841|         && action.exDate > previous.date
0842|         && action.exDate <= current.date)
0843|       .sort((a, b) => a.sourceRow - b.sourceRow)[0];
0844|     anchors.push({ index, singleDayRatio, record });
0845|   }
0846|   return anchors;
0847| }
0848| 
0849| /**
0850|  * Window rows for an anchor span [firstIndex, lastIndex], isolated from
0851|  * neighboring anchors (R-01): the pre window starts no earlier than the
0852|  * previous anchor's first post-jump row, and the post window ends before
0853|  * the next anchor's first post-jump row.
0854|  */
0855| function anchorWindows(
0856|   rows: PriceRow[],
0857|   firstIndex: number,
0858|   lastIndex: number,
0859|   prevAnchorIndex: number | undefined,
0860|   nextAnchorIndex: number | undefined,
0861| ): { pre: PriceRow[]; post: PriceRow[] } {
0862|   const preStart = Math.max(prevAnchorIndex ?? 0, firstIndex - SPLIT_WINDOW_SIZE);
0863|   const postEnd = Math.min(rows.length, lastIndex + SPLIT_WINDOW_SIZE, nextAnchorIndex ?? rows.length);
0864|   return { pre: rows.slice(preStart, firstIndex), post: rows.slice(lastIndex, postEnd) };
0865| }
0866| 
0867| function buildRecordedHypothesis(
0868|   rows: PriceRow[],
0869|   anchor: JumpAnchor,
0870|   prevAnchorIndex: number | undefined,
0871|   nextAnchorIndex: number | undefined,
0872|   splitExDates: readonly string[],
0873|   config: AuditConfig,
0874|   droppedPrices: readonly DroppedRow[] = [],
0875|   droppedActions: readonly DroppedRow[] = [],
0876| ): SplitHypothesis | undefined {
0877|   const previous = rows[anchor.index - 1]!;
0878|   const current = rows[anchor.index]!;
0879|   const record = anchor.record!;
0880|   let { pre, post } = anchorWindows(rows, anchor.index, anchor.index, prevAnchorIndex, nextAnchorIndex);
0881|   // Neighboring recorded splits bound the window as well (R-01).
0882|   const position = splitExDates.indexOf(record.exDate);
0883|   const prevExDate = position > 0 ? splitExDates[position - 1] : undefined;
0884|   const nextExDate = position >= 0 && position < splitExDates.length - 1
0885|     ? splitExDates[position + 1]
0886|     : undefined;
0887|   if (prevExDate !== undefined) pre = pre.filter((row) => row.date >= prevExDate);
0888|   if (nextExDate !== undefined) post = post.filter((row) => row.date < nextExDate);
0889| 
0890|   const preMedianClose = medianDecimal(pre.map((row) => row.close));
0891|   const postMedianClose = medianDecimal(post.map((row) => row.close));
0892|   if (preMedianClose === undefined || postMedianClose === undefined) return undefined;
0893|   const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
0894|   if (priceRatio === undefined) return undefined;
0895| 
0896|   const windowCandidate = selectSplitCandidate(priceRatio);
0897|   const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
0898|   const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
0899|   const volumeRatio = preMedianVolume !== undefined && postMedianVolume !== undefined
0900|     ? ratioOrUndefined(postMedianVolume, preMedianVolume)
0901|     : undefined;
0902|   const effectiveRatio = splitFactor(record.splitNum, record.splitDen).ratio;
0903|   const volumeSupport = hypothesisVolumeSupport(volumeRatio, effectiveRatio, config);
0904| 
0905|   const dropped = affectingDroppedRows(
0906|     current.symbol, pre, post, { prevExDate, nextExDate }, droppedPrices, droppedActions,
0907|   );
0908|   const check = checkSplitWindow({ pre, post }, record, config, dropped);
0909|   const { definite, possible } = gapDroppedPriceRows(dropped, record.exDate, current.date);
0910|   const gapDroppedPrices = [...definite, ...possible].map(({ entry, ...observation }) => observation);
0911|   const measurementGap = gapDroppedPriceRows(dropped, previous.date, current.date, false);
0912|   const measurementGapDroppedPrices = [...measurementGap.definite, ...measurementGap.possible]
0913|     .map(({ entry, ...observation }) => observation);
0914|   return {
0915|     symbol: current.symbol,
0916|     eventDate: record.exDate,
0917|     declaredExDate: record.exDate,
0918|     firstObservedDate: current.date,
0919|     ...(gapDroppedPrices.length > 0 ? { gapDroppedPrices } : {}),
0920|     measurementGapDroppedPrices,
0921|     fromDate: previous.date,
0922|     windowStartDate: pre[0]!.date,
0923|     windowEndDate: post[post.length - 1]!.date,
0924|     candidate: check.factor,
0925|     windowCandidate,
0926|     singleDayRatio: anchor.singleDayRatio,
0927|     singleDayRatios: [anchor.singleDayRatio],
0928|     legs: [{
0929|       date: current.date,
0930|       ratio: anchor.singleDayRatio,
0931|       splitLike: legIsSplitLike(anchor.singleDayRatio, config.priceTolerancePct),
0932|     }],
0933|     priceRatio,
0934|     priceCurrencyBasisProven: check.priceCurrencyBasisProven,
0935|     commonCurrencyBasisAssumed: check.commonCurrencyBasisAssumed,
0936|     volumeRatio,
0937|     volumeSupport,
0938|     hasActionRecord: true,
0939|     recordExistence: 'usable',
0940|     actionRef: check.actionRef,
0941|     preRowRefs: pre.map(rowRef),
0942|     postRowRefs: post.map(rowRef),
0943|     droppedRowRefs: check.droppedRowRefs,
0944|     conclusion: check.conclusion,
0945|     supportingEvidence: check.supportingEvidence,
0946|     counterEvidence: check.counterEvidence,
0947|     alternatives: [...new Set([...check.alternatives, ...HYPOTHESIS_ALTERNATIVES])],
0948|     missingEvidence: check.missingEvidence,
0949|   };
0950| }
0951| 
0952| function buildMergedHypothesis(
0953|   rows: PriceRow[],
0954|   cluster: JumpAnchor[],
0955|   prevAnchorIndex: number | undefined,
0956|   nextAnchorIndex: number | undefined,
0957|   config: AuditConfig,
0958|   droppedPrices: readonly DroppedRow[] = [],
0959|   droppedActions: readonly DroppedRow[] = [],
0960|   actionsUnavailableCode?: string,
0961|   actionsNotProvided = false,
0962| ): SplitHypothesis | undefined {
0963|   const first = cluster[0]!;
0964|   const last = cluster[cluster.length - 1]!;
0965|   const previous = rows[first.index - 1]!;
0966|   const current = rows[first.index]!;
0967|   const { pre, post } = anchorWindows(rows, first.index, last.index, prevAnchorIndex, nextAnchorIndex);
0968|   const interior = rows.slice(first.index, last.index);
0969|   // Fix-2: dropped rows inside the hypothesis window downgrade like
0970|   // any split check (the no-record cap already keeps this at
0971|   // SUSPECTED or below, so the downgrade is recorded as evidence and
0972|   // missing input). Computed before the currency gate and the
0973|   // record-existence evidence: fix-4 K-02 five-tier wording needs
0974|   // the dropped action rows, and fix-9 F-01 puts certain
0975|   // currency-conflict price drops inside the gate set.
0976|   const dropped = affectingDroppedRows(
0977|     current.symbol, pre, post,
0978|     {
0979|       prevExDate: prevAnchorIndex !== undefined ? rows[prevAnchorIndex]!.date : undefined,
0980|       nextExDate: nextAnchorIndex !== undefined ? rows[nextAnchorIndex]!.date : undefined,
0981|     },
0982|     droppedPrices, droppedActions,
0983|   );
0984|   const droppedRowRefs = dropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
0985|   const gateRows = [...pre, ...interior, ...post];
0986|   const currencyEvidence = unprovenWindowCurrencyEvidence(
0987|     gateRows, 'SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN',
0988|     droppedCurrencyConflictRows(dropped),
0989|   );
0990|   const priceCurrencyBasisProven = currencyEvidence === undefined;
0991|   const commonCurrencyBasisAssumed = priceCurrencyBasisProven
0992|     && gateRows.every((row) => row.currency === undefined);
0993|   const anchorGap = (start: string, end: string) => {
0994|     const { definite, possible } = gapDroppedPriceRows(dropped, start, end, false);
0995|     return {
0996|       definite: definite.sort((a, b) => compareText(a.date, b.date)),
0997|       possible,
0998|     };
0999|   };
1000|   const firstGap = anchorGap(previous.date, current.date);
1001|   const gapDroppedPrices = [...firstGap.definite, ...firstGap.possible].map(({ entry, ...observation }) => observation);
1002|   // Fix-9 F-01: a certain price row dropped inside the first anchor
1003|   // gap (between the last pre-jump row and the first post-jump row)
1004|   // for a currency conflict is a complete price observation rejected
1005|   // only for its currency declaration: the series contains an
1006|   // observation on that day, so the move's first leg is dated there.
1007|   // The event is dated to the earliest such day; firstObservedDate
1008|   // keeps the first surviving post-jump row, and the hypothesis text
1009|   // discloses the difference. Rows dropped for unusable values carry
1010|   // no observation to date a leg to and do not shift the event date.
1011|   const eventDate = firstGap.definite.find(({ entry }) => entry.code === 'CURRENCY_CONFLICT')?.date ?? current.date;
1012| 
1013|   // The scan locates potentially relevant windows by their raw close values.
1014|   // Candidate-based evidence requires a proven window currency basis.
1015|   const preMedianClose = medianDecimal(pre.map((row) => row.close));
1016|   const postMedianClose = medianDecimal(post.map((row) => row.close));
1017|   if (preMedianClose === undefined || postMedianClose === undefined) return undefined;
1018|   const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
1019|   if (priceRatio === undefined) return undefined;
1020| 
1021|   const windowCandidate = selectSplitCandidate(priceRatio);
1022|   if (!withinRelativeTolerance(priceRatio, windowCandidate.factor.ratio, config.priceTolerancePct)) {
1023|     return undefined;
1024|   }
1025|   // The anchoring jump itself must sit closer to the candidate than to no
1026|   // jump. For a merged cluster the relevant jump is the combined overnight
1027|   // move (product of the single-day ratios): one leg of a two-day move can
1028|   // sit marginally closer to no-jump while the combined move is split-like.
1029|   const combinedJump = cluster.reduce(
1030|     (product, anchor) => product.mul(anchor.singleDayRatio),
1031|     new Decimal(1),
1032|   );
1033|   if (
1034|     logResidual(combinedJump, windowCandidate.factor.ratio)
1035|       .gt(logResidual(combinedJump, new Decimal(1)))
1036|   ) {
1037|     return undefined;
1038|   }
1039| 
1040|   const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
1041|   const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
1042|   const volumeRatio = preMedianVolume !== undefined && postMedianVolume !== undefined
1043|     ? ratioOrUndefined(postMedianVolume, preMedianVolume)
1044|     : undefined;
1045|   const volumeSupport = priceCurrencyBasisProven
1046|     ? hypothesisVolumeSupport(volumeRatio, windowCandidate.factor.ratio, config)
1047|     : 'UNPROVEN_PRICE_CURRENCY';
1048| 
1049|   const preRowRefs = pre.map(rowRef);
1050|   const postRowRefs = post.map(rowRef);
1051|   const windowRefs = [...preRowRefs, ...postRowRefs];
1052| 
1053|   const supportingEvidence: EvidenceItem[] = priceCurrencyBasisProven ? [{
1054|     formulaId: 'SPLIT.HYPOTHESIS.PRICE_RATIO',
1055|     observed: decimalToString(priceRatio),
1056|     expected: decimalToString(windowCandidate.factor.ratio),
1057|     rowRefs: windowRefs,
1058|     explanation:
1059|       'The window-median price ratio is within tolerance of the candidate split ratio; '
1060|       + 'a price ratio alone can never confirm a split.',
1061|   }] : [];
1062|   const isMerged = cluster.length > 1;
1063|   const legs = cluster.map((anchor, index) => ({
1064|     date: index === 0 ? eventDate : rows[anchor.index]!.date,
1065|     ratio: anchor.singleDayRatio,
1066|     splitLike: legIsSplitLike(anchor.singleDayRatio, config.priceTolerancePct),
1067|   }));
1068|   if (priceCurrencyBasisProven) {
1069|     const consecutiveAnchors = cluster.every((anchor, index) => (
1070|       index === 0 || anchor.index - cluster[index - 1]!.index === 1
1071|     ));
1072|     const jumpLabel = legs.every((leg) => leg.splitLike) ? 'split-like' : 'close-ratio';
1073|     const mergeNote = `${consecutiveAnchors ? 'adjacent ' : ''}${jumpLabel} jumps within one window `
1074|       + 'are reported as one hypothesis (combined window ratio above).';
1075|     for (const anchor of cluster) {
1076|       const previousRow = rows[anchor.index - 1]!;
1077|       const anchorRow = rows[anchor.index]!;
1078|       const { definite, possible } = anchor === first ? firstGap : anchorGap(previousRow.date, anchorRow.date);
1079|       const gapRows = [...definite, ...possible];
1080|       if (!isMerged && gapRows.length === 0) continue;
1081| 
1082|       let explanation = gapRows.length > 0
1083|         ? `Close ratio into ${anchorRow.date} from the previous surviving row dated ${previousRow.date}`
1084|         : `Single-day close ratio into ${anchorRow.date}`;
1085|       if (definite.length > 0) {
1086|         explanation += `, spanning dropped price data dated ${definite.map(({ date }) => date).join(', ')} `
1087|           + `(${definite.map(({ identity }) => identity).join(', ')})`;
1088|       }
1089|       if (possible.length > 0) {
1090|         explanation += '; dropped price data with unknown attribution '
1091|           + `(${possible.map(({ identity }) => identity).join(', ')}) may fall in this gap`;
1092|       }
1093|       if (isMerged) {
1094|         explanation += possible.length > 0
1095|           ? `. ${mergeNote.charAt(0).toUpperCase()}${mergeNote.slice(1)}`
1096|           : `; ${mergeNote}`;
1097|       } else {
1098|         explanation += '.';
1099|       }
1100|       supportingEvidence.push({
1101|         formulaId: 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
1102|         observed: decimalToString(anchor.singleDayRatio),
1103|         rowRefs: [
1104|           rowRef(previousRow), rowRef(anchorRow),
1105|           ...gapRows.map(({ entry }) => ({ file: entry.file, row: entry.row })),
1106|         ],
1107|         explanation,
1108|       });
1109|     }
1110|   }
1111|   // Fix-6 J-04: evidence inherits the main computation's window,
1112|   // symbol and type constraints. Within that window a reliable
1113|   // date excludes event-date candidacy even if symbol or type is
1114|   // unknown. Unreliable symbol attribution can still leave the
1115|   // window input for this symbol incomplete.
1116|   const SPLIT_TYPES = new Set(['stock_split', 'reverse_split']);
1117|   const droppedActionRows = dropped.filter(({ entry }) => entry.role === 'actions');
1118|   const isCertainSplit = ({ entry, certain }: AffectingDroppedRow): boolean =>
1119|     certain && entry.reliableActionType && entry.actionType !== undefined
1120|     && SPLIT_TYPES.has(entry.actionType);
1121|   const certainSplitDropped = droppedActionRows.filter((row) =>
1122|     isCertainSplit(row) && row.entry.exDate === current.date);
1123|   const offDateSplitDropped = droppedActionRows.filter((row) =>
1124|     isCertainSplit(row) && row.entry.exDate !== current.date);
1125|   const unknownActionRows = droppedActionRows.filter((row) => !isCertainSplit(row));
1126|   const isOffDate = ({ entry }: AffectingDroppedRow): boolean =>
1127|     entry.reliableDate && entry.exDate !== current.date;
1128|   const offDateUnknownRows = unknownActionRows.filter(isOffDate);
1129|   const eventDateUnknownRows = unknownActionRows.filter((row) => !isOffDate(row));
1130|   const offDateSymbolUnknownRows = offDateUnknownRows.filter(({ entry }) => !entry.reliableSymbol);
1131|   const recordExistence: SplitHypothesis['recordExistence'] =
1132|     actionsNotProvided ? 'not-provided'
1133|       : actionsUnavailableCode !== undefined ? 'unavailable'
1134|         : certainSplitDropped.length > 0 ? 'dropped'
1135|           : eventDateUnknownRows.length > 0 || offDateSymbolUnknownRows.length > 0 ? 'unknown'
1136|             : 'absent';
1137|   const unknownOffDateOnly = recordExistence === 'unknown' && eventDateUnknownRows.length === 0;
1138|   const offDateUnknownDates = unknownOffDateOnly
1139|     ? [...new Set(offDateSymbolUnknownRows.map(({ entry }) => entry.exDate!))].sort()
1140|     : undefined;
1141|   const offDateUnknownDateText = offDateUnknownDates?.join(', ');
1142|   const droppedSplitRefs = certainSplitDropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
1143|   const droppedSplitText = droppedEvidenceText(certainSplitDropped);
1144|   const unknownEvidenceRows = unknownOffDateOnly ? offDateSymbolUnknownRows : eventDateUnknownRows;
1145|   const unknownActionRefs = unknownEvidenceRows.map(({ entry }) => ({ file: entry.file, row: entry.row }));
1146|   const unknownActionText = droppedEvidenceText(unknownEvidenceRows);
1147|   const eventDateUnknownIdentities = eventDateUnknownRows
1148|     .map(({ entry }) => droppedRowIdentity(entry)).join(', ');
1149|   const offDateUnknownText = droppedEvidenceText(offDateUnknownRows);
1150|   const offDateUnknownSentences = offDateUnknownRows.map(({ entry }) => entry.reliableSymbol
1151|     ? `A dropped record for this symbol dated ${entry.exDate} (${droppedRowIdentity(entry)}) has unknown type `
1152|       + `and falls in the judged window; its reliable date excludes it as a record for the event date ${current.date}.`
1153|     : `A dropped record reliably dated ${entry.exDate} (${droppedRowIdentity(entry)}) has a date inside the judged window range; `
1154|       + `its reliable date excludes it as a record for the event date ${current.date}, `
1155|       + 'although whether it belongs to this symbol cannot be proven.').join(' ');
1156|   const offDateSplitRefs = offDateSplitDropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
1157|   const offDateSplitText = droppedEvidenceText(offDateSplitDropped);
1158|   const singleOffDateSplit = offDateSplitDropped.length === 1;
1159|   const singleUnresolvedRow = unknownEvidenceRows.length === 1;
1160|   const unresolvedRows = singleUnresolvedRow ? 'row' : 'rows';
1161|   const dated = singleUnresolvedRow ? 'is reliably dated' : 'are reliably dated';
1162|   const belongs = singleUnresolvedRow ? 'it belongs' : 'they belong';
1163|   const unconfirmed = priceCurrencyBasisProven
1164|     ? 'the jump cannot be confirmed as a split'
1165|     : 'the observed price move cannot be confirmed as a split';
1166|   const offDateSplitSentences = offDateSplitDropped
1167|     .map(({ entry }) =>
1168|       `A dropped split record dated ${entry.exDate} (${droppedRowIdentity(entry)}) falls in the `
1169|       + `judged window; whether it relates to this ${priceCurrencyBasisProven ? 'jump' : 'observed price move'} is unknown.`)
1170|     .join(' ');
1171| 
1172|   const counterEvidence: EvidenceItem[] = [recordExistence === 'dropped'
1173|     ? {
1174|       formulaId: 'SPLIT.HYPOTHESIS.DROPPED_ACTION_RECORD',
1175|       observed: `split action record provided but dropped (${droppedSplitText})`,
1176|       rowRefs: droppedSplitRefs,
1177|       explanation:
1178|         'A corporate action record declares a split at this date, but it was dropped '
1179|         + `during parsing or validation, so its declared ratio cannot be used and ${unconfirmed}.`,
1180|     }
1181|     : recordExistence === 'unknown'
1182|       ? {
1183|         formulaId: 'SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN',
1184|         observed: (unknownOffDateOnly
1185|           ? `no split record for the event date; symbol attribution of off-date dropped ${unresolvedRows} undetermined`
1186|           : 'split record existence undetermined') + ` (dropped action ${unresolvedRows}: ${unknownActionText})`,
1187|         rowRefs: unknownActionRefs,
1188|         explanation: unknownOffDateOnly
1189|           ? `The dropped ${unresolvedRows} with unresolved symbol attribution ${dated} ${offDateUnknownDateText}, `
1190|             + `which excludes ${singleUnresolvedRow ? 'it as a record' : 'them as records'} for the event date ${current.date}. `
1191|             + `Whether ${belongs} to this symbol cannot be determined. `
1192|             + `Without a split record for the event date, ${unconfirmed}.`
1193|           : 'Whether a corporate action record declares a split at this date cannot be determined: '
1194|             + `${singleUnresolvedRow ? 'a dropped action row' : 'dropped action rows'} `
1195|             + `whose attribution is unknown (${eventDateUnknownIdentities}) may include `
1196|             + `a split record for this symbol at this date, so ${unconfirmed}.`,
1197|       }
1198|       : {
1199|         formulaId: 'SPLIT.HYPOTHESIS.NO_ACTION_RECORD',
1200|         observed: recordExistence === 'not-provided'
1201|           ? 'no corporate action record can be consulted (no actions file was provided)'
1202|           : actionsUnavailableCode !== undefined
1203|             ? `no usable split action record (actions file unavailable: ${actionsUnavailableCode})`
1204|             : 'no split action record',
1205|         rowRefs: windowRefs,
1206|         explanation: recordExistence === 'not-provided'
1207|           ? 'No actions file was provided, so whether a corporate action record declares '
1208|             + `a split at this date cannot be determined and ${unconfirmed}.`
1209|           : actionsUnavailableCode !== undefined
1210|             ? 'The actions file is unavailable, so no usable corporate action record can be '
1211|               + `consulted for this date and ${unconfirmed}.`
1212|             : `No corporate action record declares a split at this date, so ${unconfirmed}.`,
1213|       }];
1214|   // Fix-5 L-01: window-internal dropped split records reliably
1215|   // dated on another date are window evidence only. They are
1216|   // stated on their own, with their dates and row identities, and
1217|   // never as a record for the event date.
1218|   if (offDateSplitDropped.length > 0) {
1219|     counterEvidence.push({
1220|       formulaId: 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT',
1221|       observed: `dropped split ${singleOffDateSplit ? 'record' : 'records'} dated inside the window `
1222|         + `but not at this date (${offDateSplitText})`,
1223|       rowRefs: offDateSplitRefs,
1224|       explanation:
1225|         `${offDateSplitSentences} The ${singleOffDateSplit ? 'record is' : 'records are'} not dated ${current.date}, `
1226|         + `so ${singleOffDateSplit ? 'it does' : 'they do'} not prove a split record `
1227|         + `for this ${priceCurrencyBasisProven ? 'jump' : 'event'}.`,
1228|     });
1229|   }
1230|   if (offDateUnknownRows.length > 0) {
1231|     counterEvidence.push({
1232|       formulaId: 'SPLIT.HYPOTHESIS.OFF_DATE_UNKNOWN_ATTRIBUTION',
1233|       observed: `dropped ${offDateUnknownRows.length === 1 ? 'record' : 'records'} reliably dated inside the window but not at this date, `
1234|         + `with unknown attribution (${offDateUnknownText})`,
1235|       rowRefs: offDateUnknownRows.map(({ entry }) => ({ file: entry.file, row: entry.row })),
1236|       explanation: offDateUnknownSentences,
1237|     });
1238|   }
1239|   const splitRecordNeeded = priceCurrencyBasisProven
1240|     ? `A usable split record dated ${current.date} would be needed to confirm the jump as a split.`
1241|     : `A usable split record dated ${current.date} would be needed to judge the observed price move as a split `
1242|       + 'once the price currency basis is proven.';
1243|   const splitDescription = priceCurrencyBasisProven ? 'the suspected split' : 'this event';
1244|   const missingEvidence: string[] = [
1245|     recordExistence === 'dropped'
1246|       ? `A usable split ratio from the dropped split record (${droppedSplitText}); `
1247|         + 'the record was provided but dropped before the audit, so its ratio is unknown.'
1248|       : recordExistence === 'unknown'
1249|         ? unknownOffDateOnly
1250|           ? `The dropped ${unresolvedRows} with unresolved symbol attribution (${unknownActionText}) ${dated} `
1251|             + `${offDateUnknownDateText} and cannot be ${singleUnresolvedRow ? 'a record' : 'records'} for the event date. `
1252|             + `Whether ${belongs} to this symbol cannot be determined. ${splitRecordNeeded}`
1253|           : `No usable corporate action record is available for ${splitDescription}; whether an original record `
1254|             + 'declaring a split at this date exists cannot be determined '
1255|             + `(dropped action ${unresolvedRows} with unknown attribution: ${unknownActionText}).`
1256|         : recordExistence === 'not-provided'
1257|           ? `Whether a corporate action record exists for ${splitDescription} cannot be `
1258|             + 'determined because no actions file was provided.'
1259|           : actionsUnavailableCode !== undefined
1260|             ? `No usable corporate action record is available for ${splitDescription} `
1261|               + `(the actions file is unavailable: ${actionsUnavailableCode}); `
1262|               + 'whether a split record exists cannot be determined.'
1263|             : `A corporate action record for ${splitDescription} is missing.`,
1264|   ];
1265|   if (!priceCurrencyBasisProven) {
1266|     missingEvidence[0] += ' Whether the observed price move is split-like cannot be judged until the price currency basis is proven.';
1267|   }
1268|   if (commonCurrencyBasisAssumed) {
1269|     missingEvidence.push(
1270|       'No currency is declared for the window price rows; the window price ratios assume a common currency basis.',
1271|     );
1272|   }
1273|   if (offDateSplitDropped.length > 0) {
1274|     missingEvidence.push(`${offDateSplitSentences} ${splitRecordNeeded}`);
1275|   }
1276|   if (offDateUnknownRows.length > 0) {
1277|     if (recordExistence === 'absent') {
1278|       missingEvidence.push(`${offDateUnknownSentences} ${splitRecordNeeded}`);
1279|     } else if (recordExistence === 'unknown' && !unknownOffDateOnly) {
1280|       missingEvidence.push(offDateUnknownSentences);
1281|     }
1282|   }
1283| 
1284|   if (volumeSupport === 'SUPPORTS' && volumeRatio !== undefined) {
1285|     supportingEvidence.push({
1286|       formulaId: 'SPLIT.HYPOTHESIS.VOLUME_RATIO',
1287|       observed: decimalToString(volumeRatio),
1288|       expected: decimalToString(
1289|         config.volumeBasis === 'UNADJUSTED' ? windowCandidate.factor.ratio : new Decimal(1),
1290|       ),
1291|       rowRefs: windowRefs,
1292|       explanation:
1293|         'The window-median volume ratio weakly corroborates the candidate split ratio; '
1294|         + 'volume corroboration alone cannot confirm a split.',
1295|     });
1296|   } else if (volumeSupport === 'CONTRADICTS' && volumeRatio !== undefined) {
1297|     counterEvidence.push({
1298|       formulaId: 'SPLIT.HYPOTHESIS.VOLUME_RATIO',
1299|       observed: decimalToString(volumeRatio),
1300|       expected: decimalToString(
1301|         config.volumeBasis === 'UNADJUSTED' ? windowCandidate.factor.ratio : new Decimal(1),
1302|       ),
1303|       rowRefs: windowRefs,
1304|       explanation:
1305|         'The window-median volume ratio does not support the candidate split ratio.',
1306|     });
1307|   } else if (volumeSupport === 'MISSING') {
1308|     missingEvidence.push(
1309|       'Volume corroboration is unavailable because a window median volume is zero or missing.',
1310|     );
1311|   } else if (priceCurrencyBasisProven) {
1312|     missingEvidence.push(
1313|       'The undeclared volume basis prevents judging volume corroboration.',
1314|     );
1315|   }
1316|   if (currencyEvidence !== undefined) {
1317|     counterEvidence.push(currencyEvidence);
1318|     missingEvidence.push(currencyEvidence.explanation);
1319|   }
1320|   if (config.priceBasis === 'UNKNOWN') {
1321|     missingEvidence.push('The price basis is undeclared.');
1322|   }
1323| 
1324|   if (dropped.length > 0) {
1325|     const { evidence, missing } = droppedWindowEvidence(dropped, droppedRowRefs, true);
1326|     counterEvidence.push(evidence);
1327|     missingEvidence.push(missing);
1328|   }
1329| 
1330|   return {
1331|     symbol: current.symbol,
1332|     eventDate,
1333|     firstObservedDate: current.date,
1334|     ...(gapDroppedPrices.length > 0 ? { gapDroppedPrices } : {}),
1335|     fromDate: previous.date,
1336|     windowStartDate: pre[0]!.date,
1337|     windowEndDate: post[post.length - 1]!.date,
1338|     candidate: windowCandidate.factor,
1339|     windowCandidate,
1340|     singleDayRatio: first.singleDayRatio,
1341|     singleDayRatios: cluster.map((anchor) => anchor.singleDayRatio),
1342|     legs,
1343|     priceRatio,
1344|     priceCurrencyBasisProven,
1345|     commonCurrencyBasisAssumed,
1346|     volumeRatio,
1347|     volumeSupport,
1348|     hasActionRecord: false,
1349|     recordExistence,
1350|     ...(unknownOffDateOnly ? { unknownOffDateOnly, offDateUnknownDates } : {}),
1351|     actionsUnavailableCode,
1352|     preRowRefs,
1353|     postRowRefs,
1354|     droppedRowRefs,
1355|     // Hard cap (Book §0.3): without an action record a split-like jump is at
1356|     // most SUSPECTED_ANOMALY, and without any volume evidence it is weaker still.
1357|     conclusion: downgradeForDroppedRows(
1358|       !priceCurrencyBasisProven || volumeSupport === 'MISSING' ? 'INDETERMINATE' : 'SUSPECTED_ANOMALY',
1359|     ),
1360|     supportingEvidence,
1361|     counterEvidence,
1362|     alternatives: [...HYPOTHESIS_ALTERNATIVES],
1363|     missingEvidence,
1364|   };
1365| }
1366| 
1367| /**
1368|  * Detects split-like price jumps per symbol. Recorded splits without a
1369|  * split-like jump are covered by checkSplitEvents, not by this scan.
1370|  * Adjacent unrecorded anchors (index gap at most the window size) merge
1371|  * into one hypothesis judged on the combined window (C-01); windows are
1372|  * isolated from neighboring anchors so adjacent events cannot contaminate
1373|  * each other's medians (R-01).
1374|  */
1375| export function detectSplitHypotheses(
1376|   prices: readonly PriceRow[], actions: readonly CorporateAction[], config: AuditConfig,
1377|   droppedPrices: readonly DroppedRow[] = [],
1378|   droppedActions: readonly DroppedRow[] = [],
1379|   unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
1380|   notProvidedFiles: Partial<Record<'prices' | 'actions' | 'intraday', true>> = {},
1381| ): SplitHypothesis[] {
````

