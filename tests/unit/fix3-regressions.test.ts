// T013 fix-3 additional regressions: ruling branches the round-3
// repro set does not cover (date as the second malformed field,
// swallowed same-symbol records, signed split parts, blank-line
// counting, prices-file unavailability, symbol-bounded propagation
// with an unreliable date, parse-channel dropped daily bars, and the
// per-field reliability flags themselves).
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_AUDIT_CONFIG, validateAuditReportShape,
  type AuditConfig, type AuditReport,
} from '../../src/core/types';
import { parseActionsCsv, parseIntradayCsv, parsePricesCsv } from '../../src/io/csv';
import { handleAuditRequest } from '../../src/worker/audit.worker';
import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';

const DECLARED: AuditConfig = {
  ...DEFAULT_AUDIT_CONFIG,
  priceBasis: 'UNADJUSTED',
  volumeBasis: 'UNADJUSTED',
  adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
  dividendsFieldSemantics: 'ORDINARY_ONLY',
};

const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
const INTRA_HEADER = 'symbol,session_date,timestamp,session,open,high,low,close,volume';

function bytes(text: string): ArrayBuffer {
  const encoded = new TextEncoder().encode(text);
  return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
}

async function runWorker(
  requestId: string,
  files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
): Promise<AuditReport> {
  const responses: WorkerResponse[] = [];
  const request: WorkerRequest = {
    type: 'AUDIT',
    requestId,
    config: DECLARED,
    files: files.map((f) => ({ role: f.role, fileName: f.fileName, bytes: bytes(f.text) })),
  };
  await handleAuditRequest(request, (r) => responses.push(r));
  const result = responses.find((r) => r.type === 'RESULT');
  if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
  return result.report;
}

const byCategory = (report: AuditReport, category: string, symbol?: string) =>
  report.findings.filter((f) => f.category === category && (symbol === undefined || f.symbol === symbol));

describe('fix3-1 per-field reliability flags', () => {
  it('a ragged record marks every attribution field unreliable', () => {
    const result = parsePricesCsv(
      [PRICE_HEADER, 'Y,X,2026-03-12,50,50,50,50,50,2'].join('\n'), 'prices:prices.csv',
    );
    expect(result.droppedRows).toHaveLength(1);
    const dropped = result.droppedRows[0]!;
    expect(dropped.code).toBe('RAGGED_ROW');
    expect(dropped.reliableSymbol).toBe(false);
    expect(dropped.reliableDate).toBe(false);
    expect(dropped.symbol).toBeUndefined();
    expect(dropped.date).toBeUndefined();
  });

  it('two malformed fields are both unreliable while a clean field stays reliable', () => {
    const result = parseActionsCsv(
      [ACTION_HEADER, '"X"z,2026-03-10,"cash_"dividend,2,,'].join('\n'), 'actions:actions.csv',
    );
    expect(result.droppedRows).toHaveLength(1);
    const dropped = result.droppedRows[0]!;
    expect(dropped.reliableSymbol).toBe(false);
    expect(dropped.reliableActionType).toBe(false);
    expect(dropped.reliableDate).toBe(true);
    expect(dropped.exDate).toBe('2026-03-10');
    expect(dropped.actionType).toBeUndefined();
  });

  it('an unterminated quote yields one dropped record per swallowed line', () => {
    const result = parseIntradayCsv(
      [INTRA_HEADER,
        'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
        'Y,2026-03-10,"bad',
        'X,2026-03-10,2026-03-10T11:00:00Z,regular,70,70,70,70,2',
        'X,2026-03-10,2026-03-10T12:00:00Z,regular,70,70,70,70,2'].join('\n'),
      'intraday:intraday.csv',
    );
    expect(result.rows).toHaveLength(1);
    expect(result.droppedRows.map((entry) => entry.row)).toEqual([3, 4, 5]);
    expect(result.droppedRows.every((entry) => entry.code === 'PARSE_UNTERMINATED_QUOTE')).toBe(true);
    const swallowed = result.droppedRows[1]!;
    expect(swallowed.reliableSymbol).toBe(false);
    expect(swallowed.reliableDate).toBe(false);
    // Fix-4 K-01 rewrite (was: pre-quote fields keep reliability): the
    // first record has 3 fields against a 9-column header, so its
    // alignment is unprovable — an extra leading cell could have
    // shifted symbol/date into plausible-but-wrong columns. Every
    // attribution field of the first record is therefore unreliable
    // too; only an unterminated quote occupying the last column
    // (field count == header) keeps prefix reliability (see
    // fix4-regressions).
    expect(result.droppedRows[0]?.reliableSymbol).toBe(false);
    expect(result.droppedRows[0]?.reliableDate).toBe(false);
    expect(result.droppedRows[0]?.symbol).toBeUndefined();
    expect(result.droppedRows[0]?.sessionDate).toBeUndefined();
  });
});

describe('fix3-1 date as the second malformed field', () => {
  it('a malformed session_date downgrades only its own symbol', async () => {
    const prices = [PRICE_HEADER,
      'X,2026-03-10,100,110,90,105,105,10',
      'Y,2026-03-10,100,110,90,105,105,10'].join('\n');
    const bars = (symbol: string) => [
      `${symbol},2026-03-10,2026-03-10T09:30:00Z,regular,100,110,95,102,4`,
      `${symbol},2026-03-10,2026-03-10T10:00:00Z,regular,102,108,90,105,6`,
    ];
    const report = await runWorker('fix3-date-second', [
      { role: 'prices', fileName: 'prices.csv', text: prices },
      {
        role: 'intraday', fileName: 'intraday.csv',
        text: [`note,${INTRA_HEADER}`,
          ...bars('X').map((row) => `a,${row}`),
          ...bars('Y').map((row) => `a,${row}`),
          '"a"b,X,"2026-03-10"z,2026-03-10T11:00:00Z,regular,105,106,104,105,1'].join('\n'),
      },
    ]);
    // Symbol X is reliable, the date is not: X downgrades, Y does not.
    expect(byCategory(report, 'SESSION', 'X').every((f) => f.status !== 'CONSISTENT')).toBe(true);
    expect(byCategory(report, 'SESSION', 'Y')[0]?.status).toBe('CONSISTENT');
  });

  it('a dropped cash row with reliable symbol but unreliable date stays within its symbol', async () => {
    const report = await runWorker('fix3-symbol-bounded', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,98,1',
          'X,2026-03-10,100,100,100,100,100,1',
          'Y,2026-03-09,100,100,100,100,98,1',
          'Y,2026-03-10,100,100,100,100,100,1'].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,',
          'Y,2026-03-10,cash_dividend,2,,',
          'X,xxx,cash_dividend,5,,'].join('\n'),
      },
    ]);
    expect(byCategory(report, 'DISTRIBUTION', 'X').every((f) => f.status !== 'CONSISTENT')).toBe(true);
    expect(byCategory(report, 'DISTRIBUTION', 'Y')[0]?.status).toBe('CONSISTENT');
  });
});

describe('fix3-2 dropped daily bars and file unavailability', () => {
  it('a parse-dropped competing daily bar also makes the session INDETERMINATE', async () => {
    const report = await runWorker('fix3-daily-parse-drop', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-10,50,50,50,50,50,2',
          'X,2026-03-10,abc,70,70,70,70,2'].join('\n'),
      },
      {
        role: 'intraday', fileName: 'intraday.csv',
        text: [INTRA_HEADER,
          'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2'].join('\n'),
      },
    ]);
    const session = byCategory(report, 'SESSION', 'X')[0];
    expect(session?.status).toBe('INDETERMINATE');
    const refs = [
      ...session!.supportingEvidence.flatMap((e) => e.rowRefs),
      ...session!.counterEvidence.flatMap((e) => e.rowRefs),
    ];
    expect(refs).toContainEqual({ file: 'prices:prices.csv', row: 3 });
    expect(session!.missingEvidence.join(' ')).toMatch(/ambiguous or missing/);
  });

  it('an unavailable prices file still produces a report with INDETERMINATE checks', async () => {
    const report = await runWorker('fix3-prices-unavailable', [
      {
        role: 'prices', fileName: 'prices.csv',
        // Missing the required close column: whole-file rejection.
        text: ['symbol,date,open,high,low,volume', 'X,2026-03-10,50,50,50,2'].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, 'X,2026-03-10,stock_split,,2,1'].join('\n'),
      },
    ]);
    expect(report.findings.some((f) => f.code === 'MISSING_REQUIRED_COLUMN')).toBe(true);
    const split = byCategory(report, 'SPLIT', 'X')[0];
    expect(split?.status).toBe('INDETERMINATE');
    expect(split!.missingEvidence.join(' ')).toMatch(/prices file is unavailable \(MISSING_REQUIRED_COLUMN\)/i);
    expect(report.findings.every((f) => f.status !== 'CONSISTENT')).toBe(true);
    expect(validateAuditReportShape(report)).toEqual([]);
  });
});

describe('fix3-3 rowCount standard and signed integers', () => {
  it('pure blank lines are not counted but dropped records are', () => {
    const result = parsePricesCsv(
      [PRICE_HEADER,
        'X,2026-03-10,50,50,50,50,50,2',
        '',
        'X,2026-03-11,abc,50,50,50,50,2',
        '   '].join('\n'),
      'prices:prices.csv',
    );
    expect(result.rows).toHaveLength(1);
    expect(result.droppedRows).toHaveLength(1);
    expect(result.dataRowCount).toBe(2);
  });

  it('an unterminated span counts once per physical line it covers', () => {
    const result = parseIntradayCsv(
      [INTRA_HEADER,
        'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
        'Y,2026-03-10,"bad',
        'X,2026-03-10,2026-03-10T11:00:00Z,regular,70,70,70,70,2'].join('\n'),
      'intraday:intraday.csv',
    );
    expect(result.dataRowCount).toBe(result.rows.length + result.droppedRows.length);
    expect(result.dataRowCount).toBe(3);
  });

  it('split_num=-2 is a parsed domain violation (INVALID_SPLIT_RATIO, CONFIRMED)', async () => {
    const report = await runWorker('fix3-neg-split', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,2'].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, 'X,2026-03-10,stock_split,,-2,1'].join('\n'),
      },
    ]);
    const validation = report.findings.find((f) => f.code === 'INVALID_SPLIT_RATIO');
    expect(validation?.status).toBe('CONFIRMED_INCONSISTENCY');
  });

  it('volume=+5 parses as a valid volume and volume=5.0 stays INVALID_NUMBER', async () => {
    const ok = await runWorker('fix3-plus-volume', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,+5'].join('\n'),
      },
    ]);
    expect(ok.findings.some((f) => f.category === 'VALIDATION')).toBe(false);

    const bad = parsePricesCsv(
      [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,5.0'].join('\n'), 'prices:prices.csv',
    );
    expect(bad.rows).toEqual([]);
    expect(bad.issues.map((issue) => issue.code)).toContain('INVALID_NUMBER');
  });
});
