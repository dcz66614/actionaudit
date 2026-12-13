import { describe, expect, it } from 'vitest';
import Decimal from 'decimal.js';
import type { CorporateAction, IntradayBar, PriceRow } from '../../src/core/types';
import { validateActions, validateIntradayRows, validatePriceRows } from '../../src/core/validate';

function price(overrides: Partial<PriceRow> = {}): PriceRow {
  return {
    symbol: 'SYNTH',
    date: '2026-03-09',
    open: new Decimal('99.5'),
    high: new Decimal('101'),
    low: new Decimal('98.5'),
    close: new Decimal('100'),
    adjClose: new Decimal('98'),
    volume: 1000000n,
    currency: 'USD',
    sourceFile: 'prices.csv',
    sourceRow: 2,
    ...overrides,
  };
}

function action(overrides: Partial<CorporateAction> = {}): CorporateAction {
  return {
    symbol: 'SYNTH',
    exDate: '2026-03-10',
    actionType: 'stock_split',
    splitNum: 2n,
    splitDen: 1n,
    sourceFile: 'actions.csv',
    sourceRow: 2,
    ...overrides,
  };
}

function bar(overrides: Partial<IntradayBar> = {}): IntradayBar {
  return {
    symbol: 'SYNTH',
    sessionDate: '2026-03-10',
    timestamp: '2026-03-10T09:30:00-04:00',
    session: 'regular',
    open: new Decimal('100'),
    high: new Decimal('102'),
    low: new Decimal('99'),
    close: new Decimal('101'),
    volume: 100000n,
    sourceFile: 'intraday.csv',
    sourceRow: 2,
    ...overrides,
  };
}

function codes(result: { issues: { code: string }[] }): string[] {
  return result.issues.map((i) => i.code);
}

describe('validatePriceRows', () => {
  it('accepts clean rows', () => {
    const result = validatePriceRows([price(), price({ date: '2026-03-10', sourceRow: 3 })]);
    expect(result.rows).toHaveLength(2);
    expect(result.issues).toEqual([]);
  });

  it('rejects duplicate symbol+date, keeping the first occurrence', () => {
    const result = validatePriceRows([price(), price({ sourceRow: 3 })]);
    expect(result.rows).toHaveLength(1);
    expect(codes(result)).toContain('DUPLICATE_SYMBOL_DATE');
    expect(result.issues[0]?.row).toBe(3);
  });

  it('rejects non-positive prices', () => {
    const result = validatePriceRows([price({ close: new Decimal('0') })]);
    expect(result.rows).toEqual([]);
    expect(codes(result)).toContain('NON_POSITIVE_PRICE');
    const negative = validatePriceRows([price({ open: new Decimal('-1') })]);
    expect(codes(negative)).toContain('NON_POSITIVE_PRICE');
  });

  it('rejects illegal OHLC relations', () => {
    const highBelowClose = validatePriceRows([price({ high: new Decimal('99') })]);
    expect(highBelowClose.rows).toEqual([]);
    expect(codes(highBelowClose)).toContain('INVALID_OHLC');
    const lowAboveOpen = validatePriceRows([price({ low: new Decimal('100') })]);
    expect(codes(lowAboveOpen)).toContain('INVALID_OHLC');
  });

  it('rejects negative volume on directly constructed rows', () => {
    const result = validatePriceRows([price({ volume: -5n })]);
    expect(result.rows).toEqual([]);
    expect(codes(result)).toContain('INVALID_VOLUME');
    expect(result.issues[0]?.field).toBe('volume');
  });

  it('rejects currency conflicts within a symbol', () => {
    const result = validatePriceRows([
      price(),
      price({ date: '2026-03-10', currency: 'EUR', sourceRow: 3 }),
    ]);
    expect(result.rows).toHaveLength(1);
    expect(codes(result)).toContain('CURRENCY_CONFLICT');
  });

  it('rejects more than 20 symbols', () => {
    const rows = Array.from({ length: 21 }, (_, i) =>
      price({ symbol: `S${i}`, sourceRow: i + 2 }),
    );
    const result = validatePriceRows(rows);
    expect(result.rows).toEqual([]);
    expect(codes(result)).toContain('TOO_MANY_SYMBOLS');
  });
});

describe('validateActions', () => {
  it('accepts a valid 2:1 split and a valid reverse split', () => {
    expect(validateActions([action()]).rows).toHaveLength(1);
    const reverse = validateActions([
      action({ actionType: 'reverse_split', splitNum: 1n, splitDen: 2n }),
    ]);
    expect(reverse.rows).toHaveLength(1);
  });

  it('rejects invalid split ratios', () => {
    expect(codes(validateActions([action({ splitNum: 0n })]))).toContain('INVALID_SPLIT_RATIO');
    expect(codes(validateActions([action({ splitNum: 1n, splitDen: 2n })]))).toContain('INVALID_SPLIT_RATIO');
    expect(
      codes(validateActions([action({ actionType: 'reverse_split', splitNum: 2n, splitDen: 1n })])),
    ).toContain('INVALID_SPLIT_RATIO');
    expect(codes(validateActions([action({ splitNum: 2n, splitDen: 2n })]))).toContain('INVALID_SPLIT_RATIO');
    const missing = validateActions([action({ splitNum: undefined, splitDen: undefined })]);
    expect(codes(missing)).toContain('MISSING_ACTION_FIELD');
  });

  it('requires positive cash amounts for cash distributions', () => {
    const ok = validateActions([
      action({ actionType: 'cash_dividend', cashAmount: new Decimal('2'), splitNum: undefined, splitDen: undefined }),
    ]);
    expect(ok.rows).toHaveLength(1);
    const missing = validateActions([
      action({ actionType: 'capital_gain_distribution', splitNum: undefined, splitDen: undefined }),
    ]);
    expect(codes(missing)).toContain('MISSING_ACTION_FIELD');
    const negative = validateActions([
      action({ actionType: 'unknown_cash_distribution', cashAmount: new Decimal('-1'), splitNum: undefined, splitDen: undefined }),
    ]);
    expect(codes(negative)).toContain('INVALID_CASH_AMOUNT');
    const zero = validateActions([
      action({ actionType: 'return_of_capital', cashAmount: new Decimal('0'), splitNum: undefined, splitDen: undefined }),
    ]);
    expect(codes(zero)).toContain('INVALID_CASH_AMOUNT');
  });
});

describe('validateActions stray fields', () => {
  it('warns on stray split fields on cash rows and keeps the row', () => {
    const result = validateActions([
      action({ actionType: 'cash_dividend', cashAmount: new Decimal('2'), splitNum: 2n, splitDen: 1n }),
    ]);
    expect(result.rows).toHaveLength(1);
    const warnings = result.issues.filter((i) => i.code === 'UNEXPECTED_FIELD');
    expect(warnings).toHaveLength(2);
    expect(warnings.every((i) => i.severity === 'WARNING')).toBe(true);
    expect(warnings.map((i) => i.field).sort()).toEqual(['split_den', 'split_num']);
    // Symmetric case: a split row carrying cash_amount warns and is kept.
    const split = validateActions([action({ cashAmount: new Decimal('2') })]);
    expect(split.rows).toHaveLength(1);
    expect(
      split.issues.some(
        (i) => i.code === 'UNEXPECTED_FIELD' && i.severity === 'WARNING' && i.field === 'cash_amount',
      ),
    ).toBe(true);
  });
});

describe('validateIntradayRows', () => {
  it('accepts clean bars and rejects illegal OHLC', () => {
    expect(validateIntradayRows([bar()]).rows).toHaveLength(1);
    const bad = validateIntradayRows([bar({ high: new Decimal('100') })]);
    expect(bad.rows).toEqual([]);
    expect(codes(bad)).toContain('INVALID_OHLC');
  });

  it('rejects negative volume on directly constructed bars', () => {
    const result = validateIntradayRows([bar({ volume: -1n })]);
    expect(result.rows).toEqual([]);
    expect(codes(result)).toContain('INVALID_VOLUME');
    expect(result.issues[0]?.field).toBe('volume');
  });

  it('rejects more than 250,000 intraday rows', () => {
    const rows = Array.from({ length: 250_001 }, (_, i) => bar({ sourceRow: i + 2 }));
    const result = validateIntradayRows(rows);
    expect(result.rows).toEqual([]);
    expect(codes(result)).toContain('TOO_MANY_ROWS');
  });
});
