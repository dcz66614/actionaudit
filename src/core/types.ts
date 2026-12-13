import Decimal from 'decimal.js';

export const AUDIT_STATUSES = [
  'CONFIRMED_INCONSISTENCY', 'SUSPECTED_ANOMALY', 'CONSISTENT', 'INDETERMINATE',
] as const;
export type AuditStatus = (typeof AUDIT_STATUSES)[number];

export const SEVERITIES = ['INFO', 'LOW', 'MEDIUM', 'HIGH'] as const;
export type Severity = (typeof SEVERITIES)[number];

export const PRICE_BASES = ['UNADJUSTED', 'SPLIT_ADJUSTED', 'UNKNOWN'] as const;
export type PriceBasis = (typeof PRICE_BASES)[number];
// Volume uses the same vocabulary as price, with an independently declared basis.
export type VolumeBasis = PriceBasis;

export const ADJ_CLOSE_SEMANTICS = ['TOTAL_RETURN_ADJUSTED', 'PROVIDER_DEFINED', 'UNKNOWN'] as const;
export type AdjCloseSemantics = (typeof ADJ_CLOSE_SEMANTICS)[number];

export const DIVIDENDS_FIELD_SEMANTICS = ['ORDINARY_ONLY', 'INCLUDES_CAPITAL_GAINS', 'UNKNOWN'] as const;
export type DividendsFieldSemantics = (typeof DIVIDENDS_FIELD_SEMANTICS)[number];

export const ACTION_TYPES = [
  'cash_dividend',
  'capital_gain_distribution',
  'return_of_capital',
  'stock_split',
  'reverse_split',
  'unknown_cash_distribution',
] as const;
export type ActionType = (typeof ACTION_TYPES)[number];

export const SESSION_LABELS = ['pre', 'regular', 'post', 'unknown'] as const;
export type SessionLabel = (typeof SESSION_LABELS)[number];

export const FINDING_CATEGORIES = ['SPLIT', 'DISTRIBUTION', 'SESSION', 'VALIDATION'] as const;
export type FindingCategory = (typeof FINDING_CATEGORIES)[number];

export const FILE_ROLES = ['prices', 'actions', 'intraday'] as const;
export type FileRole = (typeof FILE_ROLES)[number];

interface SourceLocation {
  sourceFile: string;
  /** One-based physical CSV line where the record starts. The header is line 1. */
  sourceRow: number;
}

export interface PriceRow extends SourceLocation {
  symbol: string;
  /** YYYY-MM-DD */
  date: string;
  open: Decimal;
  high: Decimal;
  low: Decimal;
  close: Decimal;
  adjClose?: Decimal;
  volume: bigint;
  currency?: string;
}

export interface CorporateAction extends SourceLocation {
  symbol: string;
  /** YYYY-MM-DD */
  exDate: string;
  actionType: ActionType;
  cashAmount?: Decimal;
  splitNum?: bigint;
  splitDen?: bigint;
  currency?: string;
  sourceRef?: string;
}

export interface IntradayBar extends SourceLocation {
  symbol: string;
  /** YYYY-MM-DD */
  sessionDate: string;
  /** ISO 8601 timestamp with UTC offset. */
  timestamp: string;
  session: SessionLabel;
  open: Decimal;
  high: Decimal;
  low: Decimal;
  close: Decimal;
  volume: bigint;
}

export interface AuditConfig {
  priceBasis: PriceBasis;
  volumeBasis: VolumeBasis;
  adjCloseSemantics: AdjCloseSemantics;
  dividendsFieldSemantics: DividendsFieldSemantics;
  priceTolerancePct: number;
  volumeSupportTolerancePct: number;
  sessionPriceTolerancePct: number;
  sessionVolumeTolerancePct: number;
}

// These percentage tolerances are heuristic defaults for synthetic validation, not industry
// standards. They can never upgrade a price jump without an action record to a confirmed split.
export const DEFAULT_AUDIT_CONFIG: AuditConfig = {
  priceBasis: 'UNKNOWN',
  volumeBasis: 'UNKNOWN',
  adjCloseSemantics: 'UNKNOWN',
  dividendsFieldSemantics: 'UNKNOWN',
  priceTolerancePct: 8,
  volumeSupportTolerancePct: 45,
  sessionPriceTolerancePct: 0.1,
  sessionVolumeTolerancePct: 0.5,
};

export const LIMITS = {
  maxSymbols: 20,
  maxPriceRows: 100_000,
  maxActionRows: 10_000,
  maxIntradayRows: 250_000,
  maxFileBytes: 25 * 1024 * 1024,
} as const;

// Book §6.2 lists these ratios for hypothesis generation only. Confirmation requires an action record.
export const CANDIDATE_SPLIT_RATIOS: readonly { num: bigint; den: bigint }[] = [
  { num: 2n, den: 1n },
  { num: 3n, den: 1n },
  { num: 4n, den: 1n },
  { num: 5n, den: 1n },
  { num: 10n, den: 1n },
  { num: 20n, den: 1n },
  { num: 1n, den: 2n },
  { num: 1n, den: 3n },
  { num: 1n, den: 4n },
  { num: 1n, den: 5n },
  { num: 1n, den: 10n },
  { num: 1n, den: 20n },
];

export const REPORT_SCHEMA_VERSION = 'actionaudit.report/v1';

// RowRef refines Book §7.2's number[] to retain the source file identity alongside each physical row.
export interface RowRef {
  file: string;
  row: number;
}

export interface EvidenceItem {
  formulaId: string;
  observed: string;
  expected?: string;
  rowRefs: RowRef[];
  explanation: string;
}

export interface AuditFinding {
  id: string;
  category: FindingCategory;
  code?: string;
  status: AuditStatus;
  severity: Severity;
  symbol?: string;
  eventDate?: string;
  hypothesis: string;
  supportingEvidence: EvidenceItem[];
  counterEvidence: EvidenceItem[];
  alternatives: string[];
  missingEvidence: string[];
}

export interface InputManifestEntry {
  role: FileRole;
  fileName: string;
  byteSize: number;
  rowCount: number;
  sha256: string;
}

export type AuditSummary = Record<AuditStatus, number>;

export interface AuditReport {
  schemaVersion: typeof REPORT_SCHEMA_VERSION;
  appVersion: string;
  createdAt: string;
  inputManifest: InputManifestEntry[];
  config: AuditConfig;
  summary: AuditSummary;
  findings: AuditFinding[];
  limitations: string[];
  rawDataModified: false;
}

export interface AuditInput {
  prices: PriceRow[];
  actions: CorporateAction[];
  intraday: IntradayBar[];
  manifest: InputManifestEntry[];
  /** Intraday rows dropped by parsing/validation (R-04); absent means none known. */
  droppedIntraday?: DroppedRow[];
  /** Action rows dropped by parsing/validation (R-05); absent means none known. */
  droppedActions?: DroppedRow[];
  /** Price rows dropped by parsing/validation (fix-2 N-15); absent means none known. */
  droppedPrices?: DroppedRow[];
  /**
   * Provided input files that were rejected as a whole (fix-3 M-04):
   * role -> file-level error code (FILE_TOO_LARGE, INVALID_UTF8,
   * TOO_MANY_ROWS, header structure errors, ...). Checks depending on
   * an unavailable file must state that the input is unavailable
   * instead of asserting that records do not exist. Absent roles were
   * either usable or not provided.
   */
  unavailableFiles?: Partial<Record<FileRole, string>>;
  /**
   * Optional input files the caller did not provide at all (fix-5
   * L-05): role -> true. Distinct from unavailableFiles (provided
   * but rejected as a whole) and from a provided usable file with
   * no applicable records: checks depending on a not-provided file
   * must state that no file was provided, never that no record
   * exists. Absent roles were provided (usable or unavailable).
   */
  notProvidedFiles?: Partial<Record<FileRole, true>>;
}

/**
 * A source row that parsing or validation dropped before the audit checks
 * ran. Dropped rows must still reach the checks that would have consumed
 * them (R-04/R-05): a session day or distribution date with a dropped row
 * cannot be judged on the surviving rows alone.
 *
 * Fix-3 per-field reliability contract, tightened by fix-4 K-01
 * (alignment provability): each attribution field (symbol, the role's
 * date field, action_type) is judged independently. A field is
 * reliable only when its own cell parsed cleanly — present, in valid
 * format (calendar-valid for dates; a member of ACTION_TYPES for
 * action_type), unpolluted by a malformed or unterminated quote — AND
 * its column alignment is provable: the record's field count equals
 * the header field count and the field sits before any unterminated
 * quote's opening position (the quote then occupies the last column).
 * A ragged record, an extra cell before an unterminated quote, and an
 * early unterminated quote (field count below the header) all leave
 * alignment unprovable, because an extra leading cell can shift every
 * field into plausible-but-wrong columns; unprovable alignment makes
 * that field and every field after it unreliable. Value fields carry
 * a value only when the matching reliability flag is true;
 * propagation scopes by reliable fields only and treats an unreliable
 * field as unknown (conservative), never as the recovered guess.
 */
export interface DroppedRow {
  /** File role the dropped record came from (fix-2: structured propagation). */
  role: FileRole;
  /** Source file identity the dropped record came from. */
  file: string;
  /** One-based physical CSV line where the dropped record starts. */
  row: number;
  /** Issue code that caused the drop. */
  code: string;
  /** Symbol, present only when reliableSymbol is true. */
  symbol?: string;
  /** Price-row date (role 'prices'), present only when reliableDate is true. */
  date?: string;
  /** Intraday session date (role 'intraday'), present only when reliableDate is true. */
  sessionDate?: string;
  /** Action ex-date (role 'actions'), present only when reliableDate is true. */
  exDate?: string;
  /** Lowercased action_type, present only when reliableActionType is true. */
  actionType?: string;
  /** The symbol cell parsed cleanly and is non-empty (or is the declared default symbol). */
  reliableSymbol: boolean;
  /** The role's date cell parsed cleanly and is a real calendar date. */
  reliableDate: boolean;
  /**
   * The action_type cell parsed cleanly and its value is a member of
   * ACTION_TYPES (actions role only; fix-4 K-06 — the same formal
   * validation standard as calendar-valid dates).
   */
  reliableActionType: boolean;
}

/** The dropped row's date value for its role, when reliable. */
export function droppedDateOf(entry: DroppedRow): string | undefined {
  if (!entry.reliableDate) return undefined;
  return entry.role === 'prices' ? entry.date
    : entry.role === 'intraday' ? entry.sessionDate
      : entry.exDate;
}

/**
 * Whether the dropped row's symbol attribution rules it out for `symbol`:
 * only a reliable symbol different from the check's symbol excludes it.
 * An unreliable symbol could belong to any symbol.
 */
export function droppedSymbolExcluded(entry: DroppedRow, symbol: string): boolean {
  return entry.reliableSymbol && entry.symbol !== symbol;
}

/**
 * A dropped row bearing on one check, with whether its attribution to
 * that check is certain (reliable symbol matching the check and a
 * reliable date inside the judged scope) or merely possible
 * (attribution unknown). Evidence wording must keep the two apart
 * (fix-3 ruling 5): certain coverage "falls in" the scope, possible
 * coverage "may fall in" it.
 */
export interface AffectingDroppedRow {
  entry: DroppedRow;
  certain: boolean;
}

export function affectingCertainty(
  entry: DroppedRow, symbol: string, dateInScope: boolean,
): boolean {
  return entry.reliableSymbol && entry.symbol === symbol
    && entry.reliableDate && dateInScope;
}

/**
 * Per-row identity for evidence wording (fix-5 L-03): the RowRef
 * file identity (`role:fileName`) plus the physical row, so rows
 * from different files that share a physical row number stay
 * distinguishable in prose and map one-to-one onto the structured
 * RowRefs.
 */
export function droppedRowIdentity(entry: DroppedRow): string {
  return `${entry.file}:${entry.row}`;
}

/**
 * Fix-4 K-05 per-row coverage wording: certain coverage and possible
 * coverage are stated separately, each tied to its own dropped rows,
 * never collapsed into one may-fall claim that hides the certain
 * rows. A single-certainty set keeps the plain phrase. Row lists
 * carry the per-row file identity (fix-5 L-03).
 */
export function droppedCoverageText(
  dropped: readonly AffectingDroppedRow[],
  certainPhrase: string,
  possiblePhrase: string,
): string {
  const certain = dropped.filter(({ certain: isCertain }) => isCertain);
  const possible = dropped.filter(({ certain: isCertain }) => !isCertain);
  const rowList = (rows: readonly AffectingDroppedRow[]): string =>
    rows.map(({ entry }) => droppedRowIdentity(entry)).join(', ');
  if (possible.length === 0) return certainPhrase;
  if (certain.length === 0) return possiblePhrase;
  return `${certainPhrase} (${rowList(certain)}) and ${possiblePhrase} (${rowList(possible)})`;
}

export interface ValidationIssue {
  code: string;
  severity: 'ERROR' | 'WARNING';
  message: string;
  file?: string;
  row?: number;
  field?: string;
}

export interface FileParseResult<T> {
  role: FileRole;
  fileName: string;
  rows: T[];
  issues: ValidationIssue[];
  header: string[];
  /**
   * Data records the tokenizer encountered (fix-4 K-07): parsed rows
   * + dropped records + encountered-but-unprocessed records. The
   * last term is zero for usable files; a whole-file rejection
   * leaves its encountered records unprocessed. Only a row-limit
   * rejection caps the count at the limit plus one (fix-5 L-04);
   * every other rejection reports the full encountered count.
   */
  dataRowCount: number;
  /** Records dropped during parsing, with identity extracted from raw cells. */
  droppedRows: DroppedRow[];
  /**
   * File-level error code when the file was rejected as a whole and
   * no rows could be read (fix-3 M-04); absent for usable files,
   * including valid header-only files.
   */
  unavailableCode?: string;
}

export const PRICE_FIELDS = ['symbol', 'date', 'open', 'high', 'low', 'close', 'adj_close', 'volume', 'currency'] as const;
export type PriceField = (typeof PRICE_FIELDS)[number];
export const REQUIRED_PRICE_FIELDS = ['date', 'open', 'high', 'low', 'close', 'volume'] as const satisfies readonly PriceField[];

export const ACTION_FIELDS = [
  'symbol', 'ex_date', 'action_type', 'cash_amount', 'currency', 'split_num', 'split_den', 'source_ref',
] as const;
export type ActionField = (typeof ACTION_FIELDS)[number];

export const INTRADAY_FIELDS = [
  'symbol', 'session_date', 'timestamp', 'session', 'open', 'high', 'low', 'close', 'volume',
] as const;
export type IntradayField = (typeof INTRADAY_FIELDS)[number];

/** Maps standard field names to source CSV headers. */
export type ColumnMapping<F extends string = string> = Partial<Record<F, string>>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isEnumValue<T extends string>(options: readonly T[], value: unknown): value is T {
  return options.some((option) => option === value);
}

export function isAuditStatus(value: unknown): value is AuditStatus {
  return isEnumValue(AUDIT_STATUSES, value);
}

export function validateAuditConfigShape(value: unknown): string[] {
  if (!isRecord(value)) return ['config must be an object'];

  const problems: string[] = [];
  const enums = {
    priceBasis: PRICE_BASES,
    volumeBasis: PRICE_BASES,
    adjCloseSemantics: ADJ_CLOSE_SEMANTICS,
    dividendsFieldSemantics: DIVIDENDS_FIELD_SEMANTICS,
  };
  for (const [field, options] of Object.entries(enums)) {
    if (!isEnumValue(options, value[field])) {
      problems.push(`config.${field} must be one of ${options.join(', ')}`);
    }
  }

  for (const field of [
    'priceTolerancePct', 'volumeSupportTolerancePct', 'sessionPriceTolerancePct', 'sessionVolumeTolerancePct',
  ]) {
    const tolerance = value[field];
    if (typeof tolerance !== 'number' || !Number.isFinite(tolerance) || tolerance < 0) {
      problems.push(`config.${field} must be a finite, non-negative number`);
    }
  }
  return problems;
}

function validateArray(
  value: unknown,
  path: string,
  problems: string[],
  validateEntry: (entry: unknown, entryPath: string, problems: string[]) => void,
): void {
  if (!Array.isArray(value)) {
    problems.push(`${path} must be an array`);
    return;
  }
  for (const [index, entry] of value.entries()) {
    validateEntry(entry, `${path}[${index}]`, problems);
  }
}

// Book §5 FR-10 and §4.2: every finding carries supporting evidence, counter-evidence,
// alternative explanations, and missing evidence. An empty array states none of these,
// so each of the four must hold at least one explicit entry (e.g. a "none found" entry).
function validateNonEmptyArray(
  value: unknown,
  path: string,
  problems: string[],
  validateEntry: (entry: unknown, entryPath: string, problems: string[]) => void,
): void {
  if (Array.isArray(value) && value.length === 0) {
    problems.push(`${path} must be a non-empty array`);
    return;
  }
  validateArray(value, path, problems, validateEntry);
}

function validateString(value: unknown, path: string, problems: string[]): void {
  if (typeof value !== 'string') problems.push(`${path} must be a string`);
}

function validateEvidence(value: unknown, path: string, problems: string[]): void {
  if (!isRecord(value)) {
    problems.push(`${path} must be an object`);
    return;
  }

  for (const field of ['formulaId', 'observed', 'explanation']) {
    validateString(value[field], `${path}.${field}`, problems);
  }
  if (value.expected !== undefined) validateString(value.expected, `${path}.expected`, problems);

  const { rowRefs } = value;
  if (!Array.isArray(rowRefs) || rowRefs.length === 0) {
    problems.push(`${path}.rowRefs must be a non-empty array`);
    return;
  }
  for (const [index, ref] of rowRefs.entries()) {
    const refPath = `${path}.rowRefs[${index}]`;
    if (!isRecord(ref)) {
      problems.push(`${refPath} must be an object`);
      continue;
    }
    validateString(ref.file, `${refPath}.file`, problems);
    if (typeof ref.row !== 'number' || !Number.isInteger(ref.row) || ref.row <= 0) {
      problems.push(`${refPath}.row must be a positive integer`);
    }
  }
}

function validateFinding(value: unknown, path: string, problems: string[]): void {
  if (!isRecord(value)) {
    problems.push(`${path} must be an object`);
    return;
  }

  validateString(value.id, `${path}.id`, problems);
  validateString(value.hypothesis, `${path}.hypothesis`, problems);
  if (!isEnumValue(FINDING_CATEGORIES, value.category)) {
    problems.push(`${path}.category must be one of ${FINDING_CATEGORIES.join(', ')}`);
  }
  if (!isAuditStatus(value.status)) {
    problems.push(`${path}.status must be one of ${AUDIT_STATUSES.join(', ')}`);
  }
  if (!isEnumValue(SEVERITIES, value.severity)) {
    problems.push(`${path}.severity must be one of ${SEVERITIES.join(', ')}`);
  }
  for (const field of ['code', 'symbol', 'eventDate']) {
    if (value[field] !== undefined) validateString(value[field], `${path}.${field}`, problems);
  }

  validateNonEmptyArray(value.supportingEvidence, `${path}.supportingEvidence`, problems, validateEvidence);
  validateNonEmptyArray(value.counterEvidence, `${path}.counterEvidence`, problems, validateEvidence);
  validateNonEmptyArray(value.alternatives, `${path}.alternatives`, problems, validateString);
  validateNonEmptyArray(value.missingEvidence, `${path}.missingEvidence`, problems, validateString);
}

function validateManifestEntry(value: unknown, path: string, problems: string[]): void {
  if (!isRecord(value)) {
    problems.push(`${path} must be an object`);
    return;
  }

  if (!isEnumValue(FILE_ROLES, value.role)) {
    problems.push(`${path}.role must be one of ${FILE_ROLES.join(', ')}`);
  }
  validateString(value.fileName, `${path}.fileName`, problems);
  validateString(value.sha256, `${path}.sha256`, problems);
  for (const field of ['byteSize', 'rowCount']) {
    if (typeof value[field] !== 'number') problems.push(`${path}.${field} must be a number`);
  }
}

export function validateAuditReportShape(value: unknown): string[] {
  if (!isRecord(value)) return ['report must be an object'];

  const problems = validateAuditConfigShape(value.config);
  if (value.schemaVersion !== REPORT_SCHEMA_VERSION) {
    problems.push(`schemaVersion must be ${REPORT_SCHEMA_VERSION}`);
  }
  if (value.rawDataModified !== false) problems.push('rawDataModified must be false');
  validateString(value.appVersion, 'appVersion', problems);
  validateString(value.createdAt, 'createdAt', problems);

  const { summary } = value;
  if (isRecord(summary)) {
    for (const status of AUDIT_STATUSES) {
      const count = summary[status];
      if (typeof count !== 'number' || !Number.isInteger(count) || count < 0) {
        problems.push(`summary.${status} must be a non-negative integer`);
      }
    }
  } else {
    problems.push('summary must be an object');
  }

  validateArray(value.inputManifest, 'inputManifest', problems, validateManifestEntry);
  validateArray(value.findings, 'findings', problems, validateFinding);
  validateArray(value.limitations, 'limitations', problems, validateString);
  return problems;
}
