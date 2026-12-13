import { LIMITS, type CorporateAction, type IntradayBar, type PriceRow, type ValidationIssue } from './types';

interface ValidationResult<T> {
  rows: T[];
  issues: ValidationIssue[];
}

type SourceRow = Pick<PriceRow, 'sourceFile' | 'sourceRow'>;
type OhlcRow = Pick<PriceRow, 'open' | 'high' | 'low' | 'close' | 'sourceFile' | 'sourceRow'>;

function rowIssue(
  row: SourceRow,
  code: string,
  message: string,
  field?: string,
  severity: ValidationIssue['severity'] = 'ERROR',
): ValidationIssue {
  return { code, message, severity, file: row.sourceFile, row: row.sourceRow, field };
}

function limitExceeded<T>(code: string, message: string): ValidationResult<T> {
  return { rows: [], issues: [{ code, severity: 'ERROR', message }] };
}

function validateOhlc(row: OhlcRow, issues: ValidationIssue[]): void {
  const { open, high, low, close } = row;
  for (const field of ['open', 'high', 'low', 'close'] as const) {
    if (row[field].lte(0)) {
      issues.push(rowIssue(row, 'NON_POSITIVE_PRICE', `${field} must be positive. Received ${row[field]}.`, field));
    }
  }

  if (high.lt(low) || high.lt(open) || high.lt(close) || low.gt(open) || low.gt(close)) {
    issues.push(rowIssue(
      row, 'INVALID_OHLC',
      `High and low must bound the open and close. Received open ${open}, high ${high}, low ${low}, close ${close}.`,
    ));
  }
}

export function validatePriceRows(rows: PriceRow[]): ValidationResult<PriceRow> {
  if (rows.length > LIMITS.maxPriceRows) {
    return limitExceeded('TOO_MANY_ROWS', `Received ${rows.length} price rows. The limit is ${LIMITS.maxPriceRows}.`);
  }

  const symbolCount = new Set(rows.map((row) => row.symbol)).size;
  if (symbolCount > LIMITS.maxSymbols) {
    return limitExceeded('TOO_MANY_SYMBOLS', `Received ${symbolCount} symbols. The limit is ${LIMITS.maxSymbols}.`);
  }

  const datesBySymbol = new Map<string, Set<string>>();
  const currencies = new Map<string, string>();
  const issues: ValidationIssue[] = [];
  const validRows: PriceRow[] = [];

  for (const row of rows) {
    const issueCount = issues.length;
    const { symbol, date, currency, adjClose } = row;

    validateOhlc(row, issues);
    // The CSV parser already rejects negative volume, but validation must also
    // catch rows constructed by any other path.
    if (row.volume < 0n) {
      issues.push(rowIssue(row, 'INVALID_VOLUME', `volume must be non-negative. Received ${row.volume}.`, 'volume'));
    }
    if (adjClose?.lte(0)) {
      issues.push(rowIssue(row, 'NON_POSITIVE_PRICE', `adj_close must be positive. Received ${adjClose}.`, 'adj_close'));
    }

    // R-24: an invalid row must not occupy the (symbol, date) dedupe key
    // or the symbol's currency slot — the first *valid* row wins, and a
    // later valid row for the same key survives when the earlier row was
    // rejected. Two valid rows for one key still yield DUPLICATE.
    if (issues.length === issueCount) {
      const dates = datesBySymbol.get(symbol);
      if (dates?.has(date)) {
        issues.push(rowIssue(row, 'DUPLICATE_SYMBOL_DATE', `Duplicate price row for ${JSON.stringify(symbol)} on ${date}.`));
      } else {
        if (currency !== undefined) {
          const expected = currencies.get(symbol);
          if (expected !== undefined && currency !== expected) {
            issues.push(rowIssue(
              row, 'CURRENCY_CONFLICT',
              `Currency ${JSON.stringify(currency)} conflicts with ${JSON.stringify(expected)} for ${JSON.stringify(symbol)}.`,
              'currency',
            ));
          }
        }
        if (issues.length === issueCount) {
          if (dates) dates.add(date);
          else datesBySymbol.set(symbol, new Set([date]));
          if (currency !== undefined && !currencies.has(symbol)) currencies.set(symbol, currency);
        }
      }
    }

    if (issues.length === issueCount) validRows.push(row);
  }

  return { rows: validRows, issues };
}

export function validateActions(rows: CorporateAction[]): ValidationResult<CorporateAction> {
  if (rows.length > LIMITS.maxActionRows) {
    return limitExceeded('TOO_MANY_ROWS', `Received ${rows.length} action rows. The limit is ${LIMITS.maxActionRows}.`);
  }

  const issues: ValidationIssue[] = [];
  const validRows: CorporateAction[] = [];
  for (const row of rows) {
    const { actionType, splitNum, splitDen, cashAmount } = row;
    const issueCount = issues.length;
    if (actionType === 'stock_split' || actionType === 'reverse_split') {
      if (splitNum === undefined) {
        issues.push(rowIssue(row, 'MISSING_ACTION_FIELD', `${actionType} requires split_num.`, 'split_num'));
      }
      if (splitDen === undefined) {
        issues.push(rowIssue(row, 'MISSING_ACTION_FIELD', `${actionType} requires split_den.`, 'split_den'));
      }
      if (splitNum !== undefined && splitDen !== undefined) {
        const validDirection = actionType === 'stock_split' ? splitNum > splitDen : splitNum < splitDen;
        if (splitNum <= 0n || splitDen <= 0n || !validDirection) {
          issues.push(rowIssue(row, 'INVALID_SPLIT_RATIO', `The ratio ${splitNum}:${splitDen} is invalid for ${actionType}.`));
        }
      }
      if (cashAmount !== undefined) {
        issues.push(rowIssue(
          row, 'UNEXPECTED_FIELD', `Unexpected cash_amount ${cashAmount} on a ${actionType} row.`,
          'cash_amount', 'WARNING',
        ));
      }
    } else {
      if (cashAmount === undefined) {
        issues.push(rowIssue(row, 'MISSING_ACTION_FIELD', `${actionType} requires cash_amount.`, 'cash_amount'));
      } else if (cashAmount.lte(0)) {
        issues.push(rowIssue(row, 'INVALID_CASH_AMOUNT', `cash_amount must be positive. Received ${cashAmount}.`, 'cash_amount'));
      }
      // Symmetric with cash_amount on a split row: warn, but keep the row.
      if (splitNum !== undefined) {
        issues.push(rowIssue(
          row, 'UNEXPECTED_FIELD', `Unexpected split_num ${splitNum} on a ${actionType} row.`,
          'split_num', 'WARNING',
        ));
      }
      if (splitDen !== undefined) {
        issues.push(rowIssue(
          row, 'UNEXPECTED_FIELD', `Unexpected split_den ${splitDen} on a ${actionType} row.`,
          'split_den', 'WARNING',
        ));
      }
    }

    if (!issues.slice(issueCount).some((issue) => issue.severity === 'ERROR')) validRows.push(row);
  }

  return { rows: validRows, issues };
}

export function validateIntradayRows(rows: IntradayBar[]): ValidationResult<IntradayBar> {
  if (rows.length > LIMITS.maxIntradayRows) {
    return limitExceeded('TOO_MANY_ROWS', `Received ${rows.length} intraday rows. The limit is ${LIMITS.maxIntradayRows}.`);
  }

  const issues: ValidationIssue[] = [];
  const validRows: IntradayBar[] = [];
  for (const row of rows) {
    const issueCount = issues.length;
    validateOhlc(row, issues);
    if (row.volume < 0n) {
      issues.push(rowIssue(row, 'INVALID_VOLUME', `volume must be non-negative. Received ${row.volume}.`, 'volume'));
    }
    if (issues.length === issueCount) validRows.push(row);
  }

  return { rows: validRows, issues };
}
