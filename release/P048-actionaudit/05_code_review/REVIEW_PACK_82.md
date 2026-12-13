## src/core/split-audit.ts (part 2/2)
SHA-256: ceb152ab0c53691958884154ac1bf71a87620525e729ac08b3d0a0f6d81d7f21
Bytes: 66218
Lines: 1438
Part: 2/2, lines 1382-1438

````text
1382|   const pricesBySymbol = new Map<string, PriceRow[]>();
1383|   for (const row of prices) {
1384|     const rows = pricesBySymbol.get(row.symbol) ?? [];
1385|     rows.push(row);
1386|     pricesBySymbol.set(row.symbol, rows);
1387|   }
1388| 
1389|   const hypotheses: SplitHypothesis[] = [];
1390|   for (const symbol of [...pricesBySymbol.keys()].sort(compareText)) {
1391|     const rows = pricesBySymbol.get(symbol)!.sort(comparePriceRows);
1392|     const anchors = findAnchors(rows, actions, config);
1393|     const splitExDates = [...new Set(
1394|       actions.filter(isValidSplitAction)
1395|         .filter((action) => action.symbol === symbol)
1396|         .map((action) => action.exDate),
1397|     )].sort(compareText);
1398| 
1399|     let cluster: JumpAnchor[] = [];
1400|     const flushCluster = (nextAnchorIndex: number | undefined) => {
1401|       if (cluster.length === 0) return;
1402|       const firstPosition = anchors.indexOf(cluster[0]!);
1403|       const prevAnchorIndex = firstPosition > 0 ? anchors[firstPosition - 1]!.index : undefined;
1404|       const hypothesis = buildMergedHypothesis(
1405|         rows, cluster, prevAnchorIndex, nextAnchorIndex, config, droppedPrices, droppedActions,
1406|         unavailableFiles.actions, notProvidedFiles.actions === true,
1407|       );
1408|       if (hypothesis !== undefined) hypotheses.push(hypothesis);
1409|       cluster = [];
1410|     };
1411| 
1412|     for (let position = 0; position < anchors.length; position += 1) {
1413|       const anchor = anchors[position]!;
1414|       if (anchor.record !== undefined) {
1415|         flushCluster(anchor.index);
1416|         const hypothesis = buildRecordedHypothesis(
1417|           rows,
1418|           anchor,
1419|           position > 0 ? anchors[position - 1]!.index : undefined,
1420|           position < anchors.length - 1 ? anchors[position + 1]!.index : undefined,
1421|           splitExDates,
1422|           config,
1423|           droppedPrices,
1424|           droppedActions,
1425|         );
1426|         if (hypothesis !== undefined) hypotheses.push(hypothesis);
1427|         continue;
1428|       }
1429|       const lastInCluster = cluster[cluster.length - 1];
1430|       if (lastInCluster !== undefined && anchor.index - lastInCluster.index > SPLIT_WINDOW_SIZE) {
1431|         flushCluster(anchor.index);
1432|       }
1433|       cluster.push(anchor);
1434|     }
1435|     flushCluster(undefined);
1436|   }
1437|   return hypotheses;
1438| }
````

## src/core/types.ts
SHA-256: 01944c629f13b228bc058679a554cd00c0cf97a29988003fd625c754d5cd9f23
Bytes: 20455
Lines: 566

````text
0001| import Decimal from 'decimal.js';
0002| 
0003| export const AUDIT_STATUSES = [
0004|   'CONFIRMED_INCONSISTENCY', 'SUSPECTED_ANOMALY', 'CONSISTENT', 'INDETERMINATE',
0005| ] as const;
0006| export type AuditStatus = (typeof AUDIT_STATUSES)[number];
0007| 
0008| export const SEVERITIES = ['INFO', 'LOW', 'MEDIUM', 'HIGH'] as const;
0009| export type Severity = (typeof SEVERITIES)[number];
0010| 
0011| export const PRICE_BASES = ['UNADJUSTED', 'SPLIT_ADJUSTED', 'UNKNOWN'] as const;
0012| export type PriceBasis = (typeof PRICE_BASES)[number];
0013| // Volume uses the same vocabulary as price, with an independently declared basis.
0014| export type VolumeBasis = PriceBasis;
0015| 
0016| export const ADJ_CLOSE_SEMANTICS = ['TOTAL_RETURN_ADJUSTED', 'PROVIDER_DEFINED', 'UNKNOWN'] as const;
0017| export type AdjCloseSemantics = (typeof ADJ_CLOSE_SEMANTICS)[number];
0018| 
0019| export const DIVIDENDS_FIELD_SEMANTICS = ['ORDINARY_ONLY', 'INCLUDES_CAPITAL_GAINS', 'UNKNOWN'] as const;
0020| export type DividendsFieldSemantics = (typeof DIVIDENDS_FIELD_SEMANTICS)[number];
0021| 
0022| export const ACTION_TYPES = [
0023|   'cash_dividend',
0024|   'capital_gain_distribution',
0025|   'return_of_capital',
0026|   'stock_split',
0027|   'reverse_split',
0028|   'unknown_cash_distribution',
0029| ] as const;
0030| export type ActionType = (typeof ACTION_TYPES)[number];
0031| 
0032| export const SESSION_LABELS = ['pre', 'regular', 'post', 'unknown'] as const;
0033| export type SessionLabel = (typeof SESSION_LABELS)[number];
0034| 
0035| export const FINDING_CATEGORIES = ['SPLIT', 'DISTRIBUTION', 'SESSION', 'VALIDATION'] as const;
0036| export type FindingCategory = (typeof FINDING_CATEGORIES)[number];
0037| 
0038| export const FILE_ROLES = ['prices', 'actions', 'intraday'] as const;
0039| export type FileRole = (typeof FILE_ROLES)[number];
0040| 
0041| interface SourceLocation {
0042|   sourceFile: string;
0043|   /** One-based physical CSV line where the record starts. The header is line 1. */
0044|   sourceRow: number;
0045| }
0046| 
0047| export interface PriceRow extends SourceLocation {
0048|   symbol: string;
0049|   /** YYYY-MM-DD */
0050|   date: string;
0051|   open: Decimal;
0052|   high: Decimal;
0053|   low: Decimal;
0054|   close: Decimal;
0055|   adjClose?: Decimal;
0056|   volume: bigint;
0057|   currency?: string;
0058| }
0059| 
0060| export interface CorporateAction extends SourceLocation {
0061|   symbol: string;
0062|   /** YYYY-MM-DD */
0063|   exDate: string;
0064|   actionType: ActionType;
0065|   cashAmount?: Decimal;
0066|   splitNum?: bigint;
0067|   splitDen?: bigint;
0068|   currency?: string;
0069|   sourceRef?: string;
0070| }
0071| 
0072| export interface IntradayBar extends SourceLocation {
0073|   symbol: string;
0074|   /** YYYY-MM-DD */
0075|   sessionDate: string;
0076|   /** ISO 8601 timestamp with UTC offset. */
0077|   timestamp: string;
0078|   session: SessionLabel;
0079|   open: Decimal;
0080|   high: Decimal;
0081|   low: Decimal;
0082|   close: Decimal;
0083|   volume: bigint;
0084| }
0085| 
0086| export interface AuditConfig {
0087|   priceBasis: PriceBasis;
0088|   volumeBasis: VolumeBasis;
0089|   adjCloseSemantics: AdjCloseSemantics;
0090|   dividendsFieldSemantics: DividendsFieldSemantics;
0091|   priceTolerancePct: number;
0092|   volumeSupportTolerancePct: number;
0093|   sessionPriceTolerancePct: number;
0094|   sessionVolumeTolerancePct: number;
0095| }
0096| 
0097| // These percentage tolerances are heuristic defaults for synthetic validation, not industry
0098| // standards. They can never upgrade a price jump without an action record to a confirmed split.
0099| export const DEFAULT_AUDIT_CONFIG: AuditConfig = {
0100|   priceBasis: 'UNKNOWN',
0101|   volumeBasis: 'UNKNOWN',
0102|   adjCloseSemantics: 'UNKNOWN',
0103|   dividendsFieldSemantics: 'UNKNOWN',
0104|   priceTolerancePct: 8,
0105|   volumeSupportTolerancePct: 45,
0106|   sessionPriceTolerancePct: 0.1,
0107|   sessionVolumeTolerancePct: 0.5,
0108| };
0109| 
0110| export const LIMITS = {
0111|   maxSymbols: 20,
0112|   maxPriceRows: 100_000,
0113|   maxActionRows: 10_000,
0114|   maxIntradayRows: 250_000,
0115|   maxFileBytes: 25 * 1024 * 1024,
0116| } as const;
0117| 
0118| // Book §6.2 lists these ratios for hypothesis generation only. Confirmation requires an action record.
0119| export const CANDIDATE_SPLIT_RATIOS: readonly { num: bigint; den: bigint }[] = [
0120|   { num: 2n, den: 1n },
0121|   { num: 3n, den: 1n },
0122|   { num: 4n, den: 1n },
0123|   { num: 5n, den: 1n },
0124|   { num: 10n, den: 1n },
0125|   { num: 20n, den: 1n },
0126|   { num: 1n, den: 2n },
0127|   { num: 1n, den: 3n },
0128|   { num: 1n, den: 4n },
0129|   { num: 1n, den: 5n },
0130|   { num: 1n, den: 10n },
0131|   { num: 1n, den: 20n },
0132| ];
0133| 
0134| export const REPORT_SCHEMA_VERSION = 'actionaudit.report/v1';
0135| 
0136| // RowRef refines Book §7.2's number[] to retain the source file identity alongside each physical row.
0137| export interface RowRef {
0138|   file: string;
0139|   row: number;
0140| }
0141| 
0142| export interface EvidenceItem {
0143|   formulaId: string;
0144|   observed: string;
0145|   expected?: string;
0146|   rowRefs: RowRef[];
0147|   explanation: string;
0148| }
0149| 
0150| export interface AuditFinding {
0151|   id: string;
0152|   category: FindingCategory;
0153|   code?: string;
0154|   status: AuditStatus;
0155|   severity: Severity;
0156|   symbol?: string;
0157|   eventDate?: string;
0158|   hypothesis: string;
0159|   supportingEvidence: EvidenceItem[];
0160|   counterEvidence: EvidenceItem[];
0161|   alternatives: string[];
0162|   missingEvidence: string[];
0163| }
0164| 
0165| export interface InputManifestEntry {
0166|   role: FileRole;
0167|   fileName: string;
0168|   byteSize: number;
0169|   rowCount: number;
0170|   sha256: string;
0171| }
0172| 
0173| export type AuditSummary = Record<AuditStatus, number>;
0174| 
0175| export interface AuditReport {
0176|   schemaVersion: typeof REPORT_SCHEMA_VERSION;
0177|   appVersion: string;
0178|   createdAt: string;
0179|   inputManifest: InputManifestEntry[];
0180|   config: AuditConfig;
0181|   summary: AuditSummary;
0182|   findings: AuditFinding[];
0183|   limitations: string[];
0184|   rawDataModified: false;
0185| }
0186| 
0187| export interface AuditInput {
0188|   prices: PriceRow[];
0189|   actions: CorporateAction[];
0190|   intraday: IntradayBar[];
0191|   manifest: InputManifestEntry[];
0192|   /** Intraday rows dropped by parsing/validation (R-04); absent means none known. */
0193|   droppedIntraday?: DroppedRow[];
0194|   /** Action rows dropped by parsing/validation (R-05); absent means none known. */
0195|   droppedActions?: DroppedRow[];
0196|   /** Price rows dropped by parsing/validation (fix-2 N-15); absent means none known. */
0197|   droppedPrices?: DroppedRow[];
0198|   /**
0199|    * Provided input files that were rejected as a whole (fix-3 M-04):
0200|    * role -> file-level error code (FILE_TOO_LARGE, INVALID_UTF8,
0201|    * TOO_MANY_ROWS, header structure errors, ...). Checks depending on
0202|    * an unavailable file must state that the input is unavailable
0203|    * instead of asserting that records do not exist. Absent roles were
0204|    * either usable or not provided.
0205|    */
0206|   unavailableFiles?: Partial<Record<FileRole, string>>;
0207|   /**
0208|    * Optional input files the caller did not provide at all (fix-5
0209|    * L-05): role -> true. Distinct from unavailableFiles (provided
0210|    * but rejected as a whole) and from a provided usable file with
0211|    * no applicable records: checks depending on a not-provided file
0212|    * must state that no file was provided, never that no record
0213|    * exists. Absent roles were provided (usable or unavailable).
0214|    */
0215|   notProvidedFiles?: Partial<Record<FileRole, true>>;
0216| }
0217| 
0218| /**
0219|  * A source row that parsing or validation dropped before the audit checks
0220|  * ran. Dropped rows must still reach the checks that would have consumed
0221|  * them (R-04/R-05): a session day or distribution date with a dropped row
0222|  * cannot be judged on the surviving rows alone.
0223|  *
0224|  * Fix-3 per-field reliability contract, tightened by fix-4 K-01
0225|  * (alignment provability): each attribution field (symbol, the role's
0226|  * date field, action_type) is judged independently. A field is
0227|  * reliable only when its own cell parsed cleanly — present, in valid
0228|  * format (calendar-valid for dates; a member of ACTION_TYPES for
0229|  * action_type), unpolluted by a malformed or unterminated quote — AND
0230|  * its column alignment is provable: the record's field count equals
0231|  * the header field count and the field sits before any unterminated
0232|  * quote's opening position (the quote then occupies the last column).
0233|  * A ragged record, an extra cell before an unterminated quote, and an
0234|  * early unterminated quote (field count below the header) all leave
0235|  * alignment unprovable, because an extra leading cell can shift every
0236|  * field into plausible-but-wrong columns; unprovable alignment makes
0237|  * that field and every field after it unreliable. Value fields carry
0238|  * a value only when the matching reliability flag is true;
0239|  * propagation scopes by reliable fields only and treats an unreliable
0240|  * field as unknown (conservative), never as the recovered guess.
0241|  */
0242| export interface DroppedRow {
0243|   /** File role the dropped record came from (fix-2: structured propagation). */
0244|   role: FileRole;
0245|   /** Source file identity the dropped record came from. */
0246|   file: string;
0247|   /** One-based physical CSV line where the dropped record starts. */
0248|   row: number;
0249|   /** Issue code that caused the drop. */
0250|   code: string;
0251|   /** Symbol, present only when reliableSymbol is true. */
0252|   symbol?: string;
0253|   /** Price-row date (role 'prices'), present only when reliableDate is true. */
0254|   date?: string;
0255|   /** Intraday session date (role 'intraday'), present only when reliableDate is true. */
0256|   sessionDate?: string;
0257|   /** Action ex-date (role 'actions'), present only when reliableDate is true. */
0258|   exDate?: string;
0259|   /** Lowercased action_type, present only when reliableActionType is true. */
0260|   actionType?: string;
0261|   /** The symbol cell parsed cleanly and is non-empty (or is the declared default symbol). */
0262|   reliableSymbol: boolean;
0263|   /** The role's date cell parsed cleanly and is a real calendar date. */
0264|   reliableDate: boolean;
0265|   /**
0266|    * The action_type cell parsed cleanly and its value is a member of
0267|    * ACTION_TYPES (actions role only; fix-4 K-06 — the same formal
0268|    * validation standard as calendar-valid dates).
0269|    */
0270|   reliableActionType: boolean;
0271| }
0272| 
0273| /** The dropped row's date value for its role, when reliable. */
0274| export function droppedDateOf(entry: DroppedRow): string | undefined {
0275|   if (!entry.reliableDate) return undefined;
0276|   return entry.role === 'prices' ? entry.date
0277|     : entry.role === 'intraday' ? entry.sessionDate
0278|       : entry.exDate;
0279| }
0280| 
0281| /**
0282|  * Whether the dropped row's symbol attribution rules it out for `symbol`:
0283|  * only a reliable symbol different from the check's symbol excludes it.
0284|  * An unreliable symbol could belong to any symbol.
0285|  */
0286| export function droppedSymbolExcluded(entry: DroppedRow, symbol: string): boolean {
0287|   return entry.reliableSymbol && entry.symbol !== symbol;
0288| }
0289| 
0290| /**
0291|  * A dropped row bearing on one check, with whether its attribution to
0292|  * that check is certain (reliable symbol matching the check and a
0293|  * reliable date inside the judged scope) or merely possible
0294|  * (attribution unknown). Evidence wording must keep the two apart
0295|  * (fix-3 ruling 5): certain coverage "falls in" the scope, possible
0296|  * coverage "may fall in" it.
0297|  */
0298| export interface AffectingDroppedRow {
0299|   entry: DroppedRow;
0300|   certain: boolean;
0301| }
0302| 
0303| export function affectingCertainty(
0304|   entry: DroppedRow, symbol: string, dateInScope: boolean,
0305| ): boolean {
0306|   return entry.reliableSymbol && entry.symbol === symbol
0307|     && entry.reliableDate && dateInScope;
0308| }
0309| 
0310| /**
0311|  * Per-row identity for evidence wording (fix-5 L-03): the RowRef
0312|  * file identity (`role:fileName`) plus the physical row, so rows
0313|  * from different files that share a physical row number stay
0314|  * distinguishable in prose and map one-to-one onto the structured
0315|  * RowRefs.
0316|  */
0317| export function droppedRowIdentity(entry: DroppedRow): string {
0318|   return `${entry.file}:${entry.row}`;
0319| }
0320| 
0321| /**
0322|  * Fix-4 K-05 per-row coverage wording: certain coverage and possible
0323|  * coverage are stated separately, each tied to its own dropped rows,
0324|  * never collapsed into one may-fall claim that hides the certain
0325|  * rows. A single-certainty set keeps the plain phrase. Row lists
0326|  * carry the per-row file identity (fix-5 L-03).
0327|  */
0328| export function droppedCoverageText(
0329|   dropped: readonly AffectingDroppedRow[],
0330|   certainPhrase: string,
0331|   possiblePhrase: string,
0332| ): string {
0333|   const certain = dropped.filter(({ certain: isCertain }) => isCertain);
0334|   const possible = dropped.filter(({ certain: isCertain }) => !isCertain);
0335|   const rowList = (rows: readonly AffectingDroppedRow[]): string =>
0336|     rows.map(({ entry }) => droppedRowIdentity(entry)).join(', ');
0337|   if (possible.length === 0) return certainPhrase;
0338|   if (certain.length === 0) return possiblePhrase;
0339|   return `${certainPhrase} (${rowList(certain)}) and ${possiblePhrase} (${rowList(possible)})`;
0340| }
0341| 
0342| export interface ValidationIssue {
0343|   code: string;
0344|   severity: 'ERROR' | 'WARNING';
0345|   message: string;
0346|   file?: string;
0347|   row?: number;
0348|   field?: string;
0349| }
0350| 
0351| export interface FileParseResult<T> {
0352|   role: FileRole;
0353|   fileName: string;
0354|   rows: T[];
0355|   issues: ValidationIssue[];
0356|   header: string[];
0357|   /**
0358|    * Data records the tokenizer encountered (fix-4 K-07): parsed rows
0359|    * + dropped records + encountered-but-unprocessed records. The
0360|    * last term is zero for usable files; a whole-file rejection
0361|    * leaves its encountered records unprocessed. Only a row-limit
0362|    * rejection caps the count at the limit plus one (fix-5 L-04);
0363|    * every other rejection reports the full encountered count.
0364|    */
0365|   dataRowCount: number;
0366|   /** Records dropped during parsing, with identity extracted from raw cells. */
0367|   droppedRows: DroppedRow[];
0368|   /**
0369|    * File-level error code when the file was rejected as a whole and
0370|    * no rows could be read (fix-3 M-04); absent for usable files,
0371|    * including valid header-only files.
0372|    */
0373|   unavailableCode?: string;
0374| }
0375| 
0376| export const PRICE_FIELDS = ['symbol', 'date', 'open', 'high', 'low', 'close', 'adj_close', 'volume', 'currency'] as const;
0377| export type PriceField = (typeof PRICE_FIELDS)[number];
0378| export const REQUIRED_PRICE_FIELDS = ['date', 'open', 'high', 'low', 'close', 'volume'] as const satisfies readonly PriceField[];
0379| 
0380| export const ACTION_FIELDS = [
0381|   'symbol', 'ex_date', 'action_type', 'cash_amount', 'currency', 'split_num', 'split_den', 'source_ref',
0382| ] as const;
0383| export type ActionField = (typeof ACTION_FIELDS)[number];
0384| 
0385| export const INTRADAY_FIELDS = [
0386|   'symbol', 'session_date', 'timestamp', 'session', 'open', 'high', 'low', 'close', 'volume',
0387| ] as const;
0388| export type IntradayField = (typeof INTRADAY_FIELDS)[number];
0389| 
0390| /** Maps standard field names to source CSV headers. */
0391| export type ColumnMapping<F extends string = string> = Partial<Record<F, string>>;
0392| 
0393| function isRecord(value: unknown): value is Record<string, unknown> {
0394|   return typeof value === 'object' && value !== null && !Array.isArray(value);
0395| }
0396| 
0397| function isEnumValue<T extends string>(options: readonly T[], value: unknown): value is T {
0398|   return options.some((option) => option === value);
0399| }
0400| 
0401| export function isAuditStatus(value: unknown): value is AuditStatus {
0402|   return isEnumValue(AUDIT_STATUSES, value);
0403| }
0404| 
0405| export function validateAuditConfigShape(value: unknown): string[] {
0406|   if (!isRecord(value)) return ['config must be an object'];
0407| 
0408|   const problems: string[] = [];
0409|   const enums = {
0410|     priceBasis: PRICE_BASES,
0411|     volumeBasis: PRICE_BASES,
0412|     adjCloseSemantics: ADJ_CLOSE_SEMANTICS,
0413|     dividendsFieldSemantics: DIVIDENDS_FIELD_SEMANTICS,
0414|   };
0415|   for (const [field, options] of Object.entries(enums)) {
0416|     if (!isEnumValue(options, value[field])) {
0417|       problems.push(`config.${field} must be one of ${options.join(', ')}`);
0418|     }
0419|   }
0420| 
0421|   for (const field of [
0422|     'priceTolerancePct', 'volumeSupportTolerancePct', 'sessionPriceTolerancePct', 'sessionVolumeTolerancePct',
0423|   ]) {
0424|     const tolerance = value[field];
0425|     if (typeof tolerance !== 'number' || !Number.isFinite(tolerance) || tolerance < 0) {
0426|       problems.push(`config.${field} must be a finite, non-negative number`);
0427|     }
0428|   }
0429|   return problems;
0430| }
0431| 
0432| function validateArray(
0433|   value: unknown,
0434|   path: string,
0435|   problems: string[],
0436|   validateEntry: (entry: unknown, entryPath: string, problems: string[]) => void,
0437| ): void {
0438|   if (!Array.isArray(value)) {
0439|     problems.push(`${path} must be an array`);
0440|     return;
0441|   }
0442|   for (const [index, entry] of value.entries()) {
0443|     validateEntry(entry, `${path}[${index}]`, problems);
0444|   }
0445| }
0446| 
0447| // Book §5 FR-10 and §4.2: every finding carries supporting evidence, counter-evidence,
0448| // alternative explanations, and missing evidence. An empty array states none of these,
0449| // so each of the four must hold at least one explicit entry (e.g. a "none found" entry).
0450| function validateNonEmptyArray(
0451|   value: unknown,
0452|   path: string,
0453|   problems: string[],
0454|   validateEntry: (entry: unknown, entryPath: string, problems: string[]) => void,
0455| ): void {
0456|   if (Array.isArray(value) && value.length === 0) {
0457|     problems.push(`${path} must be a non-empty array`);
0458|     return;
0459|   }
0460|   validateArray(value, path, problems, validateEntry);
0461| }
0462| 
0463| function validateString(value: unknown, path: string, problems: string[]): void {
0464|   if (typeof value !== 'string') problems.push(`${path} must be a string`);
0465| }
0466| 
0467| function validateEvidence(value: unknown, path: string, problems: string[]): void {
0468|   if (!isRecord(value)) {
0469|     problems.push(`${path} must be an object`);
0470|     return;
0471|   }
0472| 
0473|   for (const field of ['formulaId', 'observed', 'explanation']) {
0474|     validateString(value[field], `${path}.${field}`, problems);
0475|   }
0476|   if (value.expected !== undefined) validateString(value.expected, `${path}.expected`, problems);
0477| 
0478|   const { rowRefs } = value;
0479|   if (!Array.isArray(rowRefs) || rowRefs.length === 0) {
0480|     problems.push(`${path}.rowRefs must be a non-empty array`);
0481|     return;
0482|   }
0483|   for (const [index, ref] of rowRefs.entries()) {
0484|     const refPath = `${path}.rowRefs[${index}]`;
0485|     if (!isRecord(ref)) {
0486|       problems.push(`${refPath} must be an object`);
0487|       continue;
0488|     }
0489|     validateString(ref.file, `${refPath}.file`, problems);
0490|     if (typeof ref.row !== 'number' || !Number.isInteger(ref.row) || ref.row <= 0) {
0491|       problems.push(`${refPath}.row must be a positive integer`);
0492|     }
0493|   }
0494| }
0495| 
0496| function validateFinding(value: unknown, path: string, problems: string[]): void {
0497|   if (!isRecord(value)) {
0498|     problems.push(`${path} must be an object`);
0499|     return;
0500|   }
0501| 
0502|   validateString(value.id, `${path}.id`, problems);
0503|   validateString(value.hypothesis, `${path}.hypothesis`, problems);
0504|   if (!isEnumValue(FINDING_CATEGORIES, value.category)) {
0505|     problems.push(`${path}.category must be one of ${FINDING_CATEGORIES.join(', ')}`);
0506|   }
0507|   if (!isAuditStatus(value.status)) {
0508|     problems.push(`${path}.status must be one of ${AUDIT_STATUSES.join(', ')}`);
0509|   }
0510|   if (!isEnumValue(SEVERITIES, value.severity)) {
0511|     problems.push(`${path}.severity must be one of ${SEVERITIES.join(', ')}`);
0512|   }
0513|   for (const field of ['code', 'symbol', 'eventDate']) {
0514|     if (value[field] !== undefined) validateString(value[field], `${path}.${field}`, problems);
0515|   }
0516| 
0517|   validateNonEmptyArray(value.supportingEvidence, `${path}.supportingEvidence`, problems, validateEvidence);
0518|   validateNonEmptyArray(value.counterEvidence, `${path}.counterEvidence`, problems, validateEvidence);
0519|   validateNonEmptyArray(value.alternatives, `${path}.alternatives`, problems, validateString);
0520|   validateNonEmptyArray(value.missingEvidence, `${path}.missingEvidence`, problems, validateString);
0521| }
0522| 
0523| function validateManifestEntry(value: unknown, path: string, problems: string[]): void {
0524|   if (!isRecord(value)) {
0525|     problems.push(`${path} must be an object`);
0526|     return;
0527|   }
0528| 
0529|   if (!isEnumValue(FILE_ROLES, value.role)) {
0530|     problems.push(`${path}.role must be one of ${FILE_ROLES.join(', ')}`);
0531|   }
0532|   validateString(value.fileName, `${path}.fileName`, problems);
0533|   validateString(value.sha256, `${path}.sha256`, problems);
0534|   for (const field of ['byteSize', 'rowCount']) {
0535|     if (typeof value[field] !== 'number') problems.push(`${path}.${field} must be a number`);
0536|   }
0537| }
0538| 
0539| export function validateAuditReportShape(value: unknown): string[] {
0540|   if (!isRecord(value)) return ['report must be an object'];
0541| 
0542|   const problems = validateAuditConfigShape(value.config);
0543|   if (value.schemaVersion !== REPORT_SCHEMA_VERSION) {
0544|     problems.push(`schemaVersion must be ${REPORT_SCHEMA_VERSION}`);
0545|   }
0546|   if (value.rawDataModified !== false) problems.push('rawDataModified must be false');
0547|   validateString(value.appVersion, 'appVersion', problems);
0548|   validateString(value.createdAt, 'createdAt', problems);
0549| 
0550|   const { summary } = value;
0551|   if (isRecord(summary)) {
0552|     for (const status of AUDIT_STATUSES) {
0553|       const count = summary[status];
0554|       if (typeof count !== 'number' || !Number.isInteger(count) || count < 0) {
0555|         problems.push(`summary.${status} must be a non-negative integer`);
0556|       }
0557|     }
0558|   } else {
0559|     problems.push('summary must be an object');
0560|   }
0561| 
0562|   validateArray(value.inputManifest, 'inputManifest', problems, validateManifestEntry);
0563|   validateArray(value.findings, 'findings', problems, validateFinding);
0564|   validateArray(value.limitations, 'limitations', problems, validateString);
0565|   return problems;
0566| }
````

## src/core/validate.ts
SHA-256: 120ce7b8ac279ea55be0d439385e6d6676186df0e9cdd4c6c58abe077efcc6a3
Bytes: 7113
Lines: 176

````text
0001| import { LIMITS, type CorporateAction, type IntradayBar, type PriceRow, type ValidationIssue } from './types';
0002| 
0003| interface ValidationResult<T> {
0004|   rows: T[];
0005|   issues: ValidationIssue[];
0006| }
0007| 
0008| type SourceRow = Pick<PriceRow, 'sourceFile' | 'sourceRow'>;
0009| type OhlcRow = Pick<PriceRow, 'open' | 'high' | 'low' | 'close' | 'sourceFile' | 'sourceRow'>;
0010| 
0011| function rowIssue(
0012|   row: SourceRow,
0013|   code: string,
0014|   message: string,
0015|   field?: string,
0016|   severity: ValidationIssue['severity'] = 'ERROR',
0017| ): ValidationIssue {
0018|   return { code, message, severity, file: row.sourceFile, row: row.sourceRow, field };
0019| }
0020| 
0021| function limitExceeded<T>(code: string, message: string): ValidationResult<T> {
0022|   return { rows: [], issues: [{ code, severity: 'ERROR', message }] };
0023| }
0024| 
0025| function validateOhlc(row: OhlcRow, issues: ValidationIssue[]): void {
0026|   const { open, high, low, close } = row;
0027|   for (const field of ['open', 'high', 'low', 'close'] as const) {
0028|     if (row[field].lte(0)) {
0029|       issues.push(rowIssue(row, 'NON_POSITIVE_PRICE', `${field} must be positive. Received ${row[field]}.`, field));
0030|     }
0031|   }
0032| 
0033|   if (high.lt(low) || high.lt(open) || high.lt(close) || low.gt(open) || low.gt(close)) {
0034|     issues.push(rowIssue(
0035|       row, 'INVALID_OHLC',
0036|       `High and low must bound the open and close. Received open ${open}, high ${high}, low ${low}, close ${close}.`,
0037|     ));
0038|   }
0039| }
0040| 
0041| export function validatePriceRows(rows: PriceRow[]): ValidationResult<PriceRow> {
0042|   if (rows.length > LIMITS.maxPriceRows) {
0043|     return limitExceeded('TOO_MANY_ROWS', `Received ${rows.length} price rows. The limit is ${LIMITS.maxPriceRows}.`);
0044|   }
0045| 
0046|   const symbolCount = new Set(rows.map((row) => row.symbol)).size;
0047|   if (symbolCount > LIMITS.maxSymbols) {
0048|     return limitExceeded('TOO_MANY_SYMBOLS', `Received ${symbolCount} symbols. The limit is ${LIMITS.maxSymbols}.`);
0049|   }
0050| 
0051|   const datesBySymbol = new Map<string, Set<string>>();
0052|   const currencies = new Map<string, string>();
0053|   const issues: ValidationIssue[] = [];
0054|   const validRows: PriceRow[] = [];
0055| 
0056|   for (const row of rows) {
0057|     const issueCount = issues.length;
0058|     const { symbol, date, currency, adjClose } = row;
0059| 
0060|     validateOhlc(row, issues);
0061|     // The CSV parser already rejects negative volume, but validation must also
0062|     // catch rows constructed by any other path.
0063|     if (row.volume < 0n) {
0064|       issues.push(rowIssue(row, 'INVALID_VOLUME', `volume must be non-negative. Received ${row.volume}.`, 'volume'));
0065|     }
0066|     if (adjClose?.lte(0)) {
0067|       issues.push(rowIssue(row, 'NON_POSITIVE_PRICE', `adj_close must be positive. Received ${adjClose}.`, 'adj_close'));
0068|     }
0069| 
0070|     // R-24: an invalid row must not occupy the (symbol, date) dedupe key
0071|     // or the symbol's currency slot — the first *valid* row wins, and a
0072|     // later valid row for the same key survives when the earlier row was
0073|     // rejected. Two valid rows for one key still yield DUPLICATE.
0074|     if (issues.length === issueCount) {
0075|       const dates = datesBySymbol.get(symbol);
0076|       if (dates?.has(date)) {
0077|         issues.push(rowIssue(row, 'DUPLICATE_SYMBOL_DATE', `Duplicate price row for ${JSON.stringify(symbol)} on ${date}.`));
0078|       } else {
0079|         if (currency !== undefined) {
0080|           const expected = currencies.get(symbol);
0081|           if (expected !== undefined && currency !== expected) {
0082|             issues.push(rowIssue(
0083|               row, 'CURRENCY_CONFLICT',
0084|               `Currency ${JSON.stringify(currency)} conflicts with ${JSON.stringify(expected)} for ${JSON.stringify(symbol)}.`,
0085|               'currency',
0086|             ));
0087|           }
0088|         }
0089|         if (issues.length === issueCount) {
0090|           if (dates) dates.add(date);
0091|           else datesBySymbol.set(symbol, new Set([date]));
0092|           if (currency !== undefined && !currencies.has(symbol)) currencies.set(symbol, currency);
0093|         }
0094|       }
0095|     }
0096| 
0097|     if (issues.length === issueCount) validRows.push(row);
0098|   }
0099| 
0100|   return { rows: validRows, issues };
0101| }
0102| 
0103| export function validateActions(rows: CorporateAction[]): ValidationResult<CorporateAction> {
0104|   if (rows.length > LIMITS.maxActionRows) {
0105|     return limitExceeded('TOO_MANY_ROWS', `Received ${rows.length} action rows. The limit is ${LIMITS.maxActionRows}.`);
0106|   }
0107| 
0108|   const issues: ValidationIssue[] = [];
0109|   const validRows: CorporateAction[] = [];
0110|   for (const row of rows) {
0111|     const { actionType, splitNum, splitDen, cashAmount } = row;
0112|     const issueCount = issues.length;
0113|     if (actionType === 'stock_split' || actionType === 'reverse_split') {
0114|       if (splitNum === undefined) {
0115|         issues.push(rowIssue(row, 'MISSING_ACTION_FIELD', `${actionType} requires split_num.`, 'split_num'));
0116|       }
0117|       if (splitDen === undefined) {
0118|         issues.push(rowIssue(row, 'MISSING_ACTION_FIELD', `${actionType} requires split_den.`, 'split_den'));
0119|       }
0120|       if (splitNum !== undefined && splitDen !== undefined) {
0121|         const validDirection = actionType === 'stock_split' ? splitNum > splitDen : splitNum < splitDen;
0122|         if (splitNum <= 0n || splitDen <= 0n || !validDirection) {
0123|           issues.push(rowIssue(row, 'INVALID_SPLIT_RATIO', `The ratio ${splitNum}:${splitDen} is invalid for ${actionType}.`));
0124|         }
0125|       }
0126|       if (cashAmount !== undefined) {
0127|         issues.push(rowIssue(
0128|           row, 'UNEXPECTED_FIELD', `Unexpected cash_amount ${cashAmount} on a ${actionType} row.`,
0129|           'cash_amount', 'WARNING',
0130|         ));
0131|       }
0132|     } else {
0133|       if (cashAmount === undefined) {
0134|         issues.push(rowIssue(row, 'MISSING_ACTION_FIELD', `${actionType} requires cash_amount.`, 'cash_amount'));
0135|       } else if (cashAmount.lte(0)) {
0136|         issues.push(rowIssue(row, 'INVALID_CASH_AMOUNT', `cash_amount must be positive. Received ${cashAmount}.`, 'cash_amount'));
0137|       }
0138|       // Symmetric with cash_amount on a split row: warn, but keep the row.
0139|       if (splitNum !== undefined) {
0140|         issues.push(rowIssue(
0141|           row, 'UNEXPECTED_FIELD', `Unexpected split_num ${splitNum} on a ${actionType} row.`,
0142|           'split_num', 'WARNING',
0143|         ));
0144|       }
0145|       if (splitDen !== undefined) {
0146|         issues.push(rowIssue(
0147|           row, 'UNEXPECTED_FIELD', `Unexpected split_den ${splitDen} on a ${actionType} row.`,
0148|           'split_den', 'WARNING',
0149|         ));
0150|       }
0151|     }
0152| 
0153|     if (!issues.slice(issueCount).some((issue) => issue.severity === 'ERROR')) validRows.push(row);
0154|   }
0155| 
0156|   return { rows: validRows, issues };
0157| }
0158| 
0159| export function validateIntradayRows(rows: IntradayBar[]): ValidationResult<IntradayBar> {
0160|   if (rows.length > LIMITS.maxIntradayRows) {
0161|     return limitExceeded('TOO_MANY_ROWS', `Received ${rows.length} intraday rows. The limit is ${LIMITS.maxIntradayRows}.`);
0162|   }
0163| 
0164|   const issues: ValidationIssue[] = [];
0165|   const validRows: IntradayBar[] = [];
0166|   for (const row of rows) {
0167|     const issueCount = issues.length;
0168|     validateOhlc(row, issues);
0169|     if (row.volume < 0n) {
0170|       issues.push(rowIssue(row, 'INVALID_VOLUME', `volume must be non-negative. Received ${row.volume}.`, 'volume'));
0171|     }
0172|     if (issues.length === issueCount) validRows.push(row);
0173|   }
0174| 
0175|   return { rows: validRows, issues };
0176| }
````

## src/data/.gitkeep
SHA-256: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
Bytes: 0
Lines: 0

````text
````
EOF-NO-NEWLINE

## src/data/demo-aa05-actions.csv
SHA-256: 5fffb9de03d59a6de002d52f8c06d66fcc5d3ae04f503cc834459bded7d461d0
Bytes: 211
Lines: 3

````text
0001| symbol,ex_date,action_type,cash_amount,currency,split_num,split_den,source_ref
0002| SYNTH,2026-06-15,cash_dividend,1.20,USD,,,synthetic-fixture
0003| SYNTH,2026-06-15,capital_gain_distribution,3.00,USD,,,synthetic-fixture
````

## src/data/demo-aa05-prices.csv
SHA-256: 7a50440526feca4d07aa26d41950b384cd10b98991230a1427df7b900ae0abd3
Bytes: 264
Lines: 5

````text
0001| symbol,date,open,high,low,close,adj_close,volume,currency
0002| SYNTH,2026-06-11,99.5,101,98.5,100,95.8,1000000,USD
0003| SYNTH,2026-06-12,99.5,101,98.5,100,95.8,1000000,USD
0004| SYNTH,2026-06-15,99.5,101,98.5,100,100,1000000,USD
0005| SYNTH,2026-06-16,99.5,101,98.5,100,100,1000000,USD
````

## src/io/.gitkeep
SHA-256: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
Bytes: 0
Lines: 0

````text
````
EOF-NO-NEWLINE

## src/io/csv.ts
SHA-256: 581a8564237273b6f9d62fb7d218e7ad7a736861459945c87033a527b3362d12
Bytes: 36495
Lines: 868

````text
0001| import Decimal from 'decimal.js';
0002| // No third-party CSV parser: papaparse's bundle carries an XHR-based
0003| // NetworkStreamer, which would put network literals into the shipped
0004| // code (R-26). tokenizeCsv below implements the exact record/quote
0005| // semantics this module relies on.
0006| import {
0007|   ACTION_FIELDS,
0008|   ACTION_TYPES,
0009|   INTRADAY_FIELDS,
0010|   LIMITS,
0011|   PRICE_FIELDS,
0012|   REQUIRED_PRICE_FIELDS,
0013|   SESSION_LABELS,
0014|   type ActionField,
0015|   type ColumnMapping,
0016|   type CorporateAction,
0017|   type FileParseResult,
0018|   type FileRole,
0019|   type IntradayBar,
0020|   type IntradayField,
0021|   type PriceField,
0022|   type PriceRow,
0023|   type ValidationIssue,
0024| } from '../core/types';
0025| 
0026| export const HEADER_ALIASES = {
0027|   adjusted_close: 'adj_close',
0028|   exdate: 'ex_date',
0029|   ticker: 'symbol',
0030| } as const;
0031| 
0032| const STANDARD_FIELDS = new Set<string>([...PRICE_FIELDS, ...ACTION_FIELDS, ...INTRADAY_FIELDS]);
0033| // symbol is not a required column: like prices/intraday, a defaultSymbol fills it
0034| // when the column is absent, and its absence without one reports MISSING_SYMBOL.
0035| const REQUIRED_ACTION_FIELDS = ['ex_date', 'action_type'] as const;
0036| const REQUIRED_INTRADAY_FIELDS = [
0037|   'session_date', 'timestamp', 'session', 'open', 'high', 'low', 'close', 'volume',
0038| ] as const;
0039| const DECIMAL_PATTERN = /^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/;
0040| // Fix-3 M-10: a signed integer is a parsed value, not a parse
0041| // failure. The optional sign parses to bigint and domain violations
0042| // (negative volume, non-positive split parts) are reported by
0043| // validation as deterministic contradictions.
0044| const INTEGER_PATTERN = /^[+-]?\d+$/;
0045| const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
0046| const TIMESTAMP_PATTERN = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)(Z|[+-]\d{2}:\d{2})?$/;
0047| 
0048| function normalizeHeader(value: string): string {
0049|   const normalized = value.trim().toLowerCase().replace(/[\s-]+/g, '_');
0050|   return Object.hasOwn(HEADER_ALIASES, normalized)
0051|     ? HEADER_ALIASES[normalized as keyof typeof HEADER_ALIASES]
0052|     : normalized;
0053| }
0054| 
0055| function describeValue(value: string): string {
0056|   return JSON.stringify(value.length > 100 ? value.slice(0, 100) + '…' : value);
0057| }
0058| 
0059| /**
0060|  * Calendar validity for a YYYY-MM-DD string (shape plus real month/day,
0061|  * leap years included). Shared by the formal date parser and dropped-row
0062|  * attribution (fix-2 N-02): a shape-valid but calendar-invalid date such
0063|  * as 2026-02-30 must not attribute a dropped row to a nonexistent day.
0064|  */
0065| export function isCalendarDate(value: string): boolean {
0066|   if (!DATE_PATTERN.test(value)) return false;
0067|   const year = Number(value.slice(0, 4));
0068|   const month = Number(value.slice(5, 7));
0069|   const day = Number(value.slice(8));
0070|   const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
0071|   const daysInMonth = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
0072|   return day >= 1 && day <= (daysInMonth[month - 1] ?? 0);
0073| }
0074| 
0075| interface TokenizerError {
0076|   code: string;
0077|   message: string;
0078|   /** Field the error occurred in; its recovered value is unreliable. */
0079|   fieldIndex: number;
0080| }
0081| 
0082| interface TokenizedRecord {
0083|   cells: string[];
0084|   /**
0085|    * Number of fields the tokenizer produced for this record (fix-4
0086|    * K-01): together with unterminatedFieldIndex this is the input to
0087|    * the alignment-provability judgment — a field's column alignment
0088|    * is provable only when fieldCount equals the header field count
0089|    * and the field sits before any unterminated quote.
0090|    */
0091|   fieldCount: number;
0092|   /** One-based physical line where the record starts. */
0093|   startLine: number;
0094|   /**
0095|    * Every tokenizer error in the record (fix-3 M-01): each malformed
0096|    * field is recorded, not just the first, so dropped-row attribution
0097|    * can mark every polluted field unreliable. An unterminated quote
0098|    * adds its own error and sets unterminatedFieldIndex.
0099|    */
0100|   errors: TokenizerError[];
0101|   /** Field index of an unterminated quote; it and every later field are swallowed. */
0102|   unterminatedFieldIndex?: number;
0103|   /**
0104|    * Physical lines after startLine swallowed by an unterminated quote
0105|    * (fix-3 M-02): each becomes its own dropped record with fully
0106|    * unreliable attribution, so swallowed input never vanishes silently.
0107|    */
0108|   swallowedLines: number[];
0109| }
0110| 
0111| /**
0112|  * The tokenizer error a record is reported under: an unterminated quote
0113|  * outranks malformed trailing quotes (it also swallows the file tail);
0114|  * otherwise the first malformed field. All errors still mark their
0115|  * fields unreliable for attribution.
0116|  */
0117| function primaryTokenizerError(record: TokenizedRecord): TokenizerError {
0118|   return record.errors.find((entry) => entry.code === 'PARSE_UNTERMINATED_QUOTE')
0119|     ?? record.errors[0]!;
0120| }
0121| 
0122| function countPhysicalLines(text: string, from: number, to: number): number {
0123|   let lines = 0;
0124|   for (let index = from; index < to; index += 1) {
0125|     const char = text[index];
0126|     if (char === '\r') {
0127|       lines += 1;
0128|       if (text[index + 1] === '\n') index += 1;
0129|     } else if (char === '\n') {
0130|       lines += 1;
0131|     }
0132|   }
0133|   return lines;
0134| }
0135| 
0136| /**
0137|  * Fix-2 N-11: one tokenizer state machine splits records, extracts
0138|  * cells, and reports each record's physical start line, so record
0139|  * boundaries can never diverge between a scan pass and a parse pass
0140|  * (the old two-pass design rejected whole files with
0141|  * PARSE_STRUCTURE_MISMATCH on malformed trailing quotes).
0142|  *
0143|  * Semantics:
0144|  * - a quote opens a quoted field only at field start (C-02: a quote
0145|  *   inside an unquoted field, e.g. symbol AB"CD, is literal text);
0146|  *   inside quotes `""` is an escaped quote and separators/delimiters
0147|  *   are literal (physical lines still advance);
0148|  * - a closing quote followed by a character other than a delimiter,
0149|  *   separator, or EOF is malformed: the record carries an INVALID_CSV
0150|  *   error, the field continues as unquoted text to the next delimiter,
0151|  *   and the record is dropped with its true start line while later
0152|  *   records parse normally;
0153|  * - a quoted field unterminated at EOF carries a
0154|  *   PARSE_UNTERMINATED_QUOTE error on its record;
0155|  * - every separator ends a record, so text ending in a separator
0156|  *   yields a trailing single-empty-field record; empty text yields [].
0157|  */
0158| function tokenizeCsv(text: string): TokenizedRecord[] {
0159|   if (text === '') return [];
0160|   // Fast path: no quotes and no CR means records are plain lines.
0161|   if (!text.includes('"') && !text.includes('\r')) {
0162|     return text.split('\n').map((lineText, index) => {
0163|       const cells = lineText.split(',');
0164|       return {
0165|         cells,
0166|         fieldCount: cells.length,
0167|         startLine: index + 1,
0168|         errors: [],
0169|         swallowedLines: [],
0170|       };
0171|     });
0172|   }
0173| 
0174|   const records: TokenizedRecord[] = [];
0175|   const length = text.length;
0176|   let index = 0;
0177|   let line = 1;
0178| 
0179|   for (;;) {
0180|     const startLine = line;
0181|     const cells: string[] = [];
0182|     const errors: TokenizerError[] = [];
0183|     let unterminatedFieldIndex: number | undefined;
0184|     let swallowedLines: number[] = [];
0185| 
0186|     for (;;) {
0187|       if (text[index] === '"') {
0188|         const segments: string[] = [];
0189|         let segmentStart = index + 1;
0190|         index += 1;
0191|         let closed = false;
0192|         while (index < length) {
0193|           const quote = text.indexOf('"', index);
0194|           if (quote === -1) {
0195|             index = length;
0196|             break;
0197|           }
0198|           line += countPhysicalLines(text, segmentStart, quote);
0199|           if (text[quote + 1] === '"') {
0200|             segments.push(text.slice(segmentStart, quote), '"');
0201|             index = quote + 2;
0202|             segmentStart = index;
0203|             continue;
0204|           }
0205|           segments.push(text.slice(segmentStart, quote));
0206|           index = quote + 1;
0207|           closed = true;
0208|           break;
0209|         }
0210|         if (!closed) {
0211|           line += countPhysicalLines(text, segmentStart, length);
0212|           segments.push(text.slice(segmentStart, length));
0213|           unterminatedFieldIndex = cells.length;
0214|           errors.push({
0215|             code: 'PARSE_UNTERMINATED_QUOTE', message: 'Quoted field unterminated',
0216|             fieldIndex: cells.length,
0217|           });
0218|           // Fix-3 M-02: report every physical line the unterminated
0219|           // field swallowed. The line at EOF counts only when it holds
0220|           // characters; a trailing separator inside the quote leaves an
0221|           // empty final line that is not a swallowed record.
0222|           const lastChar = text[length - 1];
0223|           const lastSwallowedLine = lastChar === '\n' || lastChar === '\r' ? line - 1 : line;
0224|           swallowedLines = [];
0225|           for (let swallowed = startLine + 1; swallowed <= lastSwallowedLine; swallowed += 1) {
0226|             swallowedLines.push(swallowed);
0227|           }
0228|           cells.push(segments.join(''));
0229|           index = length;
0230|         } else {
0231|           const next = text[index];
0232|           if (next === undefined || next === ',' || next === '\r' || next === '\n') {
0233|             cells.push(segments.join(''));
0234|           } else {
0235|             errors.push({
0236|               code: 'INVALID_CSV', message: 'Trailing quote on quoted field is malformed',
0237|               fieldIndex: cells.length,
0238|             });
0239|             let end = index;
0240|             while (end < length && text[end] !== ',' && text[end] !== '\r' && text[end] !== '\n') end += 1;
0241|             segments.push(text.slice(index, end));
0242|             cells.push(segments.join(''));
0243|             index = end;
0244|           }
0245|         }
0246|       } else {
0247|         let end = length;
0248|         const comma = text.indexOf(',', index);
0249|         if (comma !== -1 && comma < end) end = comma;
0250|         const lf = text.indexOf('\n', index);
0251|         if (lf !== -1 && lf < end) end = lf;
0252|         const cr = text.indexOf('\r', index);
0253|         if (cr !== -1 && cr < end) end = cr;
0254|         cells.push(text.slice(index, end));
0255|         index = end;
0256|       }
0257| 
0258|       if (index >= length) {
0259|         records.push({ cells, fieldCount: cells.length, startLine, errors, unterminatedFieldIndex, swallowedLines });
0260|         return records;
0261|       }
0262|       if (text[index] === ',') {
0263|         index += 1;
0264|         if (index >= length) {
0265|           cells.push('');
0266|           records.push({ cells, fieldCount: cells.length, startLine, errors, unterminatedFieldIndex, swallowedLines });
0267|           return records;
0268|         }
0269|         continue;
0270|       }
0271|       // Separator: the record is complete.
0272|       index += text[index] === '\r' && text[index + 1] === '\n' ? 2 : 1;
0273|       line += 1;
0274|       records.push({ cells, fieldCount: cells.length, startLine, errors, unterminatedFieldIndex, swallowedLines });
0275|       if (index >= length) {
0276|         records.push({ cells: [''], fieldCount: 1, startLine: line, errors: [], swallowedLines: [] });
0277|         return records;
0278|       }
0279|       break;
0280|     }
0281|   }
0282| }
0283| 
0284| /**
0285|  * R-23: parses the first CSV record (the header) with the same
0286|  * tokenizer as the full parser, so the import preview offers exactly
0287|  * the columns the parser will see — including quoted headers
0288|  * containing commas or line breaks. Returns trimmed header cells.
0289|  */
0290| export function parseHeaderRecord(text: string): string[] {
0291|   const content = text.replace(/^\uFEFF/, '');
0292|   if (content === '') return [];
0293|   const [header] = tokenizeCsv(content);
0294|   return header === undefined ? [] : header.cells.map((cell) => cell.trim());
0295| }
0296| 
0297| // Decimal construction dominates large-file parsing; Decimals are
0298| // immutable, so repeated literals (the common case in price files)
0299| // share one instance through a bounded cache.
0300| const DECIMAL_CACHE_LIMIT = 8192;
0301| const decimalCache = new Map<string, Decimal>();
0302| 
0303| function internDecimal(value: string): Decimal {
0304|   const cached = decimalCache.get(value);
0305|   if (cached !== undefined) return cached;
0306|   const decimal = new Decimal(value);
0307|   if (decimalCache.size >= DECIMAL_CACHE_LIMIT) decimalCache.clear();
0308|   decimalCache.set(value, decimal);
0309|   return decimal;
0310| }
0311| 
0312| type MappingOptions<F extends string> = { mapping?: ColumnMapping<F> };
0313| type SymbolOptions<F extends string> = MappingOptions<F> & { defaultSymbol?: string };
0314| 
0315| interface CsvSchema<F extends string> {
0316|   role: FileRole;
0317|   fields: readonly F[];
0318|   required: readonly F[];
0319|   maxRows: number;
0320| }
0321| 
0322| const PRICE_SCHEMA: CsvSchema<PriceField> = {
0323|   role: 'prices', fields: PRICE_FIELDS, required: REQUIRED_PRICE_FIELDS, maxRows: LIMITS.maxPriceRows,
0324| };
0325| const ACTION_SCHEMA: CsvSchema<ActionField> = {
0326|   role: 'actions', fields: ACTION_FIELDS, required: REQUIRED_ACTION_FIELDS, maxRows: LIMITS.maxActionRows,
0327| };
0328| const INTRADAY_SCHEMA: CsvSchema<IntradayField> = {
0329|   role: 'intraday', fields: INTRADAY_FIELDS, required: REQUIRED_INTRADAY_FIELDS, maxRows: LIMITS.maxIntradayRows,
0330| };
0331| 
0332| function emptyResult<T>(role: FileRole, fileName: string): FileParseResult<T> {
0333|   return { role, fileName, rows: [], issues: [], header: [], dataRowCount: 0, droppedRows: [] };
0334| }
0335| 
0336| function fileTooLarge<T>(result: FileParseResult<T>, byteSize: number): FileParseResult<T> {
0337|   result.unavailableCode = 'FILE_TOO_LARGE';
0338|   result.issues.push({
0339|     code: 'FILE_TOO_LARGE',
0340|     severity: 'ERROR',
0341|     file: result.fileName,
0342|     message: `The file has ${byteSize} bytes. The limit is ${LIMITS.maxFileBytes} bytes.`,
0343|   });
0344|   return result;
0345| }
0346| 
0347| function resolveColumns<F extends string>(
0348|   schema: CsvSchema<F>,
0349|   header: string[],
0350|   options: SymbolOptions<F>,
0351|   report: (code: string, message: string, field?: string) => void,
0352| ): Map<string, number> | undefined {
0353|   const normalized = header.map(normalizeHeader);
0354|   const byHeader = new Map<string, number[]>();
0355|   const prefixes = new Set<string>();
0356|   for (const [index, name] of normalized.entries()) {
0357|     const indices = byHeader.get(name);
0358|     if (indices) indices.push(index);
0359|     else byHeader.set(name, [index]);
0360| 
0361|     const prefix = /^(.+?)_(adj_close|open|high|low|close|volume)$/.exec(name)?.[1];
0362|     if (prefix && !STANDARD_FIELDS.has(name)) prefixes.add(prefix);
0363|   }
0364|   if (prefixes.size >= 2) {
0365|     report('AMBIGUOUS_STRUCTURE', `The header contains multiple price column prefixes, including ${[...prefixes].slice(0, 2).map(describeValue).join(' and ')}.`);
0366|     return;
0367|   }
0368| 
0369|   const columns = new Map<string, number>();
0370|   const claimed = new Map<number, F>();
0371|   for (const field of schema.fields) {
0372|     const mappedName = options.mapping?.[field];
0373|     // R-22: '' is the explicit "do not read this column" sentinel. A
0374|     // required field mapped to '' is a missing required column; an
0375|     // optional field mapped to '' contributes no values (symbol falls
0376|     // back to the default symbol, exactly as when its column is absent).
0377|     if (mappedName === '') {
0378|       if (schema.required.includes(field)) {
0379|         report('MISSING_REQUIRED_COLUMN', `The required column ${field} is explicitly unmapped.`, field);
0380|       } else if (field === 'symbol' && options.defaultSymbol === undefined) {
0381|         report('MISSING_SYMBOL', 'A symbol column or a default symbol is required.', field);
0382|       }
0383|       continue;
0384|     }
0385|     const indices = byHeader.get(mappedName === undefined ? field : normalizeHeader(mappedName));
0386|     if (!indices) {
0387|       if (mappedName !== undefined) {
0388|         report('MISSING_REQUIRED_COLUMN', `The column ${describeValue(mappedName)} mapped to ${field} is missing.`, field);
0389|       } else if (schema.required.includes(field)) {
0390|         report('MISSING_REQUIRED_COLUMN', `The required column ${field} is missing.`, field);
0391|       } else if (field === 'symbol' && options.defaultSymbol === undefined) {
0392|         report('MISSING_SYMBOL', 'A symbol column or a default symbol is required.', field);
0393|       }
0394|       continue;
0395|     }
0396| 
0397|     const [index] = indices;
0398|     if (index === undefined || indices.length > 1) {
0399|       report('AMBIGUOUS_STRUCTURE', `Multiple columns resolve to ${field}.`, field);
0400|       continue;
0401|     }
0402|     const previousField = claimed.get(index);
0403|     if (previousField !== undefined) {
0404|       report('AMBIGUOUS_STRUCTURE', `Column ${describeValue(header[index] ?? '')} resolves to both ${previousField} and ${field}.`, field);
0405|       continue;
0406|     }
0407|     columns.set(field, index);
0408|     claimed.set(index, field);
0409|   }
0410|   return columns;
0411| }
0412| 
0413| function isBlank(cells: string[]): boolean {
0414|   return cells.every((cell) => cell.trim() === '');
0415| }
0416| 
0417| function parseCsv<T, F extends string>(
0418|   text: string,
0419|   fileName: string,
0420|   schema: CsvSchema<F>,
0421|   options: SymbolOptions<F>,
0422|   readRow: (record: CsvRecord) => T | undefined,
0423| ): FileParseResult<T> {
0424|   const result = emptyResult<T>(schema.role, fileName);
0425|   const byteSize = new TextEncoder().encode(text).length;
0426|   if (byteSize > LIMITS.maxFileBytes) return fileTooLarge(result, byteSize);
0427| 
0428|   const report = (code: string, message: string, field?: string) => {
0429|     result.issues.push({ code, message, severity: 'ERROR', file: fileName, field });
0430|   };
0431|   const content = text.replace(/^\uFEFF/, '');
0432|   if (content === '') {
0433|     report('EMPTY_FILE', 'The CSV file is empty.');
0434|     result.unavailableCode = 'EMPTY_FILE';
0435|     return result;
0436|   }
0437| 
0438|   const records = tokenizeCsv(content);
0439|   const [headerRecord] = records;
0440|   if (!headerRecord) {
0441|     report('EMPTY_FILE', 'The CSV file is empty.');
0442|     result.unavailableCode = 'EMPTY_FILE';
0443|     return result;
0444|   }
0445|   // Fix-3 M-07 + fix-4 K-07 rowCount contract, cap scope narrowed
0446|   // by fix-5 L-04: counting and per-row processing share one
0447|   // ignorable standard — a record is a pure blank line only when
0448|   // it carries no tokenizer error and every cell is blank.
0449|   // dataRowCount (the manifest rowCount) is the number of data
0450|   // records the tokenizer encountered, pure blank lines excluded,
0451|   // an unterminated record counting once per physical line it
0452|   // spans. For a usable file it reconciles exactly as parsed rows
0453|   // + dropped records. When the file is rejected as a whole, the
0454|   // encountered records were neither parsed nor dropped, so the
0455|   // reconciliation is parsed + dropped + encountered-but-
0456|   // unprocessed. Header tokenizer errors and MULTI_LAYER_HEADER
0457|   // take precedence over the row limit and report the full
0458|   // encountered count even past the limit. Header structure is
0459|   // checked after the row limit. Past the limit, TOO_MANY_ROWS
0460|   // reports a disclosed count capped at the limit plus one and
0461|   // the structure defect is not separately reported. At or below
0462|   // the limit, a structure rejection reports the full encountered
0463|   // count. Files rejected before tokenization (oversized,
0464|   // invalid UTF-8, empty) encountered no data records and report 0.
0465|   const isIgnorable = (record: TokenizedRecord): boolean =>
0466|     record.errors.length === 0 && isBlank(record.cells);
0467|   const countEncountered = (): string[] | undefined => {
0468|     let first: string[] | undefined;
0469|     for (let index = 1; index < records.length; index += 1) {
0470|       const record = records[index]!;
0471|       if (isIgnorable(record)) continue;
0472|       first ??= record.cells;
0473|       result.dataRowCount += 1 + record.swallowedLines.length;
0474|     }
0475|     return first;
0476|   };
0477|   if (headerRecord.errors.length > 0) {
0478|     const primary = primaryTokenizerError(headerRecord);
0479|     result.issues.push({
0480|       code: primary.code, severity: 'ERROR', file: fileName,
0481|       row: 1, message: primary.message,
0482|     });
0483|     result.unavailableCode = primary.code;
0484|     // Lines swallowed by an unterminated quote in the header itself
0485|     // are encountered data lines too (K-07), counted in full
0486|     // (fix-5 L-04: a header tokenizer rejection never caps the count).
0487|     result.dataRowCount = headerRecord.swallowedLines.length;
0488|     countEncountered();
0489|     return result;
0490|   }
0491|   const header = headerRecord.cells;
0492| 
0493|   result.header = header.map((cell) => cell.trim());
0494|   const firstDataRecord = countEncountered();
0495| 
0496|   const headerCellCount = firstDataRecord?.filter((cell) => STANDARD_FIELDS.has(normalizeHeader(cell))).length ?? 0;
0497|   if (headerCellCount >= 2) {
0498|     report('MULTI_LAYER_HEADER', 'The first data record contains multiple column names. Use a single header record.');
0499|     result.unavailableCode = 'MULTI_LAYER_HEADER';
0500|     return result;
0501|   }
0502|   if (result.dataRowCount > schema.maxRows) {
0503|     // Fix-5 L-04: the row-limit rejection is the only path that
0504|     // caps the encountered count, at the limit plus one; the cap
0505|     // is disclosed here and in the report limitations.
0506|     result.dataRowCount = schema.maxRows + 1;
0507|     report(
0508|       'TOO_MANY_ROWS',
0509|       `The file has more than ${schema.maxRows} data rows `
0510|       + `(counting stopped at ${result.dataRowCount} encountered records; `
0511|       + `the true record count may be higher). The limit is ${schema.maxRows}.`,
0512|     );
0513|     result.unavailableCode = 'TOO_MANY_ROWS';
0514|     return result;
0515|   }
0516| 
0517|   const columns = resolveColumns(schema, result.header, options, report);
0518|   if (!columns || result.issues.length > 0) {
0519|     // Header structure rejection: the file as a whole is unavailable
0520|     // (fix-3 M-04), under the first structural error code.
0521|     result.unavailableCode = result.issues.find((issue) => issue.severity === 'ERROR')?.code
0522|       ?? 'AMBIGUOUS_STRUCTURE';
0523|     return result;
0524|   }
0525| 
0526|   const knownIndices = new Set(columns.values());
0527|   for (const [index, field] of header.entries()) {
0528|     if (!knownIndices.has(index)) {
0529|       result.issues.push({
0530|         code: 'UNKNOWN_COLUMN', severity: 'WARNING', file: fileName, field,
0531|         message: `Ignoring unknown column ${describeValue(field)}.`,
0532|       });
0533|     }
0534|   }
0535| 
0536|   // Dropped records keep an identity extracted from their raw cells so the
0537|   // audit checks can attribute the loss to a symbol and date (R-04/R-05)
0538|   // instead of judging the surviving rows as if nothing were missing.
0539|   const rawValue = (cells: string[], field: string): string | undefined => {
0540|     const columnIndex = columns.get(field);
0541|     if (columnIndex === undefined) return undefined;
0542|     const value = cells[columnIndex]?.trim();
0543|     return value === undefined || value === '' ? undefined : value;
0544|   };
0545|   const rawDate = (cells: string[], field: string): string | undefined => {
0546|     const value = rawValue(cells, field);
0547|     // Fix-2 N-02: attribution reuses the formal calendar validation, so a
0548|     // calendar-invalid date leaves the dropped row unattributable instead
0549|     // of filing it under a day that can never be checked.
0550|     return value !== undefined && isCalendarDate(value) ? value : undefined;
0551|   };
0552|   const noteDropped = (
0553|     cells: string[], sourceRow: number, code: string,
0554|     detail?: { tokenized?: TokenizedRecord; swallowed?: boolean },
0555|   ) => {
0556|     // Fix-3 per-field reliability (M-01/M-08), tightened by fix-4
0557|     // K-01 (alignment provability): a field's recovered value is a
0558|     // guess when the field itself was malformed (every malformed
0559|     // field counts, not just the first), when an unterminated quote
0560|     // swallows it, when the whole physical line was swallowed, or
0561|     // when the field's column alignment cannot be proven. Alignment
0562|     // is provable only when the record's field count equals the
0563|     // header field count AND the field sits before any unterminated
0564|     // quote's opening position (the quote then occupies the last
0565|     // column, and the count proof works exactly as for an ordinary
0566|     // record). Fix-3 exempted unterminated records from the count
0567|     // check, but an extra cell written before the quote shifts every
0568|     // later field while the count stays unprovable — including the
0569|     // early-quote case (fieldCount < header, R4 variant F), where
0570|     // shifted values can still look plausible. When alignment is
0571|     // unprovable, that field and every field after it are unreliable
0572|     // attribution; since the count condition is record-wide, an
0573|     // unprovable count makes every attribution field unreliable.
0574|     const fieldCount = detail?.tokenized?.fieldCount ?? cells.length;
0575|     const alignmentProvable = detail?.swallowed !== true && fieldCount === header.length;
0576|     const fieldClean = (field: string): boolean => {
0577|       if (!alignmentProvable) return false;
0578|       const tokenized = detail?.tokenized;
0579|       if (tokenized === undefined) return true;
0580|       const columnIndex = columns.get(field);
0581|       if (columnIndex === undefined) return true;
0582|       if (tokenized.unterminatedFieldIndex !== undefined
0583|         && columnIndex >= tokenized.unterminatedFieldIndex) return false;
0584|       return !tokenized.errors.some((entry) => entry.fieldIndex === columnIndex);
0585|     };
0586|     // Fix-2 N-02: the default symbol fills attribution only when no
0587|     // symbol column is mapped (the same condition under which the formal
0588|     // parser would use it). A mapped-but-empty symbol cell is
0589|     // unattributable, never silently the default symbol's row.
0590|     let symbol: string | undefined;
0591|     let reliableSymbol = false;
0592|     if (columns.has('symbol')) {
0593|       const value = rawValue(cells, 'symbol');
0594|       reliableSymbol = fieldClean('symbol') && value !== undefined;
0595|       symbol = reliableSymbol ? value : undefined;
0596|     } else if (alignmentProvable && options.defaultSymbol?.trim()) {
0597|       symbol = options.defaultSymbol;
0598|       reliableSymbol = true;
0599|     }
0600|     const dateField = schema.role === 'prices' ? 'date'
0601|       : schema.role === 'intraday' ? 'session_date' : 'ex_date';
0602|     const dateValue = rawDate(cells, dateField);
0603|     const reliableDate = fieldClean(dateField) && dateValue !== undefined;
0604|     const actionTypeValue = schema.role === 'actions'
0605|       ? rawValue(cells, 'action_type')?.toLowerCase()
0606|       : undefined;
0607|     // Fix-4 K-06: action_type reliability uses the field's formal
0608|     // validation (membership in ACTION_TYPES), the same standard as
0609|     // calendar validity for dates. An enum-invalid value such as
0610|     // "mistyped" is unreliable attribution, never a known type.
0611|     const reliableActionType = schema.role === 'actions'
0612|       && fieldClean('action_type') && actionTypeValue !== undefined
0613|       && (ACTION_TYPES as readonly string[]).includes(actionTypeValue);
0614|     result.droppedRows.push({
0615|       role: schema.role,
0616|       file: fileName,
0617|       row: sourceRow,
0618|       code,
0619|       symbol,
0620|       date: schema.role === 'prices' && reliableDate ? dateValue : undefined,
0621|       sessionDate: schema.role === 'intraday' && reliableDate ? dateValue : undefined,
0622|       exDate: schema.role === 'actions' && reliableDate ? dateValue : undefined,
0623|       ...(reliableActionType ? { actionType: actionTypeValue } : {}),
0624|       reliableSymbol,
0625|       reliableDate,
0626|       reliableActionType,
0627|     });
0628|   };
0629| 
0630|   for (const [index, tokenized] of records.entries()) {
0631|     if (index === 0) continue;
0632|     const cells = tokenized.cells;
0633|     const sourceRow = tokenized.startLine;
0634|     if (tokenized.errors.length === 0 && isBlank(cells)) continue;
0635|     const record = new CsvRecord(cells, columns, result.issues, fileName, sourceRow, options.defaultSymbol);
0636|     if (tokenized.errors.length > 0) {
0637|       // Fix-2 N-11: a malformed or unterminated quote drops only its
0638|       // own record (with its true physical line) into droppedRows
0639|       // propagation; the rest of the file parses normally. Fix-3
0640|       // M-02: an unterminated quote keeps CSV semantics (content runs
0641|       // to EOF), but every swallowed physical line also becomes a
0642|       // dropped record with fully unreliable attribution, so the
0643|       // swallowed input propagates conservatively instead of
0644|       // vanishing. The PARSE_UNTERMINATED_QUOTE issue stays anchored
0645|       // at the first line.
0646|       const primary = primaryTokenizerError(tokenized);
0647|       record.error(primary.code, primary.message);
0648|       noteDropped(cells, sourceRow, primary.code, { tokenized });
0649|       for (const swallowedLine of tokenized.swallowedLines) {
0650|         noteDropped([], swallowedLine, 'PARSE_UNTERMINATED_QUOTE', { swallowed: true });
0651|       }
0652|       continue;
0653|     }
0654|     if (cells.length !== header.length) {
0655|       record.error('RAGGED_ROW', `The row has ${cells.length} cells. The header has ${header.length} columns.`);
0656|       noteDropped(cells, sourceRow, 'RAGGED_ROW');
0657|       continue;
0658|     }
0659|     const issueCount = result.issues.length;
0660|     const row = readRow(record);
0661|     if (row !== undefined && result.issues.length === issueCount) {
0662|       result.rows.push(row);
0663|     } else {
0664|       noteDropped(cells, sourceRow, result.issues[issueCount]?.code ?? 'PARSE_DROPPED');
0665|     }
0666|   }
0667|   return result;
0668| }
0669| 
0670| class CsvRecord {
0671|   constructor(
0672|     private cells: string[],
0673|     private columns: Map<string, number>,
0674|     private issues: ValidationIssue[],
0675|     readonly sourceFile: string,
0676|     readonly sourceRow: number,
0677|     private defaultSymbol?: string,
0678|   ) {}
0679| 
0680|   error(code: string, message: string, field?: string): void {
0681|     this.issues.push({
0682|       code, message, severity: 'ERROR', file: this.sourceFile, row: this.sourceRow, field,
0683|     });
0684|   }
0685| 
0686|   optional(field: string): string | undefined {
0687|     const index = this.columns.get(field);
0688|     if (index === undefined) return;
0689|     return this.cells[index]?.trim() || undefined;
0690|   }
0691| 
0692|   required(field: string): string | undefined {
0693|     const value = this.optional(field);
0694|     if (value === undefined) this.error('MISSING_VALUE', `The required value for ${field} is missing.`, field);
0695|     return value;
0696|   }
0697| 
0698|   symbol(): string | undefined {
0699|     const symbol = this.columns.has('symbol') ? this.optional('symbol') : this.defaultSymbol;
0700|     if (symbol?.trim()) return symbol;
0701|     this.error('MISSING_SYMBOL', 'The symbol is missing.', 'symbol');
0702|   }
0703| 
0704|   decimal(field: string, required = false): Decimal | undefined {
0705|     const value = required ? this.required(field) : this.optional(field);
0706|     if (value === undefined) return;
0707|     // C-03: bound the numeric domain at parse time. An extreme exponent
0708|     // (1e999999) is finite but expands without bound in fixed-notation
0709|     // evidence strings; reject |exponent| > 30 and fields over 64 chars.
0710|     const exponent = value.includes('e') || value.includes('E')
0711|       ? /[eE]([+-]?\d+)$/.exec(value)?.[1]
0712|       : undefined;
0713|     const exponentOutOfRange = exponent !== undefined && Math.abs(Number(exponent)) > 30;
0714|     if (!exponentOutOfRange && value.length <= 64 && DECIMAL_PATTERN.test(value)) {
0715|       const decimal = internDecimal(value);
0716|       // Decimal can overflow or underflow on an out-of-range exponent.
0717|       const underflow = decimal.isZero() && /^[^eE]*[1-9]/.test(value);
0718|       if (decimal.isFinite() && !underflow) return decimal;
0719|     }
0720|     this.error('INVALID_NUMBER', `${field} has an invalid decimal value ${describeValue(value)}.`, field);
0721|   }
0722| 
0723|   integer(field: 'volume' | 'split_num' | 'split_den'): bigint | undefined {
0724|     const isVolume = field === 'volume';
0725|     const value = isVolume ? this.required(field) : this.optional(field);
0726|     if (value === undefined) return;
0727|     if (value.length <= 64 && INTEGER_PATTERN.test(value)) return BigInt(value);
0728|     // Fix-2 N-06 + fix-3 M-10: an unparseable integer (non-numeric
0729|     // text, decimals, over-length) is a parse failure
0730|     // (INVALID_NUMBER -> INDETERMINATE), not a deterministic domain
0731|     // violation. A signed integer parses successfully; INVALID_VOLUME /
0732|     // INVALID_SPLIT_RATIO are reserved for parsed values that violate
0733|     // the domain (negative volume, non-positive or misdirected ratio),
0734|     // which validation reports as CONFIRMED contradictions.
0735|     this.error(
0736|       'INVALID_NUMBER',
0737|       `${field} must be an integer (optional sign followed by digits). Received ${describeValue(value)}.`,
0738|       field,
0739|     );
0740|   }
0741| 
0742|   date(field: string): string | undefined {
0743|     const value = this.required(field);
0744|     if (value === undefined) return;
0745|     if (isCalendarDate(value)) return value;
0746|     this.error('INVALID_DATE', `${field} must be a calendar date in YYYY-MM-DD format. Received ${describeValue(value)}.`, field);
0747|   }
0748| 
0749|   label<T extends string>(field: 'action_type' | 'session', labels: readonly T[]): T | undefined {
0750|     const isSession = field === 'session';
0751|     const value = isSession ? this.optional(field) : this.required(field);
0752|     if (value === undefined) {
0753|       if (isSession) this.error('SESSION_LABEL_MISSING', 'A session label is required.', field);
0754|       return;
0755|     }
0756|     const normalized = value.toLowerCase();
0757|     const label = labels.find((candidate) => candidate === normalized);
0758|     if (label !== undefined) return label;
0759|     this.error(
0760|       isSession ? 'INVALID_SESSION_LABEL' : 'UNKNOWN_ACTION_TYPE',
0761|       `${field} has an unrecognized value ${describeValue(value)}.`,
0762|       field,
0763|     );
0764|   }
0765| 
0766|   timestamp(): string | undefined {
0767|     const value = this.required('timestamp');
0768|     if (value === undefined) return;
0769|     const match = TIMESTAMP_PATTERN.exec(value);
0770|     if (match && !match[2]) {
0771|       this.error('TIMESTAMP_MISSING_OFFSET', `Timestamp ${describeValue(value)} requires a UTC offset.`, 'timestamp');
0772|     } else if (!match || Number.isNaN(Date.parse(value))) {
0773|       this.error('INVALID_TIMESTAMP', `Timestamp ${describeValue(value)} is invalid.`, 'timestamp');
0774|     } else {
0775|       return value;
0776|     }
0777|   }
0778| 
0779|   ohlcv(): Pick<PriceRow, 'open' | 'high' | 'low' | 'close' | 'volume'> | undefined {
0780|     const open = this.decimal('open', true);
0781|     const high = this.decimal('high', true);
0782|     const low = this.decimal('low', true);
0783|     const close = this.decimal('close', true);
0784|     const volume = this.integer('volume');
0785|     if (open && high && low && close && volume !== undefined) return { open, high, low, close, volume };
0786|   }
0787| }
0788| 
0789| export function parsePricesCsv(text: string, fileName: string, options: SymbolOptions<PriceField> = {}): FileParseResult<PriceRow> {
0790|   return parseCsv(text, fileName, PRICE_SCHEMA, options, (record) => {
0791|     const symbol = record.symbol();
0792|     const date = record.date('date');
0793|     const ohlcv = record.ohlcv();
0794|     const adjClose = record.decimal('adj_close');
0795|     if (!symbol || !date || !ohlcv) return;
0796|     return {
0797|       ...ohlcv, symbol, date, adjClose, currency: record.optional('currency'),
0798|       sourceFile: record.sourceFile, sourceRow: record.sourceRow,
0799|     };
0800|   });
0801| }
0802| 
0803| export function parseActionsCsv(text: string, fileName: string, options: SymbolOptions<ActionField> = {}): FileParseResult<CorporateAction> {
0804|   return parseCsv(text, fileName, ACTION_SCHEMA, options, (record) => {
0805|     const symbol = record.symbol();
0806|     const exDate = record.date('ex_date');
0807|     const actionType = record.label('action_type', ACTION_TYPES);
0808|     const cashAmount = record.decimal('cash_amount');
0809|     const splitNum = record.integer('split_num');
0810|     const splitDen = record.integer('split_den');
0811|     if (!symbol || !exDate || !actionType) return;
0812|     return {
0813|       symbol, exDate, actionType, cashAmount, splitNum, splitDen,
0814|       currency: record.optional('currency'), sourceRef: record.optional('source_ref'),
0815|       sourceFile: record.sourceFile, sourceRow: record.sourceRow,
0816|     };
0817|   });
0818| }
0819| 
0820| export function parseIntradayCsv(text: string, fileName: string, options: SymbolOptions<IntradayField> = {}): FileParseResult<IntradayBar> {
0821|   return parseCsv(text, fileName, INTRADAY_SCHEMA, options, (record) => {
0822|     const symbol = record.symbol();
0823|     const sessionDate = record.date('session_date');
0824|     const timestamp = record.timestamp();
0825|     const session = record.label('session', SESSION_LABELS);
0826|     const ohlcv = record.ohlcv();
0827|     if (!symbol || !sessionDate || !timestamp || !session || !ohlcv) return;
0828|     return {
0829|       ...ohlcv, symbol, sessionDate, timestamp, session,
0830|       sourceFile: record.sourceFile, sourceRow: record.sourceRow,
0831|     };
0832|   });
0833| }
0834| 
0835| function parseBytes<T>(
0836|   bytes: Uint8Array,
0837|   fileName: string,
0838|   role: FileRole,
0839|   parseText: (text: string) => FileParseResult<T>,
0840| ): FileParseResult<T> {
0841|   const result = emptyResult<T>(role, fileName);
0842|   if (bytes.length > LIMITS.maxFileBytes) return fileTooLarge(result, bytes.length);
0843| 
0844|   let text: string;
0845|   try {
0846|     text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
0847|   } catch {
0848|     result.issues.push({
0849|       code: 'INVALID_UTF8', severity: 'ERROR', file: fileName,
0850|       message: 'The file contains invalid UTF-8 bytes.',
0851|     });
0852|     result.unavailableCode = 'INVALID_UTF8';
0853|     return result;
0854|   }
0855|   return parseText(text);
0856| }
0857| 
0858| export function parsePricesBytes(bytes: Uint8Array, fileName: string, options?: SymbolOptions<PriceField>): FileParseResult<PriceRow> {
0859|   return parseBytes(bytes, fileName, 'prices', (text) => parsePricesCsv(text, fileName, options));
0860| }
0861| 
0862| export function parseActionsBytes(bytes: Uint8Array, fileName: string, options?: SymbolOptions<ActionField>): FileParseResult<CorporateAction> {
0863|   return parseBytes(bytes, fileName, 'actions', (text) => parseActionsCsv(text, fileName, options));
0864| }
0865| 
0866| export function parseIntradayBytes(bytes: Uint8Array, fileName: string, options?: SymbolOptions<IntradayField>): FileParseResult<IntradayBar> {
0867|   return parseBytes(bytes, fileName, 'intraday', (text) => parseIntradayCsv(text, fileName, options));
0868| }
````

## src/io/export.ts
SHA-256: ed25a999792e88a515f20894b7e9a59606d2de340a5ca31ae563cb51c4de78ef
Bytes: 15082
Lines: 336

````text
0001| import {
0002|   AUDIT_STATUSES,
0003|   type AuditFinding,
0004|   type AuditReport,
0005|   type EvidenceItem,
0006|   type FileRole,
0007|   type InputManifestEntry,
0008| } from '../core/types';
0009| 
0010| // T009 owns the report-data half of export: input-file identity (SHA-256
0011| // manifest) and the Book §7.4 JSON serialization. T011 adds the HTML and
0012| // findings-CSV renderers below; serializeReport behavior is unchanged.
0013| 
0014| /**
0015|  * SHA-256 of the original file bytes as lowercase hex, via WebCrypto.
0016|  * Missing bytes throw: a hash is never fabricated or placeholder-filled
0017|  * (Plan §0.4, T009 failure fallback).
0018|  */
0019| export async function sha256Hex(bytes: Uint8Array): Promise<string> {
0020|   if (bytes === undefined || bytes === null || !(bytes instanceof Uint8Array)) {
0021|     throw new TypeError('sha256Hex requires the original file bytes as a Uint8Array.');
0022|   }
0023|   const digest = await crypto.subtle.digest('SHA-256', new Uint8Array(bytes));
0024|   return [...new Uint8Array(digest)]
0025|     .map((byte) => byte.toString(16).padStart(2, '0'))
0026|     .join('');
0027| }
0028| 
0029| /**
0030|  * Builds one input-manifest entry. `rowCount` is the number of data
0031|  * records the tokenizer encountered for the file (header excluded;
0032|  * fix-4 K-07: parsed + dropped + encountered-but-unprocessed; only a
0033|  * row-limit rejection caps the count at the limit plus one, fix-5
0034|  * L-04); `byteSize` and `sha256` describe the untouched original
0035|  * bytes.
0036|  */
0037| export async function buildManifestEntry(
0038|   role: FileRole,
0039|   fileName: string,
0040|   bytes: Uint8Array,
0041|   rowCount: number,
0042| ): Promise<InputManifestEntry> {
0043|   if (!Number.isInteger(rowCount) || rowCount < 0) {
0044|     throw new RangeError(`rowCount must be a non-negative integer; received ${rowCount}.`);
0045|   }
0046|   const sha256 = await sha256Hex(bytes);
0047|   return { role, fileName, byteSize: bytes.byteLength, rowCount, sha256 };
0048| }
0049| 
0050| function serializeEvidence(item: EvidenceItem): Record<string, unknown> {
0051|   const serialized: Record<string, unknown> = {
0052|     formula_id: item.formulaId,
0053|     observed: item.observed,
0054|   };
0055|   if (item.expected !== undefined) serialized.expected = item.expected;
0056|   serialized.row_refs = item.rowRefs.map((ref) => ({ file: ref.file, row: ref.row }));
0057|   serialized.explanation = item.explanation;
0058|   return serialized;
0059| }
0060| 
0061| function serializeFinding(finding: AuditFinding): Record<string, unknown> {
0062|   const serialized: Record<string, unknown> = {
0063|     id: finding.id,
0064|     category: finding.category,
0065|   };
0066|   if (finding.code !== undefined) serialized.code = finding.code;
0067|   serialized.status = finding.status;
0068|   serialized.severity = finding.severity;
0069|   if (finding.symbol !== undefined) serialized.symbol = finding.symbol;
0070|   if (finding.eventDate !== undefined) serialized.event_date = finding.eventDate;
0071|   serialized.hypothesis = finding.hypothesis;
0072|   serialized.supporting_evidence = finding.supportingEvidence.map(serializeEvidence);
0073|   serialized.counter_evidence = finding.counterEvidence.map(serializeEvidence);
0074|   serialized.alternatives = [...finding.alternatives];
0075|   serialized.missing_evidence = [...finding.missingEvidence];
0076|   return serialized;
0077| }
0078| 
0079| /**
0080|  * Serializes a report to the Book §7.4 `actionaudit.report/v1` JSON shape:
0081|  * snake_case keys in a fixed order, optional keys omitted (never null) when
0082|  * undefined, and `raw_data_modified` always false. Identical reports
0083|  * serialize byte-identically.
0084|  */
0085| export function serializeReport(report: AuditReport): string {
0086|   const serialized = {
0087|     schema_version: report.schemaVersion,
0088|     app_version: report.appVersion,
0089|     created_at: report.createdAt,
0090|     input_manifest: report.inputManifest.map((entry) => ({
0091|       role: entry.role,
0092|       file_name: entry.fileName,
0093|       sha256: entry.sha256,
0094|       bytes: entry.byteSize,
0095|       rows: entry.rowCount,
0096|     })),
0097|     config: {
0098|       price_basis: report.config.priceBasis,
0099|       volume_basis: report.config.volumeBasis,
0100|       adj_close_semantics: report.config.adjCloseSemantics,
0101|       dividends_field_semantics: report.config.dividendsFieldSemantics,
0102|       price_tolerance_pct: report.config.priceTolerancePct,
0103|       volume_support_tolerance_pct: report.config.volumeSupportTolerancePct,
0104|       session_price_tolerance_pct: report.config.sessionPriceTolerancePct,
0105|       session_volume_tolerance_pct: report.config.sessionVolumeTolerancePct,
0106|     },
0107|     summary: {
0108|       consistent: report.summary.CONSISTENT,
0109|       suspected_anomaly: report.summary.SUSPECTED_ANOMALY,
0110|       confirmed_inconsistency: report.summary.CONFIRMED_INCONSISTENCY,
0111|       indeterminate: report.summary.INDETERMINATE,
0112|     },
0113|     findings: report.findings.map(serializeFinding),
0114|     limitations: [...report.limitations],
0115|     raw_data_modified: report.rawDataModified,
0116|   };
0117|   return JSON.stringify(serialized, null, 2);
0118| }
0119| 
0120| /** Escapes the five HTML-special characters. Every dynamic string in the
0121|  *  HTML report passes through here (T011 acceptance: HTML escaping). */
0122| export function escapeHtml(text: string): string {
0123|   return text
0124|     .replaceAll('&', '&amp;')
0125|     .replaceAll('<', '&lt;')
0126|     .replaceAll('>', '&gt;')
0127|     .replaceAll('"', '&quot;')
0128|     .replaceAll("'", '&#39;');
0129| }
0130| 
0131| const FORMULA_LEAD_CHARS = new Set(['=', '+', '-', '@', '|', '%']);
0132| // Prefix characters stripped before the guard decision (S-01): all
0133| // Unicode whitespace (\s covers NBSP, EM/IDEOGRAPHIC SPACE, BOM, VT, FF,
0134| // LF, CR, tab, space), zero-width characters, and C0/DEL control chars.
0135| const GUARD_PREFIX_PATTERN = /^[\s\u200B\u200C\u200D\uFEFF\u0000-\u001F\u007F]+/u;
0136| 
0137| /**
0138|  * Spreadsheet formula-injection guard (OWASP, hardened by S-01): after
0139|  * stripping any whitespace / zero-width / control-character prefix, a
0140|  * value whose first remaining character is one of `= + - @ | %` is
0141|  * prefixed with a single quote so spreadsheet apps treat it as text,
0142|  * never a formula. The guard does not rely on the CSV parser's trim:
0143|  * control-prefixed symbols survive parsing and must still be guarded.
0144|  */
0145| function guardFormulaLead(text: string): string {
0146|   if (text.length === 0) return text;
0147|   const stripped = text.replace(GUARD_PREFIX_PATTERN, '');
0148|   const first = stripped[0];
0149|   if (first !== undefined && FORMULA_LEAD_CHARS.has(first)) {
0150|     return `'${text}`;
0151|   }
0152|   return text;
0153| }
0154| 
0155| /**
0156|  * Encodes one CSV field per RFC 4180 plus the formula-injection guard:
0157|  * fields containing a comma, quote, CR, or LF are wrapped in double
0158|  * quotes with inner quotes doubled.
0159|  */
0160| export function csvField(text: string): string {
0161|   const guarded = guardFormulaLead(text);
0162|   if (/[",\r\n]/.test(guarded)) {
0163|     return `"${guarded.replaceAll('"', '""')}"`;
0164|   }
0165|   return guarded;
0166| }
0167| 
0168| function evidenceCsvText(items: EvidenceItem[]): string {
0169|   return items.map((item) => {
0170|     const rows = item.rowRefs.map((ref) => `${ref.file}:${ref.row}`).join(';');
0171|     const expected = item.expected !== undefined
0172|       ? ` expected=${guardFormulaLead(item.expected)}`
0173|       : '';
0174|     return `${item.formulaId} observed=${guardFormulaLead(item.observed)}${expected} rows=${rows} :: ${item.explanation}`;
0175|   }).join(' | ');
0176| }
0177| 
0178| export const FINDINGS_CSV_HEADER = [
0179|   'id', 'category', 'code', 'status', 'severity', 'symbol', 'event_date',
0180|   'hypothesis', 'supporting_evidence', 'counter_evidence', 'alternatives',
0181|   'missing_evidence',
0182| ] as const;
0183| 
0184| /**
0185|  * Renders findings as RFC 4180 CSV (CRLF line endings). Evidence columns
0186|  * use `formulaId observed=… expected=… rows=file:row;file:row ::
0187|  * explanation`, items joined by ` | `; alternatives and missing evidence
0188|  * are joined by ` | `. Every text field passes the formula-injection
0189|  * guard via csvField.
0190|  */
0191| export function renderFindingsCsv(report: AuditReport): string {
0192|   const lines = [FINDINGS_CSV_HEADER.join(',')];
0193|   for (const finding of report.findings) {
0194|     const fields = [
0195|       finding.id,
0196|       finding.category,
0197|       finding.code ?? '',
0198|       finding.status,
0199|       finding.severity,
0200|       finding.symbol ?? '',
0201|       finding.eventDate ?? '',
0202|       finding.hypothesis,
0203|       evidenceCsvText(finding.supportingEvidence),
0204|       evidenceCsvText(finding.counterEvidence),
0205|       finding.alternatives.join(' | '),
0206|       finding.missingEvidence.join(' | '),
0207|     ];
0208|     lines.push(fields.map(csvField).join(','));
0209|   }
0210|   return `${lines.join('\r\n')}\r\n`;
0211| }
0212| 
0213| function evidenceHtmlList(title: string, items: EvidenceItem[]): string {
0214|   const rendered = items.map((item) => {
0215|     const rows = item.rowRefs
0216|       .map((ref) => `<li>${escapeHtml(ref.file)}:${ref.row}</li>`)
0217|       .join('');
0218|     const expected = item.expected !== undefined
0219|       ? `<p><strong>Expected:</strong> ${escapeHtml(item.expected)}</p>`
0220|       : '';
0221|     return `<li><p><code>${escapeHtml(item.formulaId)}</code></p>`
0222|       + `<p><strong>Observed:</strong> ${escapeHtml(item.observed)}</p>${expected}`
0223|       + `<p><strong>Rows:</strong></p><ul class="row-refs">${rows}</ul>`
0224|       + `<p>${escapeHtml(item.explanation)}</p></li>`;
0225|   }).join('');
0226|   return `<h4>${escapeHtml(title)}</h4><ul class="evidence">${rendered}</ul>`;
0227| }
0228| 
0229| function stringListHtml(title: string, items: string[]): string {
0230|   const rendered = items.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
0231|   return `<h4>${escapeHtml(title)}</h4><ul>${rendered}</ul>`;
0232| }
0233| 
0234| function findingHtml(finding: AuditFinding): string {
0235|   const meta = [
0236|     finding.category,
0237|     finding.code ?? '',
0238|     finding.symbol ?? '',
0239|     finding.eventDate !== undefined ? `event ${finding.eventDate}` : '',
0240|     `severity ${finding.severity}`,
0241|   ].filter((part) => part !== '').join(' · ');
0242|   return `<article class="finding"><h3>${escapeHtml(finding.id)} `
0243|     + `<span class="badge badge-${escapeHtml(finding.status.toLowerCase())}">${escapeHtml(finding.status)}</span></h3>`
0244|     + `<p class="muted">${escapeHtml(meta)}</p>`
0245|     + `<p class="hypothesis">${escapeHtml(finding.hypothesis)}</p>`
0246|     + evidenceHtmlList('Supporting evidence', finding.supportingEvidence)
0247|     + evidenceHtmlList('Counter-evidence', finding.counterEvidence)
0248|     + stringListHtml('Alternative explanations', finding.alternatives)
0249|     + stringListHtml('Missing evidence', finding.missingEvidence)
0250|     + '</article>';
0251| }
0252| 
0253| const REPORT_HTML_STYLE = [
0254|   'body{font-family:-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#172432;background:#f4f6f8;margin:0;padding:2rem 1rem}',
0255|   'main{max-width:60rem;margin:0 auto;background:#fff;border:1px solid #d5dce3;border-radius:.75rem;padding:2rem}',
0256|   'h1{margin-top:0}h2{border-top:1px solid #d5dce3;padding-top:1.25rem}',
0257|   'table{border-collapse:collapse;width:100%;margin:.5rem 0 1rem;font-size:.92rem}',
0258|   'th,td{border:1px solid #d5dce3;padding:.4rem .6rem;text-align:left;vertical-align:top;word-break:break-word}',
0259|   'th{background:#eef2f6}.muted{color:#55636f}.hash{font-family:monospace;font-size:.8rem;word-break:break-all}',
0260|   '.finding{border:1px solid #d5dce3;border-radius:.5rem;padding:1rem 1.25rem;margin:1rem 0}',
0261|   '.badge{color:#fff;font-size:.72rem;font-weight:700;padding:.15rem .5rem;border-radius:999px}',
0262|   '.badge-consistent{background:#1a7f37}.badge-suspected_anomaly{background:#b45309}',
0263|   '.badge-confirmed_inconsistency{background:#b91c1c}.badge-indeterminate{background:#6b7280}',
0264|   '.evidence{list-style:none;padding:0}.evidence li{border:1px solid #d5dce3;border-radius:.375rem;padding:.5rem .75rem;margin:.5rem 0}',
0265|   '.row-refs{font-family:monospace;font-size:.85rem}footer{color:#55636f;border-top:1px solid #d5dce3;margin-top:2rem;padding-top:1rem}',
0266| ].join('');
0267| 
0268| /**
0269|  * Renders a self-contained, offline HTML report: one file, inline styles,
0270|  * no scripts and no external resources, so it opens by double-click with
0271|  * no network. Every dynamic string is escaped via escapeHtml. The four
0272|  * status counts are shown as counts only; there is no aggregate score.
0273|  */
0274| export function renderReportHtml(report: AuditReport): string {
0275|   const summaryRows = AUDIT_STATUSES.map((status) => (
0276|     `<tr><th>${escapeHtml(status)}</th><td>${report.summary[status]}</td></tr>`
0277|   )).join('');
0278|   const manifestRows = report.inputManifest.map((entry) => (
0279|     `<tr><td>${escapeHtml(entry.role)}</td><td>${escapeHtml(entry.fileName)}</td>`
0280|     + `<td>${entry.rowCount}</td><td>${entry.byteSize}</td>`
0281|     + `<td class="hash">${escapeHtml(entry.sha256)}</td></tr>`
0282|   )).join('');
0283|   const configRows = [
0284|     ['price_basis', report.config.priceBasis],
0285|     ['volume_basis', report.config.volumeBasis],
0286|     ['adj_close_semantics', report.config.adjCloseSemantics],
0287|     ['dividends_field_semantics', report.config.dividendsFieldSemantics],
0288|     ['price_tolerance_pct', String(report.config.priceTolerancePct)],
0289|     ['volume_support_tolerance_pct', String(report.config.volumeSupportTolerancePct)],
0290|     ['session_price_tolerance_pct', String(report.config.sessionPriceTolerancePct)],
0291|     ['session_volume_tolerance_pct', String(report.config.sessionVolumeTolerancePct)],
0292|   ].map(([key, value]) => `<tr><th>${escapeHtml(key!)}</th><td>${escapeHtml(value!)}</td></tr>`).join('');
0293|   const limitations = report.limitations
0294|     .map((item) => `<li>${escapeHtml(item)}</li>`)
0295|     .join('');
0296|   const findings = report.findings.map(findingHtml).join('');
0297| 
0298|   return '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
0299|     + `<title>ActionAudit report ${escapeHtml(report.createdAt)}</title>\n`
0300|     + `<style>${REPORT_HTML_STYLE}</style>\n</head>\n<body>\n<main>\n`
0301|     + '<h1>ActionAudit report</h1>\n'
0302|     + `<p>Generated: ${escapeHtml(report.createdAt)}<br>`
0303|     + `Schema: ${escapeHtml(report.schemaVersion)}<br>`
0304|     + `App version: ${escapeHtml(report.appVersion)}</p>\n`
0305|     + '<h2>Summary (counts by status)</h2>\n'
0306|     + `<table><thead><tr><th>Status</th><th>Findings</th></tr></thead><tbody>${summaryRows}</tbody></table>\n`
0307|     + '<h2>Input manifest</h2>\n'
0308|     + '<table><thead><tr><th>Role</th><th>File</th><th>Rows</th><th>Bytes</th><th>SHA-256</th></tr></thead>'
0309|     + `<tbody>${manifestRows}</tbody></table>\n`
0310|     + '<h2>Audit configuration (declared bases and tolerances)</h2>\n'
0311|     + `<table><tbody>${configRows}</tbody></table>\n`
0312|     + '<h2>Limitations</h2>\n'
0313|     + `<ul>${limitations}</ul>\n`
0314|     + `<h2>Findings (${report.findings.length})</h2>\n`
0315|     + `${findings}\n`
0316|     + '<footer><p>Generated locally by ActionAudit in your browser. '
0317|     + 'This file makes no external requests and works fully offline. '
0318|     + 'Your original input data was not modified (raw_data_modified: false). '
0319|     + 'Row references use the 1-based physical line of each source file, header included, '
0320|     + 'and each source file is identified by the SHA-256 in the input manifest.</p></footer>\n'
0321|     + '</main>\n</body>\n</html>\n';
0322| }
0323| 
0324| /**
0325|  * Download file name for an export: `actionaudit-report-<date>.json|html`
0326|  * or `actionaudit-findings-<date>.csv`, where <date> is the date part of
0327|  * the report's createdAt with any non-alphanumeric character replaced by
0328|  * a dash.
0329|  */
0330| export function exportFileName(report: AuditReport, kind: 'json' | 'html' | 'csv'): string {
0331|   const datePart = report.createdAt.slice(0, 10).replace(/[^A-Za-z0-9-]/g, '-');
0332|   const safeDate = datePart === '' ? 'undated' : datePart;
0333|   return kind === 'csv'
0334|     ? `actionaudit-findings-${safeDate}.csv`
0335|     : `actionaudit-report-${safeDate}.${kind}`;
0336| }
````

## src/main.tsx
SHA-256: ef98df4ba8bc1a5b40fc707a536cbab02b5b89e8ec96b842369f6007b11896f6
Bytes: 258
Lines: 11

````text
0001| import { createRoot } from 'react-dom/client';
0002| import App from './ui/App';
0003| import './ui/styles.css';
0004| 
0005| const root = document.getElementById('root');
0006| 
0007| if (!root) {
0008|   throw new Error('ActionAudit root element is missing.');
0009| }
0010| 
0011| createRoot(root).render(<App />);
````

## src/ui/App.tsx
SHA-256: 6c17166e9ad24525185d23217fcdad2d0329f6445f31068b84cbd212a61650ae
Bytes: 14127
Lines: 356

````text
0001| import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
0002| import {
0003|   DEFAULT_AUDIT_CONFIG,
0004|   validateAuditConfigShape,
0005|   type AuditConfig,
0006|   type AuditReport,
0007|   type FileRole,
0008| } from '../core/types';
0009| import {
0010|   isWorkerResponse,
0011|   type TimelineSeries,
0012|   type WorkerFilePayload,
0013|   type WorkerRequest,
0014| } from '../worker/protocol';
0015| import demoActionsCsv from '../data/demo-aa05-actions.csv?raw';
0016| import demoPricesCsv from '../data/demo-aa05-prices.csv?raw';
0017| import EvidenceInspector from './EvidenceInspector';
0018| import ExportPanel from './ExportPanel';
0019| import Findings from './Findings';
0020| import ImportWizard, { missingRequiredFields, slotFromFile, type ImportSlots } from './ImportWizard';
0021| import Overview from './Overview';
0022| import ProfilePanel from './ProfilePanel';
0023| import Timeline from './Timeline';
0024| 
0025| type Stage = 'import' | 'profile' | 'running' | 'results';
0026| 
0027| const FILE_ROLES: FileRole[] = ['prices', 'actions', 'intraday'];
0028| 
0029| function newRequestId(): string {
0030|   return typeof crypto.randomUUID === 'function'
0031|     ? crypto.randomUUID()
0032|     : `req-${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
0033| }
0034| 
0035| export default function App() {
0036|   const [stage, setStage] = useState<Stage>('import');
0037|   const [slots, setSlots] = useState<ImportSlots>({});
0038|   // R-21: roles whose file is still being read; Continue/Run stay
0039|   // disabled until every pending read has landed.
0040|   const [loadingRoles, setLoadingRoles] = useState<ReadonlySet<FileRole>>(new Set());
0041|   const [defaultSymbol, setDefaultSymbol] = useState('');
0042|   const [config, setConfig] = useState<AuditConfig>({ ...DEFAULT_AUDIT_CONFIG });
0043|   const [progress, setProgress] = useState<{ percent: number; stage: string }>({ percent: 0, stage: '' });
0044|   const [errorMessage, setErrorMessage] = useState<string | null>(null);
0045|   const [report, setReport] = useState<AuditReport | null>(null);
0046|   const [timeline, setTimeline] = useState<TimelineSeries[]>([]);
0047|   const [selectedFindingId, setSelectedFindingId] = useState<string | null>(null);
0048| 
0049|   const workerRef = useRef<Worker | null>(null);
0050|   const currentRequestIdRef = useRef<string>('');
0051|   // R-20: bumped on every Run click and on cancel/start-over. A run
0052|   // whose file reads finish after its generation was superseded must
0053|   // never reach the worker.
0054|   const runGenerationRef = useRef(0);
0055| 
0056|   const handleLoadingChange = useCallback((role: FileRole, loading: boolean) => {
0057|     setLoadingRoles((previous) => {
0058|       const next = new Set(previous);
0059|       if (loading) next.add(role);
0060|       else next.delete(role);
0061|       return next;
0062|     });
0063|   }, []);
0064| 
0065|   // Fix-2 N-10: one per-role load generation shared by every entry
0066|   // point that changes a slot — manual file selection, slot removal,
0067|   // and the demo loader. A read finishing after a newer selection for
0068|   // the same role is stale and dropped, whichever entry started it,
0069|   // and the loading flag clears only for the current generation.
0070|   const loadSeqRef = useRef<Record<FileRole, number>>({ prices: 0, actions: 0, intraday: 0 });
0071|   const beginLoad = useCallback((role: FileRole): number => {
0072|     const seq = ++loadSeqRef.current[role];
0073|     handleLoadingChange(role, true);
0074|     return seq;
0075|   }, [handleLoadingChange]);
0076|   const isLoadCurrent = useCallback(
0077|     (role: FileRole, seq: number): boolean => loadSeqRef.current[role] === seq,
0078|     [],
0079|   );
0080|   const endLoad = useCallback((role: FileRole, seq: number) => {
0081|     if (loadSeqRef.current[role] === seq) handleLoadingChange(role, false);
0082|   }, [handleLoadingChange]);
0083|   const invalidateLoad = useCallback((role: FileRole) => {
0084|     loadSeqRef.current[role] += 1;
0085|     handleLoadingChange(role, false);
0086|   }, [handleLoadingChange]);
0087| 
0088|   const createWorker = useCallback((): Worker => {
0089|     const worker = new Worker(new URL('../worker/audit.worker.ts', import.meta.url), { type: 'module' });
0090|     worker.onmessage = (event: MessageEvent<unknown>) => {
0091|       if (!isWorkerResponse(event.data)) return;
0092|       const response = event.data;
0093|       // Stale responses from a superseded or cancelled run never touch state.
0094|       if (response.requestId !== currentRequestIdRef.current) return;
0095|       if (response.type === 'PROGRESS') {
0096|         setProgress({ percent: response.percent, stage: response.stage });
0097|       } else if (response.type === 'RESULT') {
0098|         setReport(response.report);
0099|         setTimeline(response.timeline);
0100|         const firstDated = response.report.findings.find(
0101|           (finding) => finding.eventDate !== undefined && finding.category !== 'VALIDATION',
0102|         );
0103|         setSelectedFindingId(firstDated?.id ?? response.report.findings[0]?.id ?? null);
0104|         setStage('results');
0105|       } else {
0106|         setErrorMessage(`${response.code}: ${response.message}`);
0107|         setStage('profile');
0108|       }
0109|     };
0110|     worker.onerror = () => {
0111|       setErrorMessage('WORKER_ERROR: the audit worker failed unexpectedly. Please run the audit again.');
0112|       setStage('profile');
0113|     };
0114|     return worker;
0115|   }, []);
0116| 
0117|   useEffect(() => {
0118|     workerRef.current = createWorker();
0119|     return () => {
0120|       workerRef.current?.terminate();
0121|       workerRef.current = null;
0122|     };
0123|   }, [createWorker]);
0124| 
0125|   const importReady = useMemo(
0126|     () => slots.prices !== undefined
0127|       && FILE_ROLES.every((role) => missingRequiredFields(role, slots[role], defaultSymbol).length === 0),
0128|     [slots, defaultSymbol],
0129|   );
0130|   const configReady = validateAuditConfigShape(config).length === 0;
0131| 
0132|   const loadDemo = useCallback(async () => {
0133|     const prices = new File([demoPricesCsv], 'demo-aa05-prices.csv', { type: 'text/csv' });
0134|     const actions = new File([demoActionsCsv], 'demo-aa05-actions.csv', { type: 'text/csv' });
0135|     // Fix-2 N-10: the demo load takes the same per-role generations as
0136|     // a manual selection, so whichever the user chose last wins per
0137|     // role and a stale demo read can never clobber a manual pick (or
0138|     // clear its loading flag early).
0139|     const pricesSeq = beginLoad('prices');
0140|     const actionsSeq = beginLoad('actions');
0141|     try {
0142|       const [pricesSlot, actionsSlot] = await Promise.all([
0143|         slotFromFile('prices', prices),
0144|         slotFromFile('actions', actions),
0145|       ]);
0146|       setSlots((previous) => ({
0147|         ...previous,
0148|         ...(isLoadCurrent('prices', pricesSeq) ? { prices: pricesSlot } : {}),
0149|         ...(isLoadCurrent('actions', actionsSeq) ? { actions: actionsSlot } : {}),
0150|       }));
0151|       setErrorMessage(null);
0152|     } finally {
0153|       endLoad('prices', pricesSeq);
0154|       endLoad('actions', actionsSeq);
0155|     }
0156|   }, [beginLoad, endLoad, isLoadCurrent]);
0157| 
0158|   const runAudit = useCallback(async () => {
0159|     // R-20: allocate the generation/requestId and enter the running
0160|     // state synchronously on click, before any file read. A second
0161|     // click (or a cancel) supersedes this generation, and the reads
0162|     // below re-check it before anything is posted to the worker — so
0163|     // the last click's configuration is always the one that runs.
0164|     const generation = ++runGenerationRef.current;
0165|     const requestId = newRequestId();
0166|     currentRequestIdRef.current = requestId;
0167|     const snapshotSlots = slots;
0168|     const snapshotConfig = { ...config };
0169|     const snapshotDefaultSymbol = defaultSymbol;
0170|     setErrorMessage(null);
0171|     setProgress({ percent: 0, stage: 'Reading files' });
0172|     setStage('running');
0173| 
0174|     const files: WorkerFilePayload[] = [];
0175|     const transfers: ArrayBuffer[] = [];
0176|     for (const role of FILE_ROLES) {
0177|       const slot = snapshotSlots[role];
0178|       if (!slot) continue;
0179|       const bytes = await slot.file.arrayBuffer();
0180|       files.push({ role, fileName: slot.file.name, bytes });
0181|       transfers.push(bytes);
0182|     }
0183|     if (runGenerationRef.current !== generation) return;
0184| 
0185|     const mappings: Partial<Record<FileRole, Record<string, string>>> = {};
0186|     for (const role of FILE_ROLES) {
0187|       const slot = snapshotSlots[role];
0188|       if (slot && Object.keys(slot.mapping).length > 0) mappings[role] = { ...slot.mapping };
0189|     }
0190|     const request: WorkerRequest = {
0191|       type: 'AUDIT',
0192|       requestId,
0193|       files,
0194|       mappings,
0195|       defaultSymbol: snapshotDefaultSymbol.trim() === '' ? undefined : snapshotDefaultSymbol.trim(),
0196|       config: snapshotConfig,
0197|     };
0198|     const worker = workerRef.current ?? createWorker();
0199|     workerRef.current = worker;
0200|     setProgress({ percent: 0, stage: 'Starting audit' });
0201|     worker.postMessage(request, transfers);
0202|   }, [slots, defaultSymbol, config, createWorker]);
0203| 
0204|   const cancelAudit = useCallback(() => {
0205|     // R-20: invalidate the generation first so a run still reading its
0206|     // files can never post after the cancel.
0207|     runGenerationRef.current += 1;
0208|     const worker = workerRef.current;
0209|     if (worker) {
0210|       const cancel: WorkerRequest = { type: 'CANCEL', requestId: currentRequestIdRef.current };
0211|       worker.postMessage(cancel);
0212|       worker.terminate();
0213|     }
0214|     // Invalidate the requestId so no late message can land, then rebuild.
0215|     currentRequestIdRef.current = '';
0216|     workerRef.current = createWorker();
0217|     setProgress({ percent: 0, stage: '' });
0218|     setStage('profile');
0219|   }, [createWorker]);
0220| 
0221|   const startOver = useCallback(() => {
0222|     runGenerationRef.current += 1;
0223|     currentRequestIdRef.current = '';
0224|     setReport(null);
0225|     setTimeline([]);
0226|     setSelectedFindingId(null);
0227|     setErrorMessage(null);
0228|     setStage('import');
0229|   }, []);
0230| 
0231|   return (
0232|     <main className="app">
0233|       <header className="app-header">
0234|         <h1>ActionAudit</h1>
0235|         <p className="tagline">
0236|           A local corporate-action audit workbench. It audits historical price data against splits,
0237|           distributions, and session labels — and never repairs or rewrites your files.
0238|         </p>
0239|         <ol className="stage-steps" aria-label="Progress">
0240|           {(['import', 'profile', 'running', 'results'] as Stage[]).map((step) => (
0241|             <li key={step} className={step === stage ? 'step step-active' : 'step'}>
0242|               {step === 'import' ? 'Import' : step === 'profile' ? 'Profile' : step === 'running' ? 'Running' : 'Results'}
0243|             </li>
0244|           ))}
0245|         </ol>
0246|       </header>
0247| 
0248|       {errorMessage ? (
0249|         <div className="error-box" role="alert" data-testid="error-box">{errorMessage}</div>
0250|       ) : null}
0251| 
0252|       {stage === 'import' ? (
0253|         <>
0254|           <ImportWizard
0255|             slots={slots}
0256|             onSlotsChange={setSlots}
0257|             loadingRoles={loadingRoles}
0258|             beginLoad={beginLoad}
0259|             isLoadCurrent={isLoadCurrent}
0260|             endLoad={endLoad}
0261|             invalidateLoad={invalidateLoad}
0262|             defaultSymbol={defaultSymbol}
0263|             onDefaultSymbolChange={setDefaultSymbol}
0264|             onLoadDemo={() => void loadDemo()}
0265|           />
0266|           <div className="actions-bar">
0267|             <button
0268|               type="button"
0269|               className="btn btn-primary"
0270|               data-testid="continue-profile"
0271|               disabled={!importReady || loadingRoles.size > 0}
0272|               onClick={() => setStage('profile')}
0273|             >
0274|               Continue to profile
0275|             </button>
0276|             {!importReady ? (
0277|               <span className="muted">Add a prices file and map every required column to continue.</span>
0278|             ) : null}
0279|           </div>
0280|         </>
0281|       ) : null}
0282| 
0283|       {stage === 'profile' ? (
0284|         <>
0285|           <ProfilePanel config={config} onChange={setConfig} />
0286|           <div className="actions-bar">
0287|             <button type="button" className="btn btn-secondary" onClick={() => setStage('import')}>
0288|               Back to import
0289|             </button>
0290|             <button
0291|               type="button"
0292|               className="btn btn-primary"
0293|               data-testid="run-audit"
0294|               disabled={!importReady || !configReady || loadingRoles.size > 0}
0295|               onClick={() => void runAudit()}
0296|             >
0297|               Run audit
0298|             </button>
0299|           </div>
0300|         </>
0301|       ) : null}
0302| 
0303|       {stage === 'running' ? (
0304|         <section className="card" aria-label="Running audit">
0305|           <h2>Running audit…</h2>
0306|           <div className="progress-track" role="progressbar" aria-valuenow={progress.percent} aria-valuemin={0} aria-valuemax={100}>
0307|             <div className="progress-fill" style={{ width: `${progress.percent}%` }} />
0308|           </div>
0309|           <p data-testid="progress-stage">{progress.stage} — {progress.percent}%</p>
0310|           <p className="muted">Parsing and auditing happen in a local Web Worker; this page stays responsive.</p>
0311|           <button type="button" className="btn btn-secondary" data-testid="cancel-audit" onClick={cancelAudit}>
0312|             Cancel audit
0313|           </button>
0314|         </section>
0315|       ) : null}
0316| 
0317|       {stage === 'results' && report ? (
0318|         <>
0319|           <Overview report={report} symbolCount={timeline.length} />
0320|           <Timeline
0321|             timeline={timeline}
0322|             findings={report.findings}
0323|             selectedFindingId={selectedFindingId}
0324|             onSelectFinding={setSelectedFindingId}
0325|           />
0326|           <div className="findings-layout">
0327|             <Findings
0328|               findings={report.findings}
0329|               selectedFindingId={selectedFindingId}
0330|               onSelectFinding={setSelectedFindingId}
0331|             />
0332|             <EvidenceInspector
0333|               finding={report.findings.find((finding) => finding.id === selectedFindingId) ?? null}
0334|             />
0335|           </div>
0336|           <ExportPanel report={report} />
0337|           <div className="actions-bar">
0338|             <button type="button" className="btn btn-secondary" onClick={() => setStage('profile')}>
0339|               Re-run with a different profile
0340|             </button>
0341|             <button type="button" className="btn btn-primary" data-testid="new-audit" onClick={startOver}>
0342|               Start a new audit
0343|             </button>
0344|           </div>
0345|         </>
0346|       ) : null}
0347| 
0348|       <footer className="app-footer">
0349|         <p>
0350|           ActionAudit runs entirely in your browser: no uploads, no telemetry, no external requests.
0351|           It does not provide investment advice and does not modify your source data.
0352|         </p>
0353|       </footer>
0354|     </main>
0355|   );
0356| }
````

## src/ui/EvidenceInspector.tsx
SHA-256: c0dfe18d480b3b5ac3975d58a3ec25276d34f5ff8c2f7f8ec3f5bc7f5f50cda4
Bytes: 3418
Lines: 87

````text
0001| import type { AuditFinding, EvidenceItem } from '../core/types';
0002| import { STATUS_COLORS } from './Timeline';
0003| 
0004| interface EvidenceInspectorProps {
0005|   finding: AuditFinding | null;
0006| }
0007| 
0008| function EvidenceSection({ title, items }: { title: string; items: EvidenceItem[] }) {
0009|   return (
0010|     <div className="evidence-block">
0011|       <h4>{title}</h4>
0012|       <div className="evidence-items">
0013|         {items.map((item, index) => (
0014|           <details key={`${item.formulaId}-${index}`} className="evidence-item" open>
0015|             <summary className="evidence-head">
0016|               <code>{item.formulaId}</code>
0017|               <span className="muted">
0018|                 rows {item.rowRefs.map((ref) => `${ref.file}:${ref.row}`).join(', ')}
0019|               </span>
0020|             </summary>
0021|             <p><strong>Observed:</strong> {item.observed}</p>
0022|             {item.expected !== undefined ? <p><strong>Expected:</strong> {item.expected}</p> : null}
0023|             <p><strong>Source rows:</strong></p>
0024|             <ul className="row-refs">
0025|               {item.rowRefs.map((ref, refIndex) => (
0026|                 <li key={`${ref.file}-${ref.row}-${refIndex}`}>{ref.file}:{ref.row}</li>
0027|               ))}
0028|             </ul>
0029|             <p>{item.explanation}</p>
0030|           </details>
0031|         ))}
0032|       </div>
0033|     </div>
0034|   );
0035| }
0036| 
0037| function StringSection({ title, items }: { title: string; items: string[] }) {
0038|   return (
0039|     <div className="evidence-block">
0040|       <h4>{title}</h4>
0041|       <ul>{items.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul>
0042|     </div>
0043|   );
0044| }
0045| 
0046| /**
0047|  * Detail view for one finding: header, hypothesis, and the four evidence
0048|  * classes (supporting, counter, alternatives, missing). Evidence items
0049|  * are collapsible via native details/summary. Renders a placeholder when
0050|  * no finding is selected.
0051|  */
0052| export default function EvidenceInspector({ finding }: EvidenceInspectorProps) {
0053|   if (!finding) {
0054|     return (
0055|       <section className="card evidence-inspector" aria-label="Evidence inspector" data-testid="evidence-inspector">
0056|         <h2>Evidence inspector</h2>
0057|         <p className="muted">Select a finding to inspect its supporting evidence, counter-evidence, alternative explanations, and missing evidence.</p>
0058|       </section>
0059|     );
0060|   }
0061| 
0062|   return (
0063|     <section className="card evidence-inspector" aria-label="Evidence inspector" data-testid="evidence-inspector">
0064|       <h2>Evidence inspector</h2>
0065|       <div className="finding-detail" data-testid="finding-detail">
0066|         <h3>
0067|           {finding.id}
0068|           <span className="status-badge" style={{ backgroundColor: STATUS_COLORS[finding.status] }}>
0069|             {finding.status}
0070|           </span>
0071|         </h3>
0072|         <p className="muted">
0073|           {finding.category}
0074|           {finding.code ? ` · ${finding.code}` : ''}
0075|           {finding.symbol ? ` · ${finding.symbol}` : ''}
0076|           {finding.eventDate ? ` · event ${finding.eventDate}` : ''}
0077|           {` · severity ${finding.severity}`}
0078|         </p>
0079|         <p className="hypothesis">{finding.hypothesis}</p>
0080|         <EvidenceSection title="Supporting evidence" items={finding.supportingEvidence} />
0081|         <EvidenceSection title="Counter-evidence" items={finding.counterEvidence} />
0082|         <StringSection title="Alternative explanations" items={finding.alternatives} />
0083|         <StringSection title="Missing evidence" items={finding.missingEvidence} />
0084|       </div>
0085|     </section>
0086|   );
0087| }
````

## src/ui/ExportPanel.tsx (part 1/2)
SHA-256: 5db410f723d4bbfdc1ca22ef951375c0ac51eb5f5eab2d2a0cd9d76bd18c96ff
Bytes: 3600
Lines: 101
Part: 1/2, lines 1-89

````text
0001| import type { AuditReport } from '../core/types';
0002| import {
0003|   exportFileName,
0004|   renderFindingsCsv,
0005|   renderReportHtml,
0006|   serializeReport,
0007| } from '../io/export';
0008| 
0009| interface ExportPanelProps {
0010|   report: AuditReport;
0011| }
0012| 
0013| function downloadTextFile(fileName: string, text: string, mimeType: string): void {
0014|   const blob = new Blob([text], { type: mimeType });
0015|   const url = URL.createObjectURL(blob);
0016|   const anchor = document.createElement('a');
0017|   anchor.href = url;
0018|   anchor.download = fileName;
0019|   document.body.appendChild(anchor);
0020|   anchor.click();
0021|   anchor.remove();
0022|   // Revoke after the click has been dispatched so the download is not cut off.
0023|   window.setTimeout(() => URL.revokeObjectURL(url), 100);
0024| }
0025| 
0026| /**
0027|  * Export actions for a finished report: the §7.4 JSON, a self-contained
0028|  * offline HTML report, and the findings CSV. Files are generated locally
0029|  * from the in-memory report; nothing is uploaded.
0030|  */
0031| export default function ExportPanel({ report }: ExportPanelProps) {
0032|   return (
0033|     <section className="card export-panel" aria-label="Export report" data-testid="export-panel">
0034|       <h2>Export report</h2>
0035|       <p className="muted">
0036|         This report holds {report.findings.length} findings and{' '}
0037|         {report.inputManifest.length} input-file SHA-256 hashes. All three files are
0038|         generated locally in your browser from this report; your original data is not modified.
0039|       </p>
0040|       <div className="export-actions">
0041|         <div className="export-option">
0042|           <button
0043|             type="button"
0044|             className="btn btn-primary"
0045|             data-testid="export-json"
0046|             onClick={() => downloadTextFile(
0047|               exportFileName(report, 'json'),
0048|               serializeReport(report),
0049|               'application/json',
0050|             )}
0051|           >
0052|             Download report.json
0053|           </button>
0054|           <p className="muted">
0055|             Machine-readable <code>actionaudit.report/v1</code> JSON: input manifest with
0056|             SHA-256 hashes, declared bases and tolerances, status counts, and every
0057|             finding with its evidence and source row references.
0058|           </p>
0059|         </div>
0060|         <div className="export-option">
0061|           <button
0062|             type="button"
0063|             className="btn btn-primary"
0064|             data-testid="export-html"
0065|             onClick={() => downloadTextFile(
0066|               exportFileName(report, 'html'),
0067|               renderReportHtml(report),
0068|               'text/html',
0069|             )}
0070|           >
0071|             Download report.html
0072|           </button>
0073|           <p className="muted">
0074|             A single self-contained HTML file with inline styles and no scripts or
0075|             external resources. It opens offline by double-click and shows the same
0076|             manifest, configuration, limitations, and per-finding evidence.
0077|           </p>
0078|         </div>
0079|         <div className="export-option">
0080|           <button
0081|             type="button"
0082|             className="btn btn-primary"
0083|             data-testid="export-csv"
0084|             onClick={() => downloadTextFile(
0085|               exportFileName(report, 'csv'),
0086|               renderFindingsCsv(report),
0087|               'text/csv',
0088|             )}
0089|           >
````

