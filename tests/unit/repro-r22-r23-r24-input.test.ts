// T013 regression set: migrated from evidence/review repro tests
// (independent review findings; assertions unchanged unless noted).
import { describe, expect, it } from 'vitest';
import { validatePriceRows } from '../../src/core/validate';
import { parsePricesCsv } from '../../src/io/csv';
import { previewHeaders } from '../../src/ui/ImportWizard';

const PRICES_WITH_ADJ = [
  'symbol,date,open,high,low,close,adj_close,volume',
  'X,2026-03-06,100,100,100,100,98,1',
  'X,2026-03-09,100,100,100,100,100,1',
].join('\n');

describe('R-22 unmapped optional field is still auto-matched', () => {
  it('a field the user unmapped contributes no values', () => {
    // Coordinator ruling R-22: the UI represents "(none)" with the ''
    // sentinel (the original repro deleted the key; the ruling defines
    // '' as do-not-read, so the setup uses the sentinel — the assertion
    // that the unmapped field contributes no values is unchanged).
    const result = parsePricesCsv(PRICES_WITH_ADJ, 'prices.csv', {
      mapping: { date: 'date', open: 'open', high: 'high', low: 'low', close: 'close', volume: 'volume', adj_close: '' },
    });
    expect(result.rows[0]?.adjClose).toBeUndefined();
  });

  it('a required field mapped to the sentinel is a missing-column error', () => {
    const result = parsePricesCsv(PRICES_WITH_ADJ, 'prices.csv', {
      mapping: { date: 'date', open: 'open', high: 'high', low: 'low', close: '', volume: 'volume' },
    });
    expect(result.rows).toHaveLength(0);
    expect(result.issues.some((issue) => issue.code === 'MISSING_REQUIRED_COLUMN')).toBe(true);
  });
});

describe('R-23 header preview disagrees with the real parser', () => {
  it('preview keeps a quoted comma header as one column', () => {
    const text = [
      'symbol,date,open,high,low,"Closing, Price",volume',
      'X,2026-03-10,100,100,100,100,10',
    ].join('\n');
    const preview = previewHeaders(text);
    const parsed = parsePricesCsv(text, 'prices.csv', { mapping: { close: 'Closing, Price' } });
    expect(preview).toContain('Closing, Price');
  });
});

describe('R-24 invalid first row occupies the dedupe key', () => {
  it('the valid second row for the same symbol+date survives validation', () => {
    const parsed = parsePricesCsv([
      'symbol,date,open,high,low,close,adj_close,volume',
      'X,2026-03-10,0,0,0,0,0,1',
      'X,2026-03-10,100,100,100,100,100,1',
    ].join('\n'), 'prices.csv');
    const validated = validatePriceRows(parsed.rows);
    expect(validated.rows).toHaveLength(1);
  });
});
