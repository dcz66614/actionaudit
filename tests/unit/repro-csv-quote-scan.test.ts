// T013 regression set: migrated from evidence/review repro tests
// (independent review findings; assertions unchanged unless noted).
// A mid-field quote must not desynchronize the record scan from the
// parser (PARSE_STRUCTURE_MISMATCH would reject the whole file).
import { describe, expect, it } from 'vitest';
import { parsePricesCsv } from '../../src/io/csv';

const PRICES = [
  'symbol,date,open,high,low,close,volume',
  'AB"CD,2026-03-02,100,100,100,100,1000',
  'AB"CD,2026-03-03,101,101,101,101,1000',
  'AB"CD,2026-03-04,102,102,102,102,1000',
].join('\n');

describe('physical line scan vs parser agreement', () => {
  it('parses rows whose unquoted symbol contains a quote character', () => {
    const result = parsePricesCsv(PRICES, 'prices.csv');
    expect(result.issues.map((i) => i.code)).not.toContain('PARSE_STRUCTURE_MISMATCH');
    expect(result.rows).toHaveLength(3);
  });
});
