// T013 fix-2 regression set (group fix2-3, N-11): migrated from
// evidence/review/repro-r2-astra.test.ts (N-11) and
// repro-r2-candidates.test.ts (CSV parser boundary controls).
// Assertions unchanged. Additional tests cover the
// PARSE_UNTERMINATED_QUOTE row-level error and dropped-row
// propagation of tokenizer errors.
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport,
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

describe('N-11 malformed trailing quote error attribution', () => {
  it('valid row after a malformed-quote row survives with a row-level error', () => {
    const parsed = parseActionsCsv([
      'symbol,ex_date,action_type,cash_amount',
      '"AAA"x,2026-03-01,cash_dividend,2',
      'BBB,2026-03-02,cash_dividend,3',
    ].join('\n'), 'actions.csv');
    expect(parsed.rows.map((r) => r.symbol)).toEqual(['BBB']);
    expect(parsed.issues.some((i) => i.code === 'INVALID_CSV' && i.row === 2)).toBe(true);
  });

  it('the malformed record enters droppedRows with its physical line and identity', () => {
    const parsed = parseActionsCsv([
      'symbol,ex_date,action_type,cash_amount',
      '"AAA"x,2026-03-01,cash_dividend,2',
      'BBB,2026-03-02,cash_dividend,3',
    ].join('\n'), 'actions.csv');
    expect(parsed.droppedRows).toHaveLength(1);
    expect(parsed.droppedRows[0]).toMatchObject({
      role: 'actions', row: 2, code: 'INVALID_CSV', exDate: '2026-03-01', actionType: 'cash_dividend',
    });
    // The malformed symbol field's recovered value ('AAAx') is a guess,
    // so attribution leaves the symbol unextractable (conservative).
    expect(parsed.droppedRows[0]?.symbol).toBeUndefined();
  });

  it('a malformed-quote cash row downgrades its distribution through droppedRows', async () => {
    const report = await runWorker('n11-propagation', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-10,100,100,100,100,98,1',
          'X,2026-03-11,100,100,100,100,100,1',
        ].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-11,cash_dividend,2,,',
          '"X"y,2026-03-11,cash_dividend,5,,',
        ].join('\n'),
      },
    ]);
    const dist = report.findings.find((f) => f.category === 'DISTRIBUTION');
    expect(dist?.status).toBe('INDETERMINATE');
  });
});

describe('N-11 unterminated quote', () => {
  it('reports PARSE_UNTERMINATED_QUOTE on the record start line and drops only that record', () => {
    const parsed = parseIntradayCsv([
      INTRA_HEADER,
      'X,2026-03-10,2026-03-10T10:00:00Z,regular,100,100,100,100,1',
      '"X,2026-03-10,2026-03-10T11:00:00Z,regular,100,100,100,100,1',
    ].join('\n'), 'intraday.csv');
    expect(parsed.rows).toHaveLength(1);
    expect(parsed.issues.some((i) => i.code === 'PARSE_UNTERMINATED_QUOTE' && i.row === 3)).toBe(true);
    expect(parsed.droppedRows.some((d) => d.code === 'PARSE_UNTERMINATED_QUOTE' && d.row === 3)).toBe(true);
  });

  it('an unterminated intraday record downgrades the session day through droppedRows', async () => {
    const report = await runWorker('n11-unterminated-session', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER, 'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
      },
      {
        role: 'intraday', fileName: 'intraday.csv',
        text: [INTRA_HEADER,
          'X,2026-03-10,2026-03-10T10:00:00Z,regular,100,100,100,100,1',
          '"X,2026-03-10,2026-03-10T11:00:00Z,regular,100,100,100,100,1',
        ].join('\n'),
      },
    ]);
    const session = report.findings.find((f) => f.category === 'SESSION');
    expect(session?.status).toBe('INDETERMINATE');
  });
});

describe('CSV parser boundary (no-finding evidence) physical lines with CR-only separators and quotes', () => {
  it('CR-only file with a quoted field parses with correct physical rows', () => {
    const text = 'symbol,date,open,high,low,close,volume\r"X,1",2026-03-10,100,100,100,100,1\rX,2026-03-11,100,100,100,100,1';
    const parsed = parsePricesCsv(text, 'prices.csv');
    expect(parsed.rows.length).toBe(2);
    expect(parsed.rows[0]?.sourceRow).toBe(2);
    expect(parsed.rows[1]?.sourceRow).toBe(3);
  });

  it('quoted field with embedded CRLF keeps later physical rows correct', () => {
    const text = [
      'symbol,date,open,high,low,close,volume',
      '"X\r\nY",2026-03-10,100,100,100,100,1',
      'X,2026-03-11,100,100,100,100,1',
    ].join('\n');
    const parsed = parsePricesCsv(text, 'prices.csv');
    expect(parsed.rows.length).toBe(2);
    expect(parsed.rows[1]?.sourceRow).toBe(4);
  });
});
