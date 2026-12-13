// T013 round 4: coordinator reproductions of Astra findings
// K-01..K-06 (evidence/review/astra_final_round4.md). Assertions
// state spec-correct behaviour; a failing assertion reproduces the
// defect through the real Worker pipeline (or the parse API).
// Migrated into tests/unit by fix-4 as a permanent regression set
// (all 12 defect assertions green; no assertion weakened).
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_AUDIT_CONFIG,
  type AuditConfig, type AuditReport,
} from '../../src/core/types';
import { handleAuditRequest } from '../../src/worker/audit.worker';
import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
import { parseActionsCsv } from '../../src/io/csv';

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

const statuses = (report: AuditReport, category: string, symbol?: string) =>
  byCategory(report, category, symbol).map((f) => f.status);

// X/Y 2:1 splits on 2026-03-10 with full windows (same shape as
// the coordinator matrix fixture).
function splitPrices(postClose = 50, extra: string[] = []): string {
  const rows = [PRICE_HEADER];
  for (const s of ['X', 'Y']) {
    rows.push(
      `${s},2026-03-03,100,100,100,100,100,1`,
      `${s},2026-03-04,100,100,100,100,100,1`,
      `${s},2026-03-05,100,100,100,100,100,1`,
      `${s},2026-03-06,100,100,100,100,100,1`,
      `${s},2026-03-09,100,100,100,100,100,1`,
      `${s},2026-03-10,${postClose},${postClose},${postClose},${postClose},${postClose},2`,
      `${s},2026-03-11,${postClose},${postClose},${postClose},${postClose},${postClose},2`,
      `${s},2026-03-12,${postClose},${postClose},${postClose},${postClose},${postClose},2`,
      `${s},2026-03-13,${postClose},${postClose},${postClose},${postClose},${postClose},2`,
      `${s},2026-03-16,${postClose},${postClose},${postClose},${postClose},${postClose},2`,
    );
  }
  return [...rows, ...extra].join('\n');
}

const SPLIT_ACTIONS = [ACTION_HEADER,
  'X,2026-03-10,stock_split,,2,1',
  'Y,2026-03-10,stock_split,,2,1',
].join('\n');

describe('K-01 ragged + unterminated quote defeats per-field reliability', () => {
  it('A: extra leading cell + unterminated last field must downgrade both symbols (split + session)', async () => {
    const report = await runWorker('k01a', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices(50, ['Y,X,2026-03-10,50,50,50,50,50,"2']) },
      { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
      {
        role: 'intraday', fileName: 'intraday.csv',
        text: [INTRA_HEADER,
          'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
          'Y,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2'].join('\n'),
      },
    ]);
    // 9 cells vs 8-column header: alignment is guesswork even though
    // the last field is unterminated; the row may be X's.
    expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
    expect(statuses(report, 'SPLIT', 'Y')).toEqual(['INDETERMINATE']);
    expect(statuses(report, 'SESSION', 'X')).toEqual(['INDETERMINATE']);
    expect(statuses(report, 'SESSION', 'Y')).toEqual(['INDETERMINATE']);
  });

  it('B: same row must downgrade CONFIRMED to SUSPECTED for both symbols', async () => {
    const report = await runWorker('k01b', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices(100, ['Y,X,2026-03-10,50,50,50,50,50,"2']) },
      { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
    ]);
    expect(statuses(report, 'SPLIT', 'X')).toEqual(['SUSPECTED_ANOMALY']);
    expect(statuses(report, 'SPLIT', 'Y')).toEqual(['SUSPECTED_ANOMALY']);
  });

  it('C: misaligned cash row + unterminated tail must downgrade X distribution', async () => {
    const report = await runWorker('k01c', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,100,1',
          'X,2026-03-10,100,100,100,100,102,1',
          'Y,2026-03-09,100,100,100,100,100,1',
          'Y,2026-03-10,100,100,100,100,102,1'].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,',
          'Y,2026-03-10,cash_dividend,2,,',
          'Y,X,2026-03-10,cash_dividend,2,,"bad'].join('\n'),
      },
    ]);
    expect(statuses(report, 'DISTRIBUTION', 'X')).toEqual(['INDETERMINATE']);
    expect(statuses(report, 'DISTRIBUTION', 'Y')).toEqual(['INDETERMINATE']);
  });

  it('D: misaligned action_type must not be trusted as known cash', async () => {
    const report = await runWorker('k01d', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,stock_split,,2,1',
          'Y,2026-03-10,stock_split,,2,1',
          'X,2026-03-10,cash_dividend,stock_split,,2,"1'].join('\n'),
      },
    ]);
    // 7 cells vs 6-column header with unterminated tail: the
    // cash_dividend cell is shifted text, not a reliable type.
    expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
    expect(statuses(report, 'SPLIT', 'Y')).toEqual(['INDETERMINATE']);
  });

  it('E: misaligned intraday row + unterminated tail must downgrade X session', async () => {
    const report = await runWorker('k01e', [
      { role: 'prices', fileName: 'prices.csv', text: [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,2'].join('\n') },
      {
        role: 'intraday', fileName: 'intraday.csv',
        text: [INTRA_HEADER,
          'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
          'Y,X,2026-03-10,2026-03-10T11:00:00Z,regular,70,70,70,70,"2'].join('\n'),
      },
    ]);
    expect(statuses(report, 'SESSION', 'X')).toEqual(['INDETERMINATE']);
  });

  it('F (coordinator extension): early unterminated quote with cells <= header still misaligns', async () => {
    // 4 cells vs 8-column header; the extra leading cell shifts
    // symbol/date to plausible-but-wrong values (Y / 2026-03-11)
    // while the true symbol X sits in the open column. The prefix
    // alignment cannot be proven from the cell count.
    const report = await runWorker('k01f', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices(50, ['Y,2026-03-11,X,"bad']) },
      { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
    ]);
    expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
    expect(statuses(report, 'SPLIT', 'Y')).toEqual(['INDETERMINATE']);
  });
});

describe('K-02 dropped split record still described as nonexistent', () => {
  it('validation-dropped split record: hypothesis must not assert no record declares a split', async () => {
    const report = await runWorker('k02a', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,100,1',
          'X,2026-03-10,50,50,50,50,50,2'].join('\n'),
      },
      { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, 'X,2026-03-10,stock_split,,-2,1'].join('\n') },
    ]);
    const hypothesis = byCategory(report, 'SPLIT', 'X')[0]!;
    const text = JSON.stringify(hypothesis);
    expect(text).not.toContain('No corporate action record declares a split at this date');
    expect(text).not.toContain('A corporate action record for the suspected split is missing');
  });

  it('unattributable split row: hypothesis must not assert record absence either', async () => {
    const report = await runWorker('k02b', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,100,1',
          'X,2026-03-10,50,50,50,50,50,2'].join('\n'),
      },
      { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, ',2026-03-10,stock_split,,2,1'].join('\n') },
    ]);
    const text = JSON.stringify(byCategory(report, 'SPLIT', 'X')[0]);
    expect(text).not.toContain('No corporate action record declares a split at this date');
    expect(text).not.toContain('A corporate action record for the suspected split is missing');
  });
});

describe('K-03 synthetic distribution group asserts cash identity for type-unreliable row', () => {
  it('type-unreliable sole action row: evidence must not claim cash distribution records', async () => {
    const report = await runWorker('k03', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,100,1',
          'X,2026-03-10,50,50,50,50,50,2'].join('\n'),
      },
      { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, 'X,2026-03-10,"cash_"dividend,2,,'].join('\n') },
    ]);
    const distribution = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
    expect(distribution.status).toBe('INDETERMINATE');
    const text = JSON.stringify(distribution);
    expect(text).not.toContain('Every cash distribution record for 2026-03-10 was dropped');
  });
});

describe('K-04 file-level unavailability degraded in limitations', () => {
  it('limitations name the unavailable file and its rejection code', async () => {
    const rows = [ACTION_HEADER];
    for (let i = 0; i < 10001; i += 1) rows.push('W,2026-01-05,cash_dividend,1,,');
    const report = await runWorker('k04', [
      { role: 'prices', fileName: 'prices.csv', text: [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,2'].join('\n') },
      { role: 'actions', fileName: 'actions.csv', text: rows.join('\n') },
    ]);
    expect(report.limitations.some((l) => l.includes('TOO_MANY_ROWS'))).toBe(true);
  });
});

describe('K-05 mixed certain/possible coverage collapsed into may-fall', () => {
  it('certain and possible dropped rows are described separately', async () => {
    const report = await runWorker('k05', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,100,1',
          'X,2026-03-10,100,100,100,100,102,1'].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,',
          'X,2026-03-10,cash_dividend,bad,,',
          ',bad,cash_dividend,2,,'].join('\n'),
      },
    ]);
    const distribution = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
    expect(distribution.status).toBe('INDETERMINATE');
    const text = JSON.stringify(distribution);
    // Row 3 certainly falls in the interval; row 4 only possibly.
    // The evidence must keep the two apart (types.ts contract).
    expect(text).toContain('falls in the interval');
    expect(text).toContain('may fall in the interval');
  });
});

describe('K-06 unrecognized action_type marked reliable', () => {
  it('enum-invalid action_type is not a reliable attribution field', () => {
    const parsed = parseActionsCsv(
      [ACTION_HEADER, 'X,2026-03-10,mistyped,2,,'].join('\n'), 'actions.csv',
    );
    expect(parsed.droppedRows.length).toBe(1);
    expect(parsed.droppedRows[0]?.code).toBe('UNKNOWN_ACTION_TYPE');
    // Parallel with calendar-invalid dates: a value failing the
    // field's formal validation is unreliable attribution.
    expect(parsed.droppedRows[0]?.reliableActionType).toBe(false);
  });
});
