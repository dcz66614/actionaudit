// T013 regression set: migrated from evidence/review repro tests
// (independent review findings; assertions unchanged unless noted).
//
// C-03 deviation from the original repro, per coordinator ruling: the
// original repro expected the 1e999999 row to be kept with bounded
// serialization. The ruling requires the parse layer to reject
// |exponent| > 30 (INVALID_NUMBER) and decimalToString to use
// scientific notation beyond adjusted exponent ±30. This migrated test
// asserts the ruling's stricter outcome: rejection at parse time, plus
// bounded serialization for any extreme Decimal that reaches evidence.
import Decimal from 'decimal.js';
import { describe, expect, it } from 'vitest';
import { decimalToString } from '../../src/core/decimal';
import { parsePricesCsv } from '../../src/io/csv';

const PRICES = [
  'symbol,date,open,high,low,close,adj_close,volume',
  'SYN,2026-03-02,100,100,100,100,1e999999,1000',
  'SYN,2026-03-03,100,100,100,100,100,1000',
].join('\n');

describe('extreme decimal exponent handling', () => {
  it('rejects an extreme-exponent field at parse time and bounds serialization', () => {
    const result = parsePricesCsv(PRICES, 'prices.csv');
    expect(result.rows).toHaveLength(1);
    expect(result.issues.some((issue) => issue.code === 'INVALID_NUMBER')).toBe(true);
    expect(result.droppedRows.some((dropped) => dropped.code === 'INVALID_NUMBER')).toBe(true);

    const text = decimalToString(new Decimal('1e999999'));
    expect(text.length).toBeLessThan(1000);
    expect(text).toBe('1e+999999');
    expect(decimalToString(new Decimal('1e-999999'))).toBe('1e-999999');
  });

  it('accepts exponent 30 and rejects exponent 31 and over-long fields', () => {
    const at30 = parsePricesCsv([
      'symbol,date,open,high,low,close,adj_close,volume',
      'SYN,2026-03-02,100,100,100,100,1e30,1000',
    ].join('\n'), 'prices.csv');
    expect(at30.rows).toHaveLength(1);

    const at31 = parsePricesCsv([
      'symbol,date,open,high,low,close,adj_close,volume',
      'SYN,2026-03-02,100,100,100,100,1e31,1000',
    ].join('\n'), 'prices.csv');
    expect(at31.rows).toHaveLength(0);
    expect(at31.issues.some((issue) => issue.code === 'INVALID_NUMBER')).toBe(true);

    const longField = parsePricesCsv([
      'symbol,date,open,high,low,close,adj_close,volume',
      `SYN,2026-03-02,100,100,100,100,${'1'.repeat(65)},1000`,
    ].join('\n'), 'prices.csv');
    expect(longField.rows).toHaveLength(0);
    expect(longField.issues.some((issue) => issue.code === 'INVALID_NUMBER')).toBe(true);
  });
});
