// T013 fix-4 additional regressions: ruling branches the round-4
// repro set does not cover directly (alignment provability at the
// last column, five-tier record-existence wording, mixed
// certain/possible coverage in split and session evidence,
// limitations for whole-file unavailability, and the rowCount
// limit-cap contract).
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_AUDIT_CONFIG, LIMITS,
  type AuditConfig, type AuditReport,
} from '../../src/core/types';
import { parsePricesCsv } from '../../src/io/csv';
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

const statuses = (report: AuditReport, category: string, symbol?: string) =>
  byCategory(report, category, symbol).map((f) => f.status);

describe('fix4-1 K-01 alignment provability', () => {
  it('an unterminated quote in the last column keeps prefix reliability', () => {
    // 8 fields against the 8-column header; the quote opens in the
    // last column, so symbol/date alignment is provable.
    const result = parsePricesCsv(
      [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,"2'].join('\n'), 'prices:prices.csv',
    );
    expect(result.droppedRows).toHaveLength(1);
    const dropped = result.droppedRows[0]!;
    expect(dropped.code).toBe('PARSE_UNTERMINATED_QUOTE');
    expect(dropped.reliableSymbol).toBe(true);
    expect(dropped.reliableDate).toBe(true);
    expect(dropped.symbol).toBe('X');
    expect(dropped.date).toBe('2026-03-10');
  });

  it('an extra cell before a last-column quote still defeats alignment', () => {
    // 9 fields against the 8-column header: the count proof fails
    // even though the quote itself sits in the final field.
    const result = parsePricesCsv(
      [PRICE_HEADER, 'Y,X,2026-03-10,50,50,50,50,50,"2'].join('\n'), 'prices:prices.csv',
    );
    expect(result.droppedRows).toHaveLength(1);
    const dropped = result.droppedRows[0]!;
    expect(dropped.reliableSymbol).toBe(false);
    expect(dropped.reliableDate).toBe(false);
    expect(dropped.symbol).toBeUndefined();
    expect(dropped.date).toBeUndefined();
  });

  it('last-column quote attribution stays scoped to its own symbol', async () => {
    const prices = [PRICE_HEADER];
    for (const s of ['X', 'Y']) {
      prices.push(
        `${s},2026-03-09,100,100,100,100,100,1`,
        `${s},2026-03-10,50,50,50,50,50,2`,
      );
    }
    const report = await runWorker('fix4-lastcol', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [...prices, 'X,2026-03-10,50,50,50,50,50,"2'].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,stock_split,,2,1',
          'Y,2026-03-10,stock_split,,2,1'].join('\n'),
      },
    ]);
    expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
    expect(statuses(report, 'SPLIT', 'Y')).toEqual(['CONSISTENT']);
  });
});

describe('fix4-2 K-02/K-03 five-tier record existence', () => {
  const jumpPrices = [PRICE_HEADER,
    'X,2026-03-09,100,100,100,100,100,1',
    'X,2026-03-10,50,50,50,50,50,2'].join('\n');

  it('a dropped split record is stated as provided-but-dropped with its row', async () => {
    const report = await runWorker('fix4-k02-dropped', [
      { role: 'prices', fileName: 'prices.csv', text: jumpPrices },
      { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, 'X,2026-03-10,stock_split,,-2,1'].join('\n') },
    ]);
    const hypothesis = byCategory(report, 'SPLIT', 'X')[0]!;
    const text = JSON.stringify(hypothesis);
    expect(text).toContain('split action record provided but dropped');
    // Fix-5 L-03: per-row wording carries the file identity.
    expect(text).toContain('INVALID_SPLIT_RATIO at actions:actions.csv:2');
    expect(hypothesis.hypothesis).toContain('provided but dropped');
    expect(hypothesis.status).toBe('SUSPECTED_ANOMALY');
  });

  it('an unattributable split row leaves existence undetermined', async () => {
    const report = await runWorker('fix4-k02-unknown', [
      { role: 'prices', fileName: 'prices.csv', text: jumpPrices },
      { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, ',2026-03-10,stock_split,,2,1'].join('\n') },
    ]);
    const hypothesis = byCategory(report, 'SPLIT', 'X')[0]!;
    const text = JSON.stringify(hypothesis);
    expect(text).toContain('cannot be determined');
    expect(text).not.toContain('No corporate action record declares a split at this date');
  });

  it('a clean usable actions file still supports the definite no-record claim', async () => {
    const report = await runWorker('fix4-k02-absent', [
      { role: 'prices', fileName: 'prices.csv', text: jumpPrices },
      { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, 'X,2026-03-10,cash_dividend,2,,'].join('\n') },
    ]);
    const text = JSON.stringify(byCategory(report, 'SPLIT', 'X')[0]);
    expect(text).toContain('No corporate action record declares a split at this date');
  });

  it('a type-unreliable sole action row presents amounts as unknown, never zero aggregates', async () => {
    const report = await runWorker('fix4-k03-unknown', [
      { role: 'prices', fileName: 'prices.csv', text: jumpPrices },
      { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, 'X,2026-03-10,"cash_"dividend,2,,'].join('\n') },
    ]);
    const distribution = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
    expect(distribution.status).toBe('INDETERMINATE');
    const text = JSON.stringify(distribution);
    expect(text).toContain('amounts unknown (no usable cash distribution record)');
    expect(text).toContain('whether a cash distribution record exists cannot be determined');
    expect(text).not.toContain('cashDividend=0');
    expect(distribution.hypothesis).toContain('distribution amounts unknown');
    expect(distribution.hypothesis).not.toContain('ordinary 0');
  });

  it('a reliably cash-typed dropped row keeps the cash identity but unknown amounts', async () => {
    const report = await runWorker('fix4-k03-dropped', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,100,1',
          'X,2026-03-10,100,100,100,100,102,1'].join('\n'),
      },
      { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, 'X,2026-03-10,cash_dividend,bad,,'].join('\n') },
    ]);
    const distribution = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
    expect(distribution.status).toBe('INDETERMINATE');
    const text = JSON.stringify(distribution);
    expect(text).toContain('Every cash distribution record for 2026-03-10 was dropped');
    expect(text).toContain('amounts unknown (no usable cash distribution record)');
    expect(text).not.toContain('cashDividend=0');
  });
});

describe('fix4-2 K-05 mixed certain/possible coverage', () => {
  it('split window evidence states certain and possible rows separately', async () => {
    const prices = [PRICE_HEADER];
    for (const s of ['X', 'Y']) {
      prices.push(
        `${s},2026-03-03,100,100,100,100,100,1`,
        `${s},2026-03-04,100,100,100,100,100,1`,
        `${s},2026-03-05,100,100,100,100,100,1`,
        `${s},2026-03-06,100,100,100,100,100,1`,
        `${s},2026-03-09,100,100,100,100,100,1`,
        `${s},2026-03-10,50,50,50,50,50,2`,
        `${s},2026-03-11,50,50,50,50,50,2`,
        `${s},2026-03-12,50,50,50,50,50,2`,
        `${s},2026-03-13,50,50,50,50,50,2`,
        `${s},2026-03-16,50,50,50,50,50,2`,
      );
    }
    const report = await runWorker('fix4-k05-split', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [...prices,
          'X,2026-03-11,50,50,50,50,50,abc', // certain: reliable X + date in window
          '"W"z,2026-03-11,50,50,50,50,50,2', // possible: symbol unreliable
        ].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,stock_split,,2,1',
          'Y,2026-03-10,stock_split,,2,1'].join('\n'),
      },
    ]);
    const text = JSON.stringify(byCategory(report, 'SPLIT', 'X')[0]);
    // Fix-5 L-03: row lists carry the per-row file identity.
    expect(text).toContain('fall in the judged window (prices:prices.csv:22)');
    expect(text).toContain('may fall in the judged window (attribution unknown) (prices:prices.csv:23)');
  });

  it('session evidence states certain and possible rows separately', async () => {
    const report = await runWorker('fix4-k05-session', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-10,50,50,50,50,50,2',
          'Y,2026-03-10,50,50,50,50,50,2'].join('\n'),
      },
      {
        role: 'intraday', fileName: 'intraday.csv',
        text: [INTRA_HEADER,
          'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
          'X,2026-03-10,2026-03-10T11:00:00Z,regular,50,50,50,50,abc', // certain X drop
          '"W"z,2026-03-10,2026-03-10T12:00:00Z,regular,50,50,50,50,2', // possible drop
        ].join('\n'),
      },
    ]);
    const session = byCategory(report, 'SESSION', 'X')[0]!;
    expect(session.status).toBe('INDETERMINATE');
    const text = JSON.stringify(session);
    expect(text).toContain('1 intraday row for this session date was dropped');
    expect(text).toContain('may belong to this session date');
  });
});

describe('fix4-2 K-06 enum-invalid action_type', () => {
  it('a mistyped action_type downgrades as unknown type, never as known cash', async () => {
    const report = await runWorker('fix4-k06', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,100,1',
          'X,2026-03-10,50,50,50,50,50,2',
          'X,2026-03-11,50,50,50,50,50,2'].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,stock_split,,2,1',
          'X,2026-03-10,mistyped,2,,'].join('\n'),
      },
    ]);
    expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
    expect(statuses(report, 'DISTRIBUTION', 'X')).toEqual(['INDETERMINATE']);
    const text = JSON.stringify(byCategory(report, 'DISTRIBUTION', 'X')[0]);
    expect(text).not.toContain('Every cash distribution record');
  });
});

describe('fix4-3 K-04 limitations for whole-file unavailability', () => {
  it('a limit-rejected actions file is stated as unavailable, apart from parse errors', async () => {
    const rows = [ACTION_HEADER];
    for (let i = 0; i < 10005; i += 1) rows.push('W,2026-01-05,cash_dividend,1,,');
    const report = await runWorker('fix4-k04-limit', [
      { role: 'prices', fileName: 'prices.csv', text: [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,2'].join('\n') },
      { role: 'actions', fileName: 'actions.csv', text: rows.join('\n') },
    ]);
    const unavailable = report.limitations.filter((l) => l.includes('was unavailable'));
    expect(unavailable).toEqual([
      'File actions:actions.csv was unavailable (TOO_MANY_ROWS); no usable rows could be '
      + 'read from it, so checks depending on it are indeterminate. The manifest rowCount '
      // Fix-5 L-04: cap disclosure states the true count may be higher.
      + 'is capped at the row limit plus one (limit rejection); the true encountered '
      + 'record count may be higher.',
    ]);
    expect(report.limitations.some(
      (l) => l.includes('actions:actions.csv had parse or validation errors'),
    )).toBe(false);
    // K-07: the manifest rowCount is the capped encountered count.
    const entry = report.inputManifest.find((candidate) => candidate.role === 'actions')!;
    expect(entry.rowCount).toBe(LIMITS.maxActionRows + 1);
  });

  it('a validation symbol-limit rejection names its file in limitations', async () => {
    const prices = [PRICE_HEADER];
    for (let i = 0; i < 21; i += 1) prices.push(`S${i},2026-03-10,50,50,50,50,50,2`);
    const report = await runWorker('fix4-k04-symbols', [
      { role: 'prices', fileName: 'prices.csv', text: prices.join('\n') },
    ]);
    expect(report.limitations.some(
      (l) => l.includes('File prices:prices.csv was unavailable (TOO_MANY_SYMBOLS)'),
    )).toBe(true);
    expect(report.limitations.some((l) => l.includes('without a named file'))).toBe(false);
    const validation = report.findings.find((f) => f.code === 'TOO_MANY_SYMBOLS')!;
    expect(validation.supportingEvidence[0]?.rowRefs[0]?.file).toBe('prices:prices.csv');
  });

  it('ordinary parse errors in a usable file keep the incomplete-parsing limitation', async () => {
    const report = await runWorker('fix4-k04-ordinary', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-10,50,50,50,50,50,2',
          'X,2026-03-11,50,50,50,50,50,abc'].join('\n'),
      },
    ]);
    expect(report.limitations.some(
      (l) => l.includes('prices:prices.csv had parse or validation errors'),
    )).toBe(true);
    expect(report.limitations.some((l) => l.includes('was unavailable'))).toBe(false);
  });
});

describe('fix4-3 K-07 rowCount contract', () => {
  it('a multi-layer header rejection reports encountered records as unprocessed', () => {
    const result = parsePricesCsv(
      [PRICE_HEADER, 'symbol,date,open,high,low,close,adj_close,volume',
        'X,2026-03-10,50,50,50,50,50,2'].join('\n'),
      'prices:prices.csv',
    );
    expect(result.unavailableCode).toBe('MULTI_LAYER_HEADER');
    expect(result.rows).toEqual([]);
    expect(result.droppedRows).toEqual([]);
    expect(result.dataRowCount).toBe(2);
  });

  it('a header tokenizer error still counts encountered data records', () => {
    const result = parsePricesCsv(
      ['"symbol,date', 'X,2026-03-10,50,50,50,50,50,2'].join('\n'),
      'prices:prices.csv',
    );
    expect(result.unavailableCode).toBe('PARSE_UNTERMINATED_QUOTE');
    expect(result.dataRowCount).toBe(1);
  });
});
