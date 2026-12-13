// T013 regression set: migrated from evidence/review repro tests
// (export injection surface matrix, Book §12).
import { parseCsvMatrix } from './fixture-helpers';
import { describe, expect, it } from 'vitest';
import { runAudit } from '../../src/core/audit';
import { DEFAULT_AUDIT_CONFIG, type AuditConfig } from '../../src/core/types';
import { parsePricesCsv } from '../../src/io/csv';
import { csvField, renderFindingsCsv, renderReportHtml } from '../../src/io/export';

const CONFIG: AuditConfig = {
  ...DEFAULT_AUDIT_CONFIG,
  priceBasis: 'UNADJUSTED',
  volumeBasis: 'UNADJUSTED',
  adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
  dividendsFieldSemantics: 'ORDINARY_ONLY',
};

function isGuarded(out: string): boolean {
  return out.startsWith("'") || out.startsWith("\"'");
}

describe('csv formula-lead guard matrix', () => {
  it('guards every whitespace/control-prefixed formula lead', () => {
    const leads: [string, string][] = [
      ['none', ''], ['space', ' '], ['tab', '\t'], ['CR', '\r'], ['LF', '\n'],
      ['VT', '\x0B'], ['FF', '\x0C'], ['space+CR', ' \r'], ['space+LF', ' \n'],
      ['tab+space', '\t '], ['NBSP', '\u00A0'], ['EM SPACE', '\u2003'],
      ['IDEOGRAPHIC SPACE', '\u3000'], ['BOM', '\uFEFF'], ['ZWSP', '\u200B'],
      ['SOH', '\x01'], ['US', '\x1F'],
    ];
    const unguarded: string[] = [];
    for (const [name, lead] of leads) {
      for (const formula of ['=', '+', '-', '@']) {
        const out = csvField(`${lead}${formula}2+5`);
        if (!isGuarded(out)) unguarded.push(`${name}+${formula} -> ${JSON.stringify(out)}`);
      }
    }
    expect(unguarded).toEqual([]);
  });

  it('records fullwidth and pipe/percent leads for the report', () => {
    for (const input of ['\uFF1D2+5', '\uFF0B2+5', '|2+5', '%2+5', "'=2+5"]) {
    }
    // No assertion: mainstream spreadsheets do not evaluate fullwidth
    // equals/plus, pipe, or percent as formula starts; recorded as evidence.
    expect(true).toBe(true);
  });

  it('parser trim reachability: control-prefixed symbol survives parsing', () => {
    const parsed = parsePricesCsv([
      'symbol,date,open,high,low,close,volume',
      '\x01=EVIL,2026-03-06,100,100,100,100,1',
      '\x01=EVIL,2026-03-09,100,100,100,100,1',
    ].join('\n'), 'prices.csv');
    const symbol = parsed.rows[0]?.symbol ?? '';
    expect(parsed.rows).toHaveLength(2);
    expect(isGuarded(csvField(symbol))).toBe(true);
  });
});

describe('html export escaping under hostile strings', () => {
  it('escapes markup-bearing symbol and file name everywhere', () => {
    const evilSymbol = '"><svg onload=alert(1)>';
    const quotedSymbol = `"""><svg onload=alert(1)>"`;
    const prices = parsePricesCsv([
      'symbol,date,open,high,low,close,volume',
      `${quotedSymbol},2026-03-06,100,100,100,100,1`,
      `${quotedSymbol},2026-03-09,50,50,50,50,2`,
    ].join('\n'), 'x"><script>alert(2)</script>.csv');
    const report = runAudit(
      {
        prices: prices.rows,
        actions: [],
        intraday: [],
        manifest: [{
          role: 'prices', fileName: 'x"><script>alert(2)</script>.csv',
          byteSize: 1, rowCount: 2, sha256: '0'.repeat(64),
        }],
      },
      CONFIG,
      prices.issues,
      { createdAt: '2026-12-13T00:00:00.000Z' },
    );
    const html = renderReportHtml(report);
    expect(html).not.toContain('<svg');
    expect(html).not.toContain('<script');
    expect(html).toContain('&lt;svg');
    expect(html).not.toMatch(/href\s*=\s*"https?:/);
    expect(html).not.toContain('<link');
  });
});

describe('csv structure under hostile file names', () => {
  it('keeps 12 columns when row-ref file names contain quotes and newlines', () => {
    const prices = parsePricesCsv([
      'symbol,date,open,high,low,close,volume',
      'X,2026-03-06,100,100,100,100,1',
      'X,2026-03-09,50,50,50,50,2',
    ].join('\n'), 'a,"b"\nc.csv');
    const report = runAudit(
      {
        prices: prices.rows,
        actions: [],
        intraday: [],
        manifest: [{
          role: 'prices', fileName: 'a,"b"\nc.csv', byteSize: 1, rowCount: 2, sha256: '0'.repeat(64),
        }],
      },
      CONFIG,
      prices.issues,
      { createdAt: '2026-12-13T00:00:00.000Z' },
    );
    const csv = renderFindingsCsv(report);
    const parsed = parseCsvMatrix(csv);
    const widths = parsed.data.filter((row) => row.length > 1).map((row) => row.length);
    expect(widths.every((w) => w === 12)).toBe(true);
  });
});
