import Decimal from 'decimal.js';
// No third-party CSV parser: papaparse's bundle carries an XHR-based
// NetworkStreamer, which would put network literals into the shipped
// code (R-26). tokenizeCsv below implements the exact record/quote
// semantics this module relies on.
import {
  ACTION_FIELDS,
  ACTION_TYPES,
  INTRADAY_FIELDS,
  LIMITS,
  PRICE_FIELDS,
  REQUIRED_PRICE_FIELDS,
  SESSION_LABELS,
  type ActionField,
  type ColumnMapping,
  type CorporateAction,
  type FileParseResult,
  type FileRole,
  type IntradayBar,
  type IntradayField,
  type PriceField,
  type PriceRow,
  type ValidationIssue,
} from '../core/types';

export const HEADER_ALIASES = {
  adjusted_close: 'adj_close',
  exdate: 'ex_date',
  ticker: 'symbol',
} as const;

const STANDARD_FIELDS = new Set<string>([...PRICE_FIELDS, ...ACTION_FIELDS, ...INTRADAY_FIELDS]);
// symbol is not a required column: like prices/intraday, a defaultSymbol fills it
// when the column is absent, and its absence without one reports MISSING_SYMBOL.
const REQUIRED_ACTION_FIELDS = ['ex_date', 'action_type'] as const;
const REQUIRED_INTRADAY_FIELDS = [
  'session_date', 'timestamp', 'session', 'open', 'high', 'low', 'close', 'volume',
] as const;
const DECIMAL_PATTERN = /^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/;
// Fix-3 M-10: a signed integer is a parsed value, not a parse
// failure. The optional sign parses to bigint and domain violations
// (negative volume, non-positive split parts) are reported by
// validation as deterministic contradictions.
const INTEGER_PATTERN = /^[+-]?\d+$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIMESTAMP_PATTERN = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)(Z|[+-]\d{2}:\d{2})?$/;

function normalizeHeader(value: string): string {
  const normalized = value.trim().toLowerCase().replace(/[\s-]+/g, '_');
  return Object.hasOwn(HEADER_ALIASES, normalized)
    ? HEADER_ALIASES[normalized as keyof typeof HEADER_ALIASES]
    : normalized;
}

function describeValue(value: string): string {
  return JSON.stringify(value.length > 100 ? value.slice(0, 100) + '…' : value);
}

/**
 * Calendar validity for a YYYY-MM-DD string (shape plus real month/day,
 * leap years included). Shared by the formal date parser and dropped-row
 * attribution (fix-2 N-02): a shape-valid but calendar-invalid date such
 * as 2026-02-30 must not attribute a dropped row to a nonexistent day.
 */
export function isCalendarDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false;
  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(5, 7));
  const day = Number(value.slice(8));
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day >= 1 && day <= (daysInMonth[month - 1] ?? 0);
}

interface TokenizerError {
  code: string;
  message: string;
  /** Field the error occurred in; its recovered value is unreliable. */
  fieldIndex: number;
}

interface TokenizedRecord {
  cells: string[];
  /**
   * Number of fields the tokenizer produced for this record (fix-4
   * K-01): together with unterminatedFieldIndex this is the input to
   * the alignment-provability judgment — a field's column alignment
   * is provable only when fieldCount equals the header field count
   * and the field sits before any unterminated quote.
   */
  fieldCount: number;
  /** One-based physical line where the record starts. */
  startLine: number;
  /**
   * Every tokenizer error in the record (fix-3 M-01): each malformed
   * field is recorded, not just the first, so dropped-row attribution
   * can mark every polluted field unreliable. An unterminated quote
   * adds its own error and sets unterminatedFieldIndex.
   */
  errors: TokenizerError[];
  /** Field index of an unterminated quote; it and every later field are swallowed. */
  unterminatedFieldIndex?: number;
  /**
   * Physical lines after startLine swallowed by an unterminated quote
   * (fix-3 M-02): each becomes its own dropped record with fully
   * unreliable attribution, so swallowed input never vanishes silently.
   */
  swallowedLines: number[];
}

/**
 * The tokenizer error a record is reported under: an unterminated quote
 * outranks malformed trailing quotes (it also swallows the file tail);
 * otherwise the first malformed field. All errors still mark their
 * fields unreliable for attribution.
 */
function primaryTokenizerError(record: TokenizedRecord): TokenizerError {
  return record.errors.find((entry) => entry.code === 'PARSE_UNTERMINATED_QUOTE')
    ?? record.errors[0]!;
}

function countPhysicalLines(text: string, from: number, to: number): number {
  let lines = 0;
  for (let index = from; index < to; index += 1) {
    const char = text[index];
    if (char === '\r') {
      lines += 1;
      if (text[index + 1] === '\n') index += 1;
    } else if (char === '\n') {
      lines += 1;
    }
  }
  return lines;
}

/**
 * Fix-2 N-11: one tokenizer state machine splits records, extracts
 * cells, and reports each record's physical start line, so record
 * boundaries can never diverge between a scan pass and a parse pass
 * (the old two-pass design rejected whole files with
 * PARSE_STRUCTURE_MISMATCH on malformed trailing quotes).
 *
 * Semantics:
 * - a quote opens a quoted field only at field start (C-02: a quote
 *   inside an unquoted field, e.g. symbol AB"CD, is literal text);
 *   inside quotes `""` is an escaped quote and separators/delimiters
 *   are literal (physical lines still advance);
 * - a closing quote followed by a character other than a delimiter,
 *   separator, or EOF is malformed: the record carries an INVALID_CSV
 *   error, the field continues as unquoted text to the next delimiter,
 *   and the record is dropped with its true start line while later
 *   records parse normally;
 * - a quoted field unterminated at EOF carries a
 *   PARSE_UNTERMINATED_QUOTE error on its record;
 * - every separator ends a record, so text ending in a separator
 *   yields a trailing single-empty-field record; empty text yields [].
 */
function tokenizeCsv(text: string): TokenizedRecord[] {
  if (text === '') return [];
  // Fast path: no quotes and no CR means records are plain lines.
  if (!text.includes('"') && !text.includes('\r')) {
    return text.split('\n').map((lineText, index) => {
      const cells = lineText.split(',');
      return {
        cells,
        fieldCount: cells.length,
        startLine: index + 1,
        errors: [],
        swallowedLines: [],
      };
    });
  }

  const records: TokenizedRecord[] = [];
  const length = text.length;
  let index = 0;
  let line = 1;

  for (;;) {
    const startLine = line;
    const cells: string[] = [];
    const errors: TokenizerError[] = [];
    let unterminatedFieldIndex: number | undefined;
    let swallowedLines: number[] = [];

    for (;;) {
      if (text[index] === '"') {
        const segments: string[] = [];
        let segmentStart = index + 1;
        index += 1;
        let closed = false;
        while (index < length) {
          const quote = text.indexOf('"', index);
          if (quote === -1) {
            index = length;
            break;
          }
          line += countPhysicalLines(text, segmentStart, quote);
          if (text[quote + 1] === '"') {
            segments.push(text.slice(segmentStart, quote), '"');
            index = quote + 2;
            segmentStart = index;
            continue;
          }
          segments.push(text.slice(segmentStart, quote));
          index = quote + 1;
          closed = true;
          break;
        }
        if (!closed) {
          line += countPhysicalLines(text, segmentStart, length);
          segments.push(text.slice(segmentStart, length));
          unterminatedFieldIndex = cells.length;
          errors.push({
            code: 'PARSE_UNTERMINATED_QUOTE', message: 'Quoted field unterminated',
            fieldIndex: cells.length,
          });
          // Fix-3 M-02: report every physical line the unterminated
          // field swallowed. The line at EOF counts only when it holds
          // characters; a trailing separator inside the quote leaves an
          // empty final line that is not a swallowed record.
          const lastChar = text[length - 1];
          const lastSwallowedLine = lastChar === '\n' || lastChar === '\r' ? line - 1 : line;
          swallowedLines = [];
          for (let swallowed = startLine + 1; swallowed <= lastSwallowedLine; swallowed += 1) {
            swallowedLines.push(swallowed);
          }
          cells.push(segments.join(''));
          index = length;
        } else {
          const next = text[index];
          if (next === undefined || next === ',' || next === '\r' || next === '\n') {
            cells.push(segments.join(''));
          } else {
            errors.push({
              code: 'INVALID_CSV', message: 'Trailing quote on quoted field is malformed',
              fieldIndex: cells.length,
            });
            let end = index;
            while (end < length && text[end] !== ',' && text[end] !== '\r' && text[end] !== '\n') end += 1;
            segments.push(text.slice(index, end));
            cells.push(segments.join(''));
            index = end;
          }
        }
      } else {
        let end = length;
        const comma = text.indexOf(',', index);
        if (comma !== -1 && comma < end) end = comma;
        const lf = text.indexOf('\n', index);
        if (lf !== -1 && lf < end) end = lf;
        const cr = text.indexOf('\r', index);
        if (cr !== -1 && cr < end) end = cr;
        cells.push(text.slice(index, end));
        index = end;
      }

      if (index >= length) {
        records.push({ cells, fieldCount: cells.length, startLine, errors, unterminatedFieldIndex, swallowedLines });
        return records;
      }
      if (text[index] === ',') {
        index += 1;
        if (index >= length) {
          cells.push('');
          records.push({ cells, fieldCount: cells.length, startLine, errors, unterminatedFieldIndex, swallowedLines });
          return records;
        }
        continue;
      }
      // Separator: the record is complete.
      index += text[index] === '\r' && text[index + 1] === '\n' ? 2 : 1;
      line += 1;
      records.push({ cells, fieldCount: cells.length, startLine, errors, unterminatedFieldIndex, swallowedLines });
      if (index >= length) {
        records.push({ cells: [''], fieldCount: 1, startLine: line, errors: [], swallowedLines: [] });
        return records;
      }
      break;
    }
  }
}

/**
 * R-23: parses the first CSV record (the header) with the same
 * tokenizer as the full parser, so the import preview offers exactly
 * the columns the parser will see — including quoted headers
 * containing commas or line breaks. Returns trimmed header cells.
 */
export function parseHeaderRecord(text: string): string[] {
  const content = text.replace(/^\uFEFF/, '');
  if (content === '') return [];
  const [header] = tokenizeCsv(content);
  return header === undefined ? [] : header.cells.map((cell) => cell.trim());
}

// Decimal construction dominates large-file parsing; Decimals are
// immutable, so repeated literals (the common case in price files)
// share one instance through a bounded cache.
const DECIMAL_CACHE_LIMIT = 8192;
const decimalCache = new Map<string, Decimal>();

function internDecimal(value: string): Decimal {
  const cached = decimalCache.get(value);
  if (cached !== undefined) return cached;
  const decimal = new Decimal(value);
  if (decimalCache.size >= DECIMAL_CACHE_LIMIT) decimalCache.clear();
  decimalCache.set(value, decimal);
  return decimal;
}

type MappingOptions<F extends string> = { mapping?: ColumnMapping<F> };
type SymbolOptions<F extends string> = MappingOptions<F> & { defaultSymbol?: string };

interface CsvSchema<F extends string> {
  role: FileRole;
  fields: readonly F[];
  required: readonly F[];
  maxRows: number;
}

const PRICE_SCHEMA: CsvSchema<PriceField> = {
  role: 'prices', fields: PRICE_FIELDS, required: REQUIRED_PRICE_FIELDS, maxRows: LIMITS.maxPriceRows,
};
const ACTION_SCHEMA: CsvSchema<ActionField> = {
  role: 'actions', fields: ACTION_FIELDS, required: REQUIRED_ACTION_FIELDS, maxRows: LIMITS.maxActionRows,
};
const INTRADAY_SCHEMA: CsvSchema<IntradayField> = {
  role: 'intraday', fields: INTRADAY_FIELDS, required: REQUIRED_INTRADAY_FIELDS, maxRows: LIMITS.maxIntradayRows,
};

function emptyResult<T>(role: FileRole, fileName: string): FileParseResult<T> {
  return { role, fileName, rows: [], issues: [], header: [], dataRowCount: 0, droppedRows: [] };
}

function fileTooLarge<T>(result: FileParseResult<T>, byteSize: number): FileParseResult<T> {
  result.unavailableCode = 'FILE_TOO_LARGE';
  result.issues.push({
    code: 'FILE_TOO_LARGE',
    severity: 'ERROR',
    file: result.fileName,
    message: `The file has ${byteSize} bytes. The limit is ${LIMITS.maxFileBytes} bytes.`,
  });
  return result;
}

function resolveColumns<F extends string>(
  schema: CsvSchema<F>,
  header: string[],
  options: SymbolOptions<F>,
  report: (code: string, message: string, field?: string) => void,
): Map<string, number> | undefined {
  const normalized = header.map(normalizeHeader);
  const byHeader = new Map<string, number[]>();
  const prefixes = new Set<string>();
  for (const [index, name] of normalized.entries()) {
    const indices = byHeader.get(name);
    if (indices) indices.push(index);
    else byHeader.set(name, [index]);

    const prefix = /^(.+?)_(adj_close|open|high|low|close|volume)$/.exec(name)?.[1];
    if (prefix && !STANDARD_FIELDS.has(name)) prefixes.add(prefix);
  }
  if (prefixes.size >= 2) {
    report('AMBIGUOUS_STRUCTURE', `The header contains multiple price column prefixes, including ${[...prefixes].slice(0, 2).map(describeValue).join(' and ')}.`);
    return;
  }

  const columns = new Map<string, number>();
  const claimed = new Map<number, F>();
  for (const field of schema.fields) {
    const mappedName = options.mapping?.[field];
    // R-22: '' is the explicit "do not read this column" sentinel. A
    // required field mapped to '' is a missing required column; an
    // optional field mapped to '' contributes no values (symbol falls
    // back to the default symbol, exactly as when its column is absent).
    if (mappedName === '') {
      if (schema.required.includes(field)) {
        report('MISSING_REQUIRED_COLUMN', `The required column ${field} is explicitly unmapped.`, field);
      } else if (field === 'symbol' && options.defaultSymbol === undefined) {
        report('MISSING_SYMBOL', 'A symbol column or a default symbol is required.', field);
      }
      continue;
    }
    const indices = byHeader.get(mappedName === undefined ? field : normalizeHeader(mappedName));
    if (!indices) {
      if (mappedName !== undefined) {
        report('MISSING_REQUIRED_COLUMN', `The column ${describeValue(mappedName)} mapped to ${field} is missing.`, field);
      } else if (schema.required.includes(field)) {
        report('MISSING_REQUIRED_COLUMN', `The required column ${field} is missing.`, field);
      } else if (field === 'symbol' && options.defaultSymbol === undefined) {
        report('MISSING_SYMBOL', 'A symbol column or a default symbol is required.', field);
      }
      continue;
    }

    const [index] = indices;
    if (index === undefined || indices.length > 1) {
      report('AMBIGUOUS_STRUCTURE', `Multiple columns resolve to ${field}.`, field);
      continue;
    }
    const previousField = claimed.get(index);
    if (previousField !== undefined) {
      report('AMBIGUOUS_STRUCTURE', `Column ${describeValue(header[index] ?? '')} resolves to both ${previousField} and ${field}.`, field);
      continue;
    }
    columns.set(field, index);
    claimed.set(index, field);
  }
  return columns;
}

function isBlank(cells: string[]): boolean {
  return cells.every((cell) => cell.trim() === '');
}

function parseCsv<T, F extends string>(
  text: string,
  fileName: string,
  schema: CsvSchema<F>,
  options: SymbolOptions<F>,
  readRow: (record: CsvRecord) => T | undefined,
): FileParseResult<T> {
  const result = emptyResult<T>(schema.role, fileName);
  const byteSize = new TextEncoder().encode(text).length;
  if (byteSize > LIMITS.maxFileBytes) return fileTooLarge(result, byteSize);

  const report = (code: string, message: string, field?: string) => {
    result.issues.push({ code, message, severity: 'ERROR', file: fileName, field });
  };
  const content = text.replace(/^\uFEFF/, '');
  if (content === '') {
    report('EMPTY_FILE', 'The CSV file is empty.');
    result.unavailableCode = 'EMPTY_FILE';
    return result;
  }

  const records = tokenizeCsv(content);
  const [headerRecord] = records;
  if (!headerRecord) {
    report('EMPTY_FILE', 'The CSV file is empty.');
    result.unavailableCode = 'EMPTY_FILE';
    return result;
  }
  // Fix-3 M-07 + fix-4 K-07 rowCount contract, cap scope narrowed
  // by fix-5 L-04: counting and per-row processing share one
  // ignorable standard — a record is a pure blank line only when
  // it carries no tokenizer error and every cell is blank.
  // dataRowCount (the manifest rowCount) is the number of data
  // records the tokenizer encountered, pure blank lines excluded,
  // an unterminated record counting once per physical line it
  // spans. For a usable file it reconciles exactly as parsed rows
  // + dropped records. When the file is rejected as a whole, the
  // encountered records were neither parsed nor dropped, so the
  // reconciliation is parsed + dropped + encountered-but-
  // unprocessed. Header tokenizer errors and MULTI_LAYER_HEADER
  // take precedence over the row limit and report the full
  // encountered count even past the limit. Header structure is
  // checked after the row limit. Past the limit, TOO_MANY_ROWS
  // reports a disclosed count capped at the limit plus one and
  // the structure defect is not separately reported. At or below
  // the limit, a structure rejection reports the full encountered
  // count. Files rejected before tokenization (oversized,
  // invalid UTF-8, empty) encountered no data records and report 0.
  const isIgnorable = (record: TokenizedRecord): boolean =>
    record.errors.length === 0 && isBlank(record.cells);
  const countEncountered = (): string[] | undefined => {
    let first: string[] | undefined;
    for (let index = 1; index < records.length; index += 1) {
      const record = records[index]!;
      if (isIgnorable(record)) continue;
      first ??= record.cells;
      result.dataRowCount += 1 + record.swallowedLines.length;
    }
    return first;
  };
  if (headerRecord.errors.length > 0) {
    const primary = primaryTokenizerError(headerRecord);
    result.issues.push({
      code: primary.code, severity: 'ERROR', file: fileName,
      row: 1, message: primary.message,
    });
    result.unavailableCode = primary.code;
    // Lines swallowed by an unterminated quote in the header itself
    // are encountered data lines too (K-07), counted in full
    // (fix-5 L-04: a header tokenizer rejection never caps the count).
    result.dataRowCount = headerRecord.swallowedLines.length;
    countEncountered();
    return result;
  }
  const header = headerRecord.cells;

  result.header = header.map((cell) => cell.trim());
  const firstDataRecord = countEncountered();

  const headerCellCount = firstDataRecord?.filter((cell) => STANDARD_FIELDS.has(normalizeHeader(cell))).length ?? 0;
  if (headerCellCount >= 2) {
    report('MULTI_LAYER_HEADER', 'The first data record contains multiple column names. Use a single header record.');
    result.unavailableCode = 'MULTI_LAYER_HEADER';
    return result;
  }
  if (result.dataRowCount > schema.maxRows) {
    // Fix-5 L-04: the row-limit rejection is the only path that
    // caps the encountered count, at the limit plus one; the cap
    // is disclosed here and in the report limitations.
    result.dataRowCount = schema.maxRows + 1;
    report(
      'TOO_MANY_ROWS',
      `The file has more than ${schema.maxRows} data rows `
      + `(counting stopped at ${result.dataRowCount} encountered records; `
      + `the true record count may be higher). The limit is ${schema.maxRows}.`,
    );
    result.unavailableCode = 'TOO_MANY_ROWS';
    return result;
  }

  const columns = resolveColumns(schema, result.header, options, report);
  if (!columns || result.issues.length > 0) {
    // Header structure rejection: the file as a whole is unavailable
    // (fix-3 M-04), under the first structural error code.
    result.unavailableCode = result.issues.find((issue) => issue.severity === 'ERROR')?.code
      ?? 'AMBIGUOUS_STRUCTURE';
    return result;
  }

  const knownIndices = new Set(columns.values());
  for (const [index, field] of header.entries()) {
    if (!knownIndices.has(index)) {
      result.issues.push({
        code: 'UNKNOWN_COLUMN', severity: 'WARNING', file: fileName, field,
        message: `Ignoring unknown column ${describeValue(field)}.`,
      });
    }
  }

  // Dropped records keep an identity extracted from their raw cells so the
  // audit checks can attribute the loss to a symbol and date (R-04/R-05)
  // instead of judging the surviving rows as if nothing were missing.
  const rawValue = (cells: string[], field: string): string | undefined => {
    const columnIndex = columns.get(field);
    if (columnIndex === undefined) return undefined;
    const value = cells[columnIndex]?.trim();
    return value === undefined || value === '' ? undefined : value;
  };
  const rawDate = (cells: string[], field: string): string | undefined => {
    const value = rawValue(cells, field);
    // Fix-2 N-02: attribution reuses the formal calendar validation, so a
    // calendar-invalid date leaves the dropped row unattributable instead
    // of filing it under a day that can never be checked.
    return value !== undefined && isCalendarDate(value) ? value : undefined;
  };
  const noteDropped = (
    cells: string[], sourceRow: number, code: string,
    detail?: { tokenized?: TokenizedRecord; swallowed?: boolean },
  ) => {
    // Fix-3 per-field reliability (M-01/M-08), tightened by fix-4
    // K-01 (alignment provability): a field's recovered value is a
    // guess when the field itself was malformed (every malformed
    // field counts, not just the first), when an unterminated quote
    // swallows it, when the whole physical line was swallowed, or
    // when the field's column alignment cannot be proven. Alignment
    // is provable only when the record's field count equals the
    // header field count AND the field sits before any unterminated
    // quote's opening position (the quote then occupies the last
    // column, and the count proof works exactly as for an ordinary
    // record). Fix-3 exempted unterminated records from the count
    // check, but an extra cell written before the quote shifts every
    // later field while the count stays unprovable — including the
    // early-quote case (fieldCount < header, R4 variant F), where
    // shifted values can still look plausible. When alignment is
    // unprovable, that field and every field after it are unreliable
    // attribution; since the count condition is record-wide, an
    // unprovable count makes every attribution field unreliable.
    const fieldCount = detail?.tokenized?.fieldCount ?? cells.length;
    const alignmentProvable = detail?.swallowed !== true && fieldCount === header.length;
    const fieldClean = (field: string): boolean => {
      if (!alignmentProvable) return false;
      const tokenized = detail?.tokenized;
      if (tokenized === undefined) return true;
      const columnIndex = columns.get(field);
      if (columnIndex === undefined) return true;
      if (tokenized.unterminatedFieldIndex !== undefined
        && columnIndex >= tokenized.unterminatedFieldIndex) return false;
      return !tokenized.errors.some((entry) => entry.fieldIndex === columnIndex);
    };
    // Fix-2 N-02: the default symbol fills attribution only when no
    // symbol column is mapped (the same condition under which the formal
    // parser would use it). A mapped-but-empty symbol cell is
    // unattributable, never silently the default symbol's row.
    let symbol: string | undefined;
    let reliableSymbol = false;
    if (columns.has('symbol')) {
      const value = rawValue(cells, 'symbol');
      reliableSymbol = fieldClean('symbol') && value !== undefined;
      symbol = reliableSymbol ? value : undefined;
    } else if (alignmentProvable && options.defaultSymbol?.trim()) {
      symbol = options.defaultSymbol;
      reliableSymbol = true;
    }
    const dateField = schema.role === 'prices' ? 'date'
      : schema.role === 'intraday' ? 'session_date' : 'ex_date';
    const dateValue = rawDate(cells, dateField);
    const reliableDate = fieldClean(dateField) && dateValue !== undefined;
    const actionTypeValue = schema.role === 'actions'
      ? rawValue(cells, 'action_type')?.toLowerCase()
      : undefined;
    // Fix-4 K-06: action_type reliability uses the field's formal
    // validation (membership in ACTION_TYPES), the same standard as
    // calendar validity for dates. An enum-invalid value such as
    // "mistyped" is unreliable attribution, never a known type.
    const reliableActionType = schema.role === 'actions'
      && fieldClean('action_type') && actionTypeValue !== undefined
      && (ACTION_TYPES as readonly string[]).includes(actionTypeValue);
    result.droppedRows.push({
      role: schema.role,
      file: fileName,
      row: sourceRow,
      code,
      symbol,
      date: schema.role === 'prices' && reliableDate ? dateValue : undefined,
      sessionDate: schema.role === 'intraday' && reliableDate ? dateValue : undefined,
      exDate: schema.role === 'actions' && reliableDate ? dateValue : undefined,
      ...(reliableActionType ? { actionType: actionTypeValue } : {}),
      reliableSymbol,
      reliableDate,
      reliableActionType,
    });
  };

  for (const [index, tokenized] of records.entries()) {
    if (index === 0) continue;
    const cells = tokenized.cells;
    const sourceRow = tokenized.startLine;
    if (tokenized.errors.length === 0 && isBlank(cells)) continue;
    const record = new CsvRecord(cells, columns, result.issues, fileName, sourceRow, options.defaultSymbol);
    if (tokenized.errors.length > 0) {
      // Fix-2 N-11: a malformed or unterminated quote drops only its
      // own record (with its true physical line) into droppedRows
      // propagation; the rest of the file parses normally. Fix-3
      // M-02: an unterminated quote keeps CSV semantics (content runs
      // to EOF), but every swallowed physical line also becomes a
      // dropped record with fully unreliable attribution, so the
      // swallowed input propagates conservatively instead of
      // vanishing. The PARSE_UNTERMINATED_QUOTE issue stays anchored
      // at the first line.
      const primary = primaryTokenizerError(tokenized);
      record.error(primary.code, primary.message);
      noteDropped(cells, sourceRow, primary.code, { tokenized });
      for (const swallowedLine of tokenized.swallowedLines) {
        noteDropped([], swallowedLine, 'PARSE_UNTERMINATED_QUOTE', { swallowed: true });
      }
      continue;
    }
    if (cells.length !== header.length) {
      record.error('RAGGED_ROW', `The row has ${cells.length} cells. The header has ${header.length} columns.`);
      noteDropped(cells, sourceRow, 'RAGGED_ROW');
      continue;
    }
    const issueCount = result.issues.length;
    const row = readRow(record);
    if (row !== undefined && result.issues.length === issueCount) {
      result.rows.push(row);
    } else {
      noteDropped(cells, sourceRow, result.issues[issueCount]?.code ?? 'PARSE_DROPPED');
    }
  }
  return result;
}

class CsvRecord {
  constructor(
    private cells: string[],
    private columns: Map<string, number>,
    private issues: ValidationIssue[],
    readonly sourceFile: string,
    readonly sourceRow: number,
    private defaultSymbol?: string,
  ) {}

  error(code: string, message: string, field?: string): void {
    this.issues.push({
      code, message, severity: 'ERROR', file: this.sourceFile, row: this.sourceRow, field,
    });
  }

  optional(field: string): string | undefined {
    const index = this.columns.get(field);
    if (index === undefined) return;
    return this.cells[index]?.trim() || undefined;
  }

  required(field: string): string | undefined {
    const value = this.optional(field);
    if (value === undefined) this.error('MISSING_VALUE', `The required value for ${field} is missing.`, field);
    return value;
  }

  symbol(): string | undefined {
    const symbol = this.columns.has('symbol') ? this.optional('symbol') : this.defaultSymbol;
    if (symbol?.trim()) return symbol;
    this.error('MISSING_SYMBOL', 'The symbol is missing.', 'symbol');
  }

  decimal(field: string, required = false): Decimal | undefined {
    const value = required ? this.required(field) : this.optional(field);
    if (value === undefined) return;
    // C-03: bound the numeric domain at parse time. An extreme exponent
    // (1e999999) is finite but expands without bound in fixed-notation
    // evidence strings; reject |exponent| > 30 and fields over 64 chars.
    const exponent = value.includes('e') || value.includes('E')
      ? /[eE]([+-]?\d+)$/.exec(value)?.[1]
      : undefined;
    const exponentOutOfRange = exponent !== undefined && Math.abs(Number(exponent)) > 30;
    if (!exponentOutOfRange && value.length <= 64 && DECIMAL_PATTERN.test(value)) {
      const decimal = internDecimal(value);
      // Decimal can overflow or underflow on an out-of-range exponent.
      const underflow = decimal.isZero() && /^[^eE]*[1-9]/.test(value);
      if (decimal.isFinite() && !underflow) return decimal;
    }
    this.error('INVALID_NUMBER', `${field} has an invalid decimal value ${describeValue(value)}.`, field);
  }

  integer(field: 'volume' | 'split_num' | 'split_den'): bigint | undefined {
    const isVolume = field === 'volume';
    const value = isVolume ? this.required(field) : this.optional(field);
    if (value === undefined) return;
    if (value.length <= 64 && INTEGER_PATTERN.test(value)) return BigInt(value);
    // Fix-2 N-06 + fix-3 M-10: an unparseable integer (non-numeric
    // text, decimals, over-length) is a parse failure
    // (INVALID_NUMBER -> INDETERMINATE), not a deterministic domain
    // violation. A signed integer parses successfully; INVALID_VOLUME /
    // INVALID_SPLIT_RATIO are reserved for parsed values that violate
    // the domain (negative volume, non-positive or misdirected ratio),
    // which validation reports as CONFIRMED contradictions.
    this.error(
      'INVALID_NUMBER',
      `${field} must be an integer (optional sign followed by digits). Received ${describeValue(value)}.`,
      field,
    );
  }

  date(field: string): string | undefined {
    const value = this.required(field);
    if (value === undefined) return;
    if (isCalendarDate(value)) return value;
    this.error('INVALID_DATE', `${field} must be a calendar date in YYYY-MM-DD format. Received ${describeValue(value)}.`, field);
  }

  label<T extends string>(field: 'action_type' | 'session', labels: readonly T[]): T | undefined {
    const isSession = field === 'session';
    const value = isSession ? this.optional(field) : this.required(field);
    if (value === undefined) {
      if (isSession) this.error('SESSION_LABEL_MISSING', 'A session label is required.', field);
      return;
    }
    const normalized = value.toLowerCase();
    const label = labels.find((candidate) => candidate === normalized);
    if (label !== undefined) return label;
    this.error(
      isSession ? 'INVALID_SESSION_LABEL' : 'UNKNOWN_ACTION_TYPE',
      `${field} has an unrecognized value ${describeValue(value)}.`,
      field,
    );
  }

  timestamp(): string | undefined {
    const value = this.required('timestamp');
    if (value === undefined) return;
    const match = TIMESTAMP_PATTERN.exec(value);
    if (match && !match[2]) {
      this.error('TIMESTAMP_MISSING_OFFSET', `Timestamp ${describeValue(value)} requires a UTC offset.`, 'timestamp');
    } else if (!match || Number.isNaN(Date.parse(value))) {
      this.error('INVALID_TIMESTAMP', `Timestamp ${describeValue(value)} is invalid.`, 'timestamp');
    } else {
      return value;
    }
  }

  ohlcv(): Pick<PriceRow, 'open' | 'high' | 'low' | 'close' | 'volume'> | undefined {
    const open = this.decimal('open', true);
    const high = this.decimal('high', true);
    const low = this.decimal('low', true);
    const close = this.decimal('close', true);
    const volume = this.integer('volume');
    if (open && high && low && close && volume !== undefined) return { open, high, low, close, volume };
  }
}

export function parsePricesCsv(text: string, fileName: string, options: SymbolOptions<PriceField> = {}): FileParseResult<PriceRow> {
  return parseCsv(text, fileName, PRICE_SCHEMA, options, (record) => {
    const symbol = record.symbol();
    const date = record.date('date');
    const ohlcv = record.ohlcv();
    const adjClose = record.decimal('adj_close');
    if (!symbol || !date || !ohlcv) return;
    return {
      ...ohlcv, symbol, date, adjClose, currency: record.optional('currency'),
      sourceFile: record.sourceFile, sourceRow: record.sourceRow,
    };
  });
}

export function parseActionsCsv(text: string, fileName: string, options: SymbolOptions<ActionField> = {}): FileParseResult<CorporateAction> {
  return parseCsv(text, fileName, ACTION_SCHEMA, options, (record) => {
    const symbol = record.symbol();
    const exDate = record.date('ex_date');
    const actionType = record.label('action_type', ACTION_TYPES);
    const cashAmount = record.decimal('cash_amount');
    const splitNum = record.integer('split_num');
    const splitDen = record.integer('split_den');
    if (!symbol || !exDate || !actionType) return;
    return {
      symbol, exDate, actionType, cashAmount, splitNum, splitDen,
      currency: record.optional('currency'), sourceRef: record.optional('source_ref'),
      sourceFile: record.sourceFile, sourceRow: record.sourceRow,
    };
  });
}

export function parseIntradayCsv(text: string, fileName: string, options: SymbolOptions<IntradayField> = {}): FileParseResult<IntradayBar> {
  return parseCsv(text, fileName, INTRADAY_SCHEMA, options, (record) => {
    const symbol = record.symbol();
    const sessionDate = record.date('session_date');
    const timestamp = record.timestamp();
    const session = record.label('session', SESSION_LABELS);
    const ohlcv = record.ohlcv();
    if (!symbol || !sessionDate || !timestamp || !session || !ohlcv) return;
    return {
      ...ohlcv, symbol, sessionDate, timestamp, session,
      sourceFile: record.sourceFile, sourceRow: record.sourceRow,
    };
  });
}

function parseBytes<T>(
  bytes: Uint8Array,
  fileName: string,
  role: FileRole,
  parseText: (text: string) => FileParseResult<T>,
): FileParseResult<T> {
  const result = emptyResult<T>(role, fileName);
  if (bytes.length > LIMITS.maxFileBytes) return fileTooLarge(result, bytes.length);

  let text: string;
  try {
    text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch {
    result.issues.push({
      code: 'INVALID_UTF8', severity: 'ERROR', file: fileName,
      message: 'The file contains invalid UTF-8 bytes.',
    });
    result.unavailableCode = 'INVALID_UTF8';
    return result;
  }
  return parseText(text);
}

export function parsePricesBytes(bytes: Uint8Array, fileName: string, options?: SymbolOptions<PriceField>): FileParseResult<PriceRow> {
  return parseBytes(bytes, fileName, 'prices', (text) => parsePricesCsv(text, fileName, options));
}

export function parseActionsBytes(bytes: Uint8Array, fileName: string, options?: SymbolOptions<ActionField>): FileParseResult<CorporateAction> {
  return parseBytes(bytes, fileName, 'actions', (text) => parseActionsCsv(text, fileName, options));
}

export function parseIntradayBytes(bytes: Uint8Array, fileName: string, options?: SymbolOptions<IntradayField>): FileParseResult<IntradayBar> {
  return parseBytes(bytes, fileName, 'intraday', (text) => parseIntradayCsv(text, fileName, options));
}
