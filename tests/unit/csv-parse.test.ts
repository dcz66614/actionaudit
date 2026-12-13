import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  parseActionsBytes,
  parseActionsCsv,
  parseIntradayCsv,
  parsePricesBytes,
  parsePricesCsv,
} from '../../src/io/csv';

const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume,currency';
const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,currency,split_num,split_den,source_ref';
const INTRADAY_HEADER = 'symbol,session_date,timestamp,session,open,high,low,close,volume';

function codes(result: { issues: { code: string }[] }): string[] {
  return result.issues.map((i) => i.code);
}

describe('prices parsing', () => {
  it('parses a flat UTF-8 CSV with physical line numbers', () => {
    const text = `${PRICE_HEADER}\nSYNTH,2026-03-09,99.5,101,98.5,100,98,1000000,USD\nSYNTH,2026-03-10,49.5,50.5,49,50,50,2000000,USD\n`;
    const result = parsePricesCsv(text, 'prices.csv');
    expect(result.issues.filter((i) => i.severity === 'ERROR')).toEqual([]);
    expect(result.rows).toHaveLength(2);
    expect(result.rows[0]?.sourceFile).toBe('prices.csv');
    expect(result.rows[0]?.sourceRow).toBe(2);
    expect(result.rows[1]?.sourceRow).toBe(3);
    expect(result.rows[0]?.close.toString()).toBe('100');
    expect(result.rows[0]?.volume).toBe(1000000n);
    expect(result.dataRowCount).toBe(2);
  });

  it('handles CRLF, quoted commas and embedded newlines with correct line tracking', () => {
    const text =
      `${ACTION_HEADER}\r\n` +
      `SYNTH,2026-03-10,stock_split,,,2,1,"note, with comma"\r\n` +
      `SYNTH,2026-04-15,cash_dividend,2.00,USD,,,"line one\nline two"\r\n` +
      `SYNTH,2026-05-01,cash_dividend,1.00,USD,,,plain\r\n`;
    const result = parseActionsCsv(text, 'actions.csv');
    expect(result.issues.filter((i) => i.severity === 'ERROR')).toEqual([]);
    expect(result.rows).toHaveLength(3);
    expect(result.rows[0]?.sourceRow).toBe(2);
    expect(result.rows[0]?.sourceRef).toBe('note, with comma');
    expect(result.rows[1]?.sourceRow).toBe(3);
    expect(result.rows[2]?.sourceRow).toBe(5);
  });

  it('supports explicit column mapping and header aliases', () => {
    const text = `Ticker,Date,Open,High,Low,Close,Adj Close,Volume,Currency\nSYNTH,2026-03-09,99.5,101,98.5,100,98,1000000,USD\n`;
    const result = parsePricesCsv(text, 'prices.csv');
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]?.adjClose?.toString()).toBe('98');

    const mapped = parsePricesCsv(
      `sym,d,o,h,l,c,v\nSYNTH,2026-03-09,99.5,101,98.5,100,1000000\n`,
      'prices.csv',
      { mapping: { symbol: 'sym', date: 'd', open: 'o', high: 'h', low: 'l', close: 'c', volume: 'v' } },
    );
    expect(mapped.rows).toHaveLength(1);
    expect(mapped.rows[0]?.close.toString()).toBe('100');
  });

  it('uses defaultSymbol when the symbol column is absent, and errors without one', () => {
    const text = `date,open,high,low,close,volume\n2026-03-09,99.5,101,98.5,100,1000000\n`;
    expect(parsePricesCsv(text, 'p.csv', { defaultSymbol: 'SYNTH' }).rows[0]?.symbol).toBe('SYNTH');
    const noSymbol = parsePricesCsv(text, 'p.csv');
    expect(noSymbol.rows).toEqual([]);
    expect(codes(noSymbol)).toContain('MISSING_SYMBOL');
  });

  it('rejects a missing required column', () => {
    const result = parsePricesCsv(`symbol,date,open,high,low,volume\nSYNTH,2026-03-09,1,2,1,10\n`, 'p.csv');
    expect(result.rows).toEqual([]);
    expect(codes(result)).toContain('MISSING_REQUIRED_COLUMN');
  });

  it('rejects multi-layer headers', () => {
    const text = `${PRICE_HEADER}\nsymbol,date,open,high,low,close,adj_close,volume,currency\nSYNTH,2026-03-09,99.5,101,98.5,100,98,1000000,USD\n`;
    const result = parsePricesCsv(text, 'p.csv');
    expect(result.rows).toEqual([]);
    expect(codes(result)).toContain('MULTI_LAYER_HEADER');
  });

  it('rejects ambiguous wide multi-ticker structure', () => {
    const text = `date,AAPL_close,MSFT_close,AAPL_volume,MSFT_volume\n2026-03-09,100,200,10,20\n`;
    const result = parsePricesCsv(text, 'p.csv');
    expect(result.rows).toEqual([]);
    expect(codes(result)).toContain('AMBIGUOUS_STRUCTURE');
  });

  it('warns on unknown columns without interpreting them', () => {
    const text = `${PRICE_HEADER},vendor_score\nSYNTH,2026-03-09,99.5,101,98.5,100,98,1000000,USD,42\n`;
    const result = parsePricesCsv(text, 'p.csv');
    expect(result.rows).toHaveLength(1);
    expect(result.issues.some((i) => i.code === 'UNKNOWN_COLUMN' && i.severity === 'WARNING')).toBe(true);
  });

  it('rejects silent-coercion candidates: grouped numbers, decimal volume, bad dates', () => {
    const grouped = parsePricesCsv(`${PRICE_HEADER}\nSYNTH,2026-03-09,99.5,101,98.5,"1,000",98,1000000,USD\n`, 'p.csv');
    expect(grouped.rows).toEqual([]);
    expect(codes(grouped)).toContain('INVALID_NUMBER');

    const decVol = parsePricesCsv(`${PRICE_HEADER}\nSYNTH,2026-03-09,99.5,101,98.5,100,98,100.5,USD\n`, 'p.csv');
    expect(decVol.rows).toEqual([]);
    // Fix-2 N-06: unparseable integers are parse failures
    // (INVALID_NUMBER), not deterministic domain violations.
    expect(codes(decVol)).toContain('INVALID_NUMBER');

    // Fix-3 M-10 (reversing the fix-2 N-06 expectation for this case):
    // a signed integer parses to bigint; the negative volume is a
    // domain violation for validation (INVALID_VOLUME -> CONFIRMED),
    // not a parse failure.
    const negVol = parsePricesCsv(`${PRICE_HEADER}\nSYNTH,2026-03-09,99.5,101,98.5,100,98,-5,USD\n`, 'p.csv');
    expect(negVol.rows).toHaveLength(1);
    expect(negVol.rows[0]?.volume).toBe(-5n);
    expect(codes(negVol)).not.toContain('INVALID_NUMBER');

    const badDate = parsePricesCsv(`${PRICE_HEADER}\nSYNTH,2026-02-30,99.5,101,98.5,100,98,1000000,USD\n`, 'p.csv');
    expect(badDate.rows).toEqual([]);
    expect(codes(badDate)).toContain('INVALID_DATE');
  });

  it('rejects ragged rows and empty files', () => {
    const ragged = parsePricesCsv(`${PRICE_HEADER}\nSYNTH,2026-03-09,99.5,101\n`, 'p.csv');
    expect(ragged.rows).toEqual([]);
    expect(codes(ragged)).toContain('RAGGED_ROW');
    expect(codes(parsePricesCsv('', 'p.csv'))).toContain('EMPTY_FILE');
  });

  it('rejects non-UTF-8 bytes and oversized files', () => {
    const bad = parsePricesBytes(new Uint8Array([0xff, 0xfe, 0x41, 0x42]), 'p.csv');
    expect(bad.rows).toEqual([]);
    expect(codes(bad)).toContain('INVALID_UTF8');

    const big = new Uint8Array(25 * 1024 * 1024 + 1).fill(0x61);
    const tooBig = parsePricesBytes(big, 'p.csv');
    expect(tooBig.rows).toEqual([]);
    expect(codes(tooBig)).toContain('FILE_TOO_LARGE');
  });

  it('rejects more than 100,000 price rows', () => {
    const lines = [PRICE_HEADER];
    for (let i = 0; i < 100_001; i += 1) {
      lines.push(`SYNTH,2026-03-09,99.5,101,98.5,100,98,1000000,USD`);
    }
    const result = parsePricesCsv(lines.join('\n'), 'p.csv');
    expect(result.rows).toEqual([]);
    expect(codes(result)).toContain('TOO_MANY_ROWS');
  });
});

describe('actions parsing', () => {
  it('parses splits and cash distributions', () => {
    const text = `${ACTION_HEADER}\nSYNTH,2026-03-10,stock_split,,,2,1,ref-a\nSYNTH,2026-04-15,cash_dividend,2.00,USD,,,ref-b\n`;
    const result = parseActionsCsv(text, 'a.csv');
    expect(result.rows).toHaveLength(2);
    expect(result.rows[0]?.splitNum).toBe(2n);
    expect(result.rows[0]?.splitDen).toBe(1n);
    expect(result.rows[1]?.cashAmount?.toString()).toBe('2');
  });

  it('uses defaultSymbol when the symbol column is absent, and errors without one', () => {
    const text = `ex_date,action_type,cash_amount,currency,split_num,split_den,source_ref\n2026-03-10,stock_split,,,2,1,ref-a\n`;
    const withDefault = parseActionsCsv(text, 'a.csv', { defaultSymbol: 'SYNTH' });
    expect(withDefault.rows).toHaveLength(1);
    expect(withDefault.rows[0]?.symbol).toBe('SYNTH');
    const noSymbol = parseActionsCsv(text, 'a.csv');
    expect(noSymbol.rows).toEqual([]);
    expect(codes(noSymbol)).toContain('MISSING_SYMBOL');
    const bytes = parseActionsBytes(new TextEncoder().encode(text), 'a.csv', { defaultSymbol: 'SYNTH' });
    expect(bytes.rows).toHaveLength(1);
    expect(bytes.rows[0]?.symbol).toBe('SYNTH');
  });

  it('rejects an empty symbol cell even when a default symbol is supplied', () => {
    const text = `${ACTION_HEADER}\n,2026-03-10,stock_split,,,2,1,ref-a\n`;
    const result = parseActionsCsv(text, 'a.csv', { defaultSymbol: 'SYNTH' });
    expect(result.rows).toEqual([]);
    expect(codes(result)).toContain('MISSING_SYMBOL');
  });

  it('rejects unknown action types instead of guessing', () => {
    const result = parseActionsCsv(`${ACTION_HEADER}\nSYNTH,2026-03-10,spin_off,5,USD,,,x\n`, 'a.csv');
    expect(result.rows).toEqual([]);
    expect(codes(result)).toContain('UNKNOWN_ACTION_TYPE');
  });
});

describe('intraday parsing', () => {
  it('parses labelled bars with offsets', () => {
    const text = `${INTRADAY_HEADER}\nSYNTH,2026-03-10,2026-03-10T09:30:00-04:00,regular,100,102,99,101,100000\n`;
    const result = parseIntradayCsv(text, 'i.csv');
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]?.session).toBe('regular');
    expect(result.rows[0]?.sessionDate).toBe('2026-03-10');
  });

  it('rejects timestamps without a UTC offset', () => {
    const text = `${INTRADAY_HEADER}\nSYNTH,2026-03-10,2026-03-10T09:30:00,regular,100,102,99,101,100000\n`;
    const result = parseIntradayCsv(text, 'i.csv');
    expect(result.rows).toEqual([]);
    expect(codes(result)).toContain('TIMESTAMP_MISSING_OFFSET');
  });

  it('rejects missing or invalid session labels without guessing', () => {
    const missing = parseIntradayCsv(
      `${INTRADAY_HEADER}\nSYNTH,2026-03-10,2026-03-10T09:30:00-04:00,,100,102,99,101,100000\n`,
      'i.csv',
    );
    expect(missing.rows).toEqual([]);
    expect(codes(missing)).toContain('SESSION_LABEL_MISSING');

    const invalid = parseIntradayCsv(
      `${INTRADAY_HEADER}\nSYNTH,2026-03-10,2026-03-10T09:30:00-04:00,extended,100,102,99,101,100000\n`,
      'i.csv',
    );
    expect(invalid.rows).toEqual([]);
    expect(codes(invalid)).toContain('INVALID_SESSION_LABEL');
  });

  it('rejects an intraday file without session_date/timestamp/session columns', () => {
    const result = parseIntradayCsv(`symbol,open,high,low,close,volume\nSYNTH,100,102,99,101,100000\n`, 'i.csv');
    expect(result.rows).toEqual([]);
    expect(codes(result)).toContain('MISSING_REQUIRED_COLUMN');
  });
});

describe('fixture integration', () => {
  it('parses the AA-01 and AA-07 fixtures with full traceability', () => {
    const dir = join(process.cwd(), 'tests', 'fixtures', 'AA-01');
    const prices = parsePricesCsv(readFileSync(join(dir, 'prices.csv'), 'utf8'), 'prices.csv');
    expect(prices.rows).toHaveLength(6);
    expect(prices.rows.map((r) => r.sourceRow)).toEqual([2, 3, 4, 5, 6, 7]);
    const actions = parseActionsCsv(readFileSync(join(dir, 'actions.csv'), 'utf8'), 'actions.csv');
    expect(actions.rows).toHaveLength(1);
    expect(actions.rows[0]?.actionType).toBe('stock_split');

    const dir7 = join(process.cwd(), 'tests', 'fixtures', 'AA-07');
    const intraday = parseIntradayCsv(readFileSync(join(dir7, 'intraday.csv'), 'utf8'), 'intraday.csv');
    expect(intraday.rows.map((r) => r.session)).toEqual(['pre', 'regular', 'regular', 'post']);
  });
});
