// T013 round 4: coordinator independent probes for the fix-3
// per-field attribution reliability contract, tokenizer swallow
// propagation, dropped-daily-to-session channel, file-level
// unavailability, and signed integers. Assertions state
// spec-correct behaviour; a failing assertion reproduces a defect
// through the real Worker pipeline (or the parse API where noted).
// Migrated into tests/unit by fix-4 as a permanent regression set.
// Fix-4 contract rewrites (each marked inline): Q10/Q11/Q13 encode
// the fix-3 deviation-1 first-record prefix reliability that K-01
// narrowed to last-column quotes; Q25 encodes the pre-K-07 rowCount
// reconciliation; Q6's weak not-CONSISTENT assertions are
// strengthened to exact statuses.
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_AUDIT_CONFIG, LIMITS, validateAuditReportShape,
  type AuditConfig, type AuditReport,
} from '../../src/core/types';
import { handleAuditRequest } from '../../src/worker/audit.worker';
import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
import { parseIntradayCsv, parsePricesCsv } from '../../src/io/csv';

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

// Two-symbol split fixture: X and Y both split 2:1 on 2026-03-10
// with full 5-day windows; Z splits on 2026-04-10 (disjoint window).
function splitPrices(extra: string[] = []): string {
  const rows = [PRICE_HEADER];
  for (const s of ['X', 'Y']) {
    rows.push(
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
  rows.push(
    'Z,2026-04-03,100,100,100,100,100,1',
    'Z,2026-04-06,100,100,100,100,100,1',
    'Z,2026-04-07,100,100,100,100,100,1',
    'Z,2026-04-08,100,100,100,100,100,1',
    'Z,2026-04-09,100,100,100,100,100,1',
    'Z,2026-04-10,50,50,50,50,50,2',
    'Z,2026-04-13,50,50,50,50,50,2',
    'Z,2026-04-14,50,50,50,50,50,2',
    'Z,2026-04-15,50,50,50,50,50,2',
    'Z,2026-04-16,50,50,50,50,50,2',
  );
  return [...rows, ...extra].join('\n');
}

const SPLIT_ACTIONS = [ACTION_HEADER,
  'X,2026-03-10,stock_split,,2,1',
  'Y,2026-03-10,stock_split,,2,1',
  'Z,2026-04-10,stock_split,,2,1',
].join('\n');

describe('R4 matrix: per-field reliability scoping (split checks)', () => {
  it('Q0 control: clean fixture splits are CONSISTENT', async () => {
    const report = await runWorker('q0', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
      { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
    ]);
    expect(statuses(report, 'SPLIT', 'X')).toEqual(['CONSISTENT']);
    expect(statuses(report, 'SPLIT', 'Y')).toEqual(['CONSISTENT']);
    expect(statuses(report, 'SPLIT', 'Z')).toEqual(['CONSISTENT']);
  });

  it('Q1 symbol malformed + date reliable: date-bounded cross-symbol downgrade, disjoint window untouched', async () => {
    // Dropped price row: malformed symbol quote, reliable date 2026-03-11
    // (inside X/Y windows, outside Z window).
    const report = await runWorker('q1', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices(['"W"z,2026-03-11,50,50,50,50,50,2']) },
      { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
    ]);
    expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
    expect(statuses(report, 'SPLIT', 'Y')).toEqual(['INDETERMINATE']);
    // Reliable date bounds scope: Z window (April) must not downgrade.
    expect(statuses(report, 'SPLIT', 'Z')).toEqual(['CONSISTENT']);
    // Wording: attribution unknown -> may-fall, and the dropped row is cited.
    const x = byCategory(report, 'SPLIT', 'X')[0]!;
    const text = JSON.stringify(x);
    expect(text).toContain('may fall in the judged window');
    expect(text).toContain('32'); // dropped row physical line (header + 30 rows + 1)
  });

  it('Q2 symbol reliable + date calendar-invalid: symbol-bounded downgrade only', async () => {
    const report = await runWorker('q2', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices(['X,2026-02-30,50,50,50,50,50,2']) },
      { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
    ]);
    expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
    expect(statuses(report, 'SPLIT', 'Y')).toEqual(['CONSISTENT']);
    expect(statuses(report, 'SPLIT', 'Z')).toEqual(['CONSISTENT']);
  });

  it('Q3 ragged missing trailing fields: all attribution unreliable, every window downgrades', async () => {
    // 6 cells vs 8-column header; leading symbol/date look aligned but
    // the contract treats ragged alignment as guesswork.
    const report = await runWorker('q3', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices(['X,2026-05-01,50,50,50,50']) },
      { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
    ]);
    expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
    expect(statuses(report, 'SPLIT', 'Y')).toEqual(['INDETERMINATE']);
    expect(statuses(report, 'SPLIT', 'Z')).toEqual(['INDETERMINATE']);
  });

  it('Q4 ragged extra trailing field: all attribution unreliable', async () => {
    const report = await runWorker('q4', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices(['X,2026-03-11,50,50,50,50,50,2,EXTRA']) },
      { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
    ]);
    expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
    expect(statuses(report, 'SPLIT', 'Z')).toEqual(['INDETERMINATE']);
  });

  it('Q5 reliable symbol+date outside full window: no over-downgrade, certain wording inside', async () => {
    // Dropped (bad volume) X price row dated 2026-03-02, before the
    // full 5-row pre-window (starts 2026-03-03): must not downgrade.
    const report = await runWorker('q5', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices(['X,2026-03-02,50,50,50,50,50,abc']) },
      { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
    ]);
    expect(statuses(report, 'SPLIT', 'X')).toEqual(['CONSISTENT']);

    // Same row inside the window: downgrades with certain wording.
    const inside = await runWorker('q5b', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices(['X,2026-03-11,50,50,50,50,50,abc']) },
      { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
    ]);
    expect(statuses(inside, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
    const text = JSON.stringify(byCategory(inside, 'SPLIT', 'X')[0]);
    // Fix-8 G-07: a single dropped row takes the singular verb.
    expect(text).toContain('falls in the judged window');
    expect(text).not.toContain('may fall in the judged window');
  });

  it('Q6 action_type malformed as sole error: split and distribution both downgrade', async () => {
    const prices = [PRICE_HEADER,
      'X,2026-03-09,100,100,100,100,100,1',
      'X,2026-03-10,50,50,50,50,50,2',
      'X,2026-03-11,50,50,50,50,50,2'].join('\n');
    const report = await runWorker('q6', [
      { role: 'prices', fileName: 'prices.csv', text: prices },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,stock_split,,2,1',
          'X,2026-03-10,"cash_"dividend,2,,'].join('\n'),
      },
    ]);
    // Recovered type cash_dividend is a guess: possibly a split and
    // possibly cash, so neither check may stay CONSISTENT. Fix-4
    // strengthening: exact statuses plus the dropped row citation.
    expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
    expect(statuses(report, 'DISTRIBUTION', 'X')).toEqual(['INDETERMINATE']);
    const refs = byCategory(report, 'SPLIT', 'X')[0]!.counterEvidence
      .flatMap((entry) => entry.rowRefs);
    expect(refs).toContainEqual({ file: 'actions:actions.csv', row: 3 });
  });
});

describe('R4 matrix: distribution interval scoping', () => {
  const distPrices = [PRICE_HEADER,
    'X,2026-03-09,100,100,100,100,100,1',
    'X,2026-03-10,100,100,100,100,102,1'].join('\n');
  const distActions = (extra: string[]) => [ACTION_HEADER,
    'X,2026-03-10,cash_dividend,2,,', ...extra].join('\n');

  it('Q7 dropped cash, symbol unreliable + reliable date outside interval: no downgrade', async () => {
    const report = await runWorker('q7', [
      { role: 'prices', fileName: 'prices.csv', text: distPrices },
      { role: 'actions', fileName: 'actions.csv', text: distActions(['"W"z,2026-03-11,cash_dividend,5,,']) },
    ]);
    expect(statuses(report, 'DISTRIBUTION', 'X')).toEqual(['CONSISTENT']);
  });

  it('Q8 dropped cash, symbol unreliable + reliable date inside interval: downgrade with may-fall wording', async () => {
    const report = await runWorker('q8', [
      { role: 'prices', fileName: 'prices.csv', text: distPrices },
      { role: 'actions', fileName: 'actions.csv', text: distActions(['"W"z,2026-03-10,cash_dividend,5,,']) },
    ]);
    expect(statuses(report, 'DISTRIBUTION', 'X')).toEqual(['INDETERMINATE']);
    expect(JSON.stringify(byCategory(report, 'DISTRIBUTION', 'X')[0]))
      .toContain('may fall in the interval');
  });

  it('Q9 dropped cash, symbol reliable + date unreliable: only that symbol downgrades', async () => {
    const prices = [PRICE_HEADER,
      'X,2026-03-09,100,100,100,100,100,1',
      'X,2026-03-10,100,100,100,100,102,1',
      'Y,2026-03-09,100,100,100,100,100,1',
      'Y,2026-03-10,100,100,100,100,102,1'].join('\n');
    const report = await runWorker('q9', [
      { role: 'prices', fileName: 'prices.csv', text: prices },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,',
          'Y,2026-03-10,cash_dividend,2,,',
          'X,2026-02-30,cash_dividend,5,,'].join('\n'),
      },
    ]);
    expect(statuses(report, 'DISTRIBUTION', 'X')).toEqual(['INDETERMINATE']);
    expect(statuses(report, 'DISTRIBUTION', 'Y')).toEqual(['CONSISTENT']);
  });
});

describe('R4 new surface: tokenizer swallow propagation', () => {
  it('Q10 unterminated first data record swallows the tail; rowCount reconciles', async () => {
    const text = [PRICE_HEADER,
      'X,2026-03-10,"bad',
      'X,2026-03-11,50,50,50,50,50,2',
      'Y,2026-03-11,50,50,50,50,50,2'].join('\n');
    const parsed = parsePricesCsv(text, 'prices.csv');
    expect(parsed.rows.length).toBe(0);
    // First record + two swallowed lines = three dropped records.
    expect(parsed.droppedRows.map((d) => d.row)).toEqual([2, 3, 4]);
    expect(parsed.dataRowCount).toBe(3);
    expect(parsed.dataRowCount).toBe(parsed.rows.length + parsed.droppedRows.length);
    // Fix-4 K-01 rewrite (was: the first record keeps pre-quote
    // reliability): the first record has 3 fields against the
    // 8-column header, so its alignment is unprovable and every
    // attribution field is unreliable, exactly like the swallowed
    // lines. Only a quote occupying the last column (field count ==
    // header) keeps prefix reliability.
    expect(parsed.droppedRows[0]).toMatchObject({ reliableSymbol: false, reliableDate: false });
    expect(parsed.droppedRows[1]).toMatchObject({ reliableSymbol: false, reliableDate: false });
    expect(parsed.droppedRows[2]).toMatchObject({ reliableSymbol: false, reliableDate: false });
    // Exactly one unterminated-quote issue, anchored at the first line.
    const issues = parsed.issues.filter((i) => i.code === 'PARSE_UNTERMINATED_QUOTE');
    expect(issues.length).toBe(1);
    expect(issues[0]?.row).toBe(2);
  });

  it('Q11 unterminated at tail with no swallowed lines: alignment unprovable, every symbol downgrades', async () => {
    const report = await runWorker('q11', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,stock_split,,2,1',
          'Y,2026-03-10,stock_split,,2,1',
          'Z,2026-04-10,stock_split,,2,1',
          'X,2026-03-10,"bad'].join('\n'),
      },
    ]);
    // Fix-4 K-01 rewrite (was: symbol/date reliable, Y and Z stay
    // CONSISTENT): the dropped record has 3 fields against the
    // 6-column header, so its alignment is unprovable — the X and
    // 2026-03-10 cells could be shifted text. Attribution unknown
    // reaches every split window; no symbol may stay CONSISTENT.
    expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
    expect(statuses(report, 'SPLIT', 'Y')).toEqual(['INDETERMINATE']);
    expect(statuses(report, 'SPLIT', 'Z')).toEqual(['INDETERMINATE']);
    expect(JSON.stringify(byCategory(report, 'SPLIT', 'Y')[0]))
      .toContain('may fall in the judged window');
  });

  it('Q12 swallowed lines with CRLF inside the quote keep physical line numbers', async () => {
    const text = [PRICE_HEADER,
      'X,2026-03-09,100,100,100,100,100,1',
      'X,2026-03-10,"bad',
      'X,2026-03-11,50,50,50,50,50,2',
      'X,2026-03-12,50,50,50,50,50,2'].join('\r\n');
    const parsed = parsePricesCsv(text, 'prices.csv');
    expect(parsed.rows.length).toBe(1);
    expect(parsed.droppedRows.map((d) => d.row)).toEqual([3, 4, 5]);
    expect(parsed.dataRowCount).toBe(4);
  });

  it('Q13 deviation-1 narrowed: early quote makes first record and swallowed tail fully unreliable', async () => {
    // Intraday: a row with an unterminated quote in the timestamp
    // field swallows an X bar. Fix-4 K-01 rewrite (was: the first
    // record's pre-quote symbol/date stay reliable and create a Y
    // session check): the first record has 3 fields against the
    // 9-column header, so its alignment is unprovable and no symbol
    // may be guessed from it. The existing X session downgrades,
    // citing both dropped lines; no Y session check is synthesized
    // from unattributable rows, and no session stays CONSISTENT.
    const intradayText = [INTRA_HEADER,
      'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
      'Y,2026-03-10,"bad',
      'X,2026-03-10,2026-03-10T11:00:00Z,regular,70,70,70,70,2'].join('\n');
    const parsed = parseIntradayCsv(intradayText, 'intraday:intraday.csv');
    expect(parsed.droppedRows.map((entry) => entry.row)).toEqual([3, 4]);
    expect(parsed.droppedRows.every(
      (entry) => !entry.reliableSymbol && !entry.reliableDate,
    )).toBe(true);
    const report = await runWorker('q13', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-10,50,50,50,50,50,2',
          'Y,2026-03-10,50,50,50,50,50,2'].join('\n'),
      },
      { role: 'intraday', fileName: 'intraday.csv', text: intradayText },
    ]);
    expect(statuses(report, 'SESSION', 'X')).toEqual(['INDETERMINATE']);
    expect(byCategory(report, 'SESSION', 'Y')).toEqual([]);
    expect(byCategory(report, 'SESSION').every((f) => f.status !== 'CONSISTENT')).toBe(true);
    // X session cites both dropped lines (physical lines 3 and 4).
    const refs = byCategory(report, 'SESSION', 'X')[0]!.counterEvidence
      .flatMap((entry) => entry.rowRefs);
    expect(refs).toContainEqual({ file: 'intraday:intraday.csv', row: 3 });
    expect(refs).toContainEqual({ file: 'intraday:intraday.csv', row: 4 });
  });
});

describe('R4 new surface: dropped daily bars reach session checks', () => {
  const intra = [INTRA_HEADER,
    'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2'].join('\n');

  it('Q14 duplicate valid dailies: INDETERMINATE in both file orders, citing the dropped row', async () => {
    for (const [id, rows] of [
      ['q14a', ['X,2026-03-10,50,50,50,50,50,2', 'X,2026-03-10,70,70,70,70,70,2']],
      ['q14b', ['X,2026-03-10,70,70,70,70,70,2', 'X,2026-03-10,50,50,50,50,50,2']],
    ] as const) {
      const report = await runWorker(id, [
        { role: 'prices', fileName: 'prices.csv', text: [PRICE_HEADER, ...rows].join('\n') },
        { role: 'intraday', fileName: 'intraday.csv', text: intra },
      ]);
      expect(statuses(report, 'SESSION', 'X')).toEqual(['INDETERMINATE']);
      const text = JSON.stringify(byCategory(report, 'SESSION', 'X')[0]);
      expect(text).toContain('SESSION.DROPPED_DAILY_BAR');
      // Fix-5 L-03: per-row wording carries the file identity.
      expect(text).toContain('DUPLICATE_SYMBOL_DATE at prices:prices.csv:3');
    }
  });

  it('Q15 first daily invalid (OHLC), second valid: session INDETERMINATE, validation CONFIRMED', async () => {
    const report = await runWorker('q15', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-10,50,40,60,50,50,2', // high < low: INVALID_OHLC
          'X,2026-03-10,50,50,50,50,50,2'].join('\n'),
      },
      { role: 'intraday', fileName: 'intraday.csv', text: intra },
    ]);
    expect(statuses(report, 'SESSION', 'X')).toEqual(['INDETERMINATE']);
    const validation = byCategory(report, 'VALIDATION');
    expect(validation.some((f) => f.status === 'CONFIRMED_INCONSISTENCY')).toBe(true);
  });

  it('Q16 parse-dropped daily (bad volume) also reaches session, scoped by reliable date', async () => {
    const report = await runWorker('q16', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-10,50,50,50,50,50,2',
          'X,2026-03-10,50,50,50,50,50,abc',
          'X,2026-03-11,50,50,50,50,50,2'].join('\n'),
      },
      {
        role: 'intraday', fileName: 'intraday.csv',
        text: [INTRA_HEADER,
          'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
          'X,2026-03-11,2026-03-11T10:00:00Z,regular,50,50,50,50,2'].join('\n'),
      },
    ]);
    const sessions = byCategory(report, 'SESSION', 'X');
    const byDate = new Map(sessions.map((f) => [f.eventDate, f.status]));
    expect(byDate.get('2026-03-10')).toBe('INDETERMINATE');
    expect(byDate.get('2026-03-11')).toBe('CONSISTENT');
  });
});

describe('R4 new surface: file-level unavailability', () => {
  it('Q17 actions over row limit: hypothesis states unavailability, never asserts absence', async () => {
    const rows = [ACTION_HEADER];
    for (let i = 0; i < 10001; i += 1) rows.push('W,2026-01-05,cash_dividend,1,,');
    const report = await runWorker('q17', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,100,1',
          'X,2026-03-10,50,50,50,50,50,2'].join('\n'),
      },
      { role: 'actions', fileName: 'actions.csv', text: rows.join('\n') },
    ]);
    expect(validateAuditReportShape(report)).toEqual([]);
    const hypothesis = byCategory(report, 'SPLIT', 'X')[0]!;
    const text = JSON.stringify(hypothesis);
    expect(text).toContain('unavailable');
    expect(text).toContain('TOO_MANY_ROWS');
    expect(text).not.toContain('is missing');
    expect(hypothesis.status).not.toBe('CONSISTENT');
    expect(hypothesis.status).not.toBe('CONFIRMED_INCONSISTENCY');
  });

  it('Q18 prices invalid UTF-8: report stays valid, checks INDETERMINATE with file-level evidence', async () => {
    const responses: WorkerResponse[] = [];
    const badBytes = new Uint8Array([0x58, 0x2c, 0xff, 0xfe, 0x0a]).buffer as ArrayBuffer;
    const request: WorkerRequest = {
      type: 'AUDIT',
      requestId: 'q18',
      config: DECLARED,
      files: [
        { role: 'prices', fileName: 'prices.csv', bytes: badBytes },
        { role: 'actions', fileName: 'actions.csv', bytes: bytes([ACTION_HEADER, 'X,2026-03-10,cash_dividend,2,,'].join('\n')) },
        { role: 'intraday', fileName: 'intraday.csv', bytes: bytes([INTRA_HEADER, 'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2'].join('\n')) },
      ],
    };
    await handleAuditRequest(request, (r) => responses.push(r));
    const result = responses.find((r) => r.type === 'RESULT');
    if (!result || result.type !== 'RESULT') throw new Error('expected RESULT');
    const report = result.report;
    expect(validateAuditReportShape(report)).toEqual([]);
    expect(statuses(report, 'DISTRIBUTION', 'X')).toEqual(['INDETERMINATE']);
    expect(JSON.stringify(byCategory(report, 'DISTRIBUTION', 'X')[0])).toContain('INVALID_UTF8');
    expect(statuses(report, 'SESSION', 'X')).toEqual(['INDETERMINATE']);
    expect(JSON.stringify(byCategory(report, 'SESSION', 'X')[0])).toContain('INVALID_UTF8');
    expect(report.limitations.some((l) => l.includes('prices.csv'))).toBe(true);
  });

  it('Q19 intraday header error: no session checks synthesized, file fact carried by validation + limitations', async () => {
    const report = await runWorker('q19', [
      { role: 'prices', fileName: 'prices.csv', text: [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,2'].join('\n') },
      {
        role: 'intraday', fileName: 'intraday.csv',
        text: ['symbol,session_date,session,open,high,low,close,volume',
          'X,2026-03-10,regular,50,50,50,50,2'].join('\n'),
      },
    ]);
    expect(validateAuditReportShape(report)).toEqual([]);
    expect(byCategory(report, 'SESSION').length).toBe(0);
    expect(byCategory(report, 'VALIDATION').length).toBeGreaterThan(0);
    expect(report.limitations.some((l) => l.includes('intraday.csv'))).toBe(true);
  });
});

describe('R4 new surface: signed integers', () => {
  it('Q20 volume=-0 and volume=+5 parse as valid values', async () => {
    const report = await runWorker('q20', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,100,-0',
          'X,2026-03-10,100,100,100,100,100,+5'].join('\n'),
      },
    ]);
    const text = JSON.stringify(report.findings);
    expect(text).not.toContain('INVALID_VOLUME');
    expect(text).not.toContain('INVALID_NUMBER');
  });

  it('Q21 split_num=-2 is a deterministic domain violation (CONFIRMED)', async () => {
    const report = await runWorker('q21', [
      { role: 'prices', fileName: 'prices.csv', text: [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,2'].join('\n') },
      { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, 'X,2026-03-10,stock_split,,-2,1'].join('\n') },
    ]);
    const validation = byCategory(report, 'VALIDATION');
    expect(validation.some((f) => f.status === 'CONFIRMED_INCONSISTENCY'
      && JSON.stringify(f).includes('INVALID_SPLIT_RATIO'))).toBe(true);
  });

  it('Q22 30-digit volume parses exactly; 5.0 stays INVALID_NUMBER', async () => {
    const big = '123456789012345678901234567890';
    const report = await runWorker('q22', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          `X,2026-03-09,100,100,100,100,100,${big}`,
          'X,2026-03-10,100,100,100,100,100,5.0'].join('\n'),
      },
    ]);
    const validation = byCategory(report, 'VALIDATION');
    // Only the 5.0 row is a parse failure (INDETERMINATE class).
    expect(validation.length).toBe(1);
    expect(validation[0]?.status).toBe('INDETERMINATE');
    expect(JSON.stringify(validation[0])).toContain('INVALID_NUMBER');
    // The 30-digit volume parses exactly as bigint (checked at the
    // parse API; no finding needs to quote it).
    const parsed = parsePricesCsv([PRICE_HEADER,
      `X,2026-03-09,100,100,100,100,100,${big}`].join('\n'), 'prices.csv');
    expect(parsed.rows[0]?.volume).toBe(BigInt(big));
  });
});

describe('R4 additional probes: file-unavailable split events and rowCount reconciliation', () => {
  it('Q24 split event check with prices unavailable: INDETERMINATE with file-level evidence, shape valid', async () => {
    const responses: WorkerResponse[] = [];
    const badBytes = new Uint8Array([0x58, 0x2c, 0xff, 0x0a]).buffer as ArrayBuffer;
    const request: WorkerRequest = {
      type: 'AUDIT',
      requestId: 'q24',
      config: DECLARED,
      files: [
        { role: 'prices', fileName: 'prices.csv', bytes: badBytes },
        { role: 'actions', fileName: 'actions.csv', bytes: bytes([ACTION_HEADER, 'X,2026-03-10,stock_split,,2,1'].join('\n')) },
      ],
    };
    await handleAuditRequest(request, (r) => responses.push(r));
    const result = responses.find((r) => r.type === 'RESULT');
    if (!result || result.type !== 'RESULT') throw new Error('expected RESULT');
    expect(validateAuditReportShape(result.report)).toEqual([]);
    expect(statuses(result.report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
    expect(JSON.stringify(byCategory(result.report, 'SPLIT', 'X')[0])).toContain('INVALID_UTF8');
  });

  it('Q25 manifest rowCount reconciles with parsed + dropped records (usable and rejected files)', async () => {
    // Usable mixed file: 2 valid, 1 parse-dropped, 1 blank line.
    const usable = parsePricesCsv([PRICE_HEADER,
      'X,2026-03-09,100,100,100,100,100,1',
      'X,2026-03-10,100,100,100,100,100,abc',
      '',
      'X,2026-03-11,100,100,100,100,100,1'].join('\n'), 'prices.csv');
    expect(usable.dataRowCount).toBe(usable.rows.length + usable.droppedRows.length);

    // Whole-file limit rejection (TOO_MANY_ROWS), fix-4 K-07
    // contract (was: rowCount always equals rows + droppedRows):
    // rowCount is the tokenizer-encountered record count, capped at
    // the limit plus one. The reconciliation is parsed + dropped +
    // encountered-but-unprocessed; here every encountered record is
    // unprocessed, so rowCount is the cap itself.
    const many = [PRICE_HEADER];
    for (let i = 0; i < 100005; i += 1) many.push('X,2026-03-09,100,100,100,100,100,1');
    const rejected = parsePricesCsv(many.join('\n'), 'prices.csv');
    expect(rejected.unavailableCode).toBe('TOO_MANY_ROWS');
    expect(rejected.rows).toEqual([]);
    expect(rejected.droppedRows).toEqual([]);
    expect(rejected.dataRowCount).toBe(LIMITS.maxPriceRows + 1);
    const encounteredUnprocessed = rejected.dataRowCount
      - rejected.rows.length - rejected.droppedRows.length;
    expect(encounteredUnprocessed).toBe(LIMITS.maxPriceRows + 1);
    expect(rejected.issues[0]?.message).toContain('counting stopped');
  });

  it('Q26 dropped split-typed action, symbol unreliable + date reliable: distribution and split both downgrade', async () => {
    const report = await runWorker('q26', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,stock_split,,2,1',
          'Y,2026-03-10,stock_split,,2,1',
          'Z,2026-04-10,stock_split,,2,1',
          'X,2026-03-10,cash_dividend,2,,',
          '"W"z,2026-03-10,stock_split,,3,1'].join('\n'),
      },
    ]);
    // The dropped split record may be X's (date in interval/window):
    // X distribution and X split downgrade; Z (April) untouched.
    expect(statuses(report, 'DISTRIBUTION', 'X')).toEqual(['INDETERMINATE']);
    expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
    expect(statuses(report, 'SPLIT', 'Z')).toEqual(['CONSISTENT']);
  });

  it('Q27 dropped intraday row, date reliable + symbol unreliable: cross-symbol same-date downgrade only', async () => {
    const report = await runWorker('q27', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-10,50,50,50,50,50,2',
          'Y,2026-03-10,50,50,50,50,50,2',
          'X,2026-03-11,50,50,50,50,50,2'].join('\n'),
      },
      {
        role: 'intraday', fileName: 'intraday.csv',
        text: [INTRA_HEADER,
          'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
          'Y,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
          'X,2026-03-11,2026-03-11T10:00:00Z,regular,50,50,50,50,2',
          '"W"z,2026-03-10,2026-03-10T11:00:00Z,regular,50,50,50,50,2'].join('\n'),
      },
    ]);
    const sessions = byCategory(report, 'SESSION');
    const key = (f: (typeof sessions)[number]) => `${f.symbol}@${f.eventDate}`;
    const byKey = new Map(sessions.map((f) => [key(f), f.status]));
    expect(byKey.get('X@2026-03-10')).toBe('INDETERMINATE');
    expect(byKey.get('Y@2026-03-10')).toBe('INDETERMINATE');
    expect(byKey.get('X@2026-03-11')).toBe('CONSISTENT');
  });
});

describe('R4 regression: downgrade direction preserved under M-09 cumulative break', () => {
  it('Q23 CONFIRMED distribution downgrades to SUSPECTED (not INDETERMINATE) with dropped price in interval', async () => {
    // Cash 2 on prevClose 100, adj factor jumps as if 4 paid:
    // double-count style mismatch -> CONFIRMED without dropped rows.
    const base = [PRICE_HEADER,
      'X,2026-03-09,100,100,100,100,100,1',
      'X,2026-03-10,100,100,100,100,104,1'].join('\n');
    const actions = [ACTION_HEADER, 'X,2026-03-10,cash_dividend,2,,'].join('\n');
    const clean = await runWorker('q23a', [
      { role: 'prices', fileName: 'prices.csv', text: base },
      { role: 'actions', fileName: 'actions.csv', text: actions },
    ]);
    expect(statuses(clean, 'DISTRIBUTION', 'X')).toEqual(['CONFIRMED_INCONSISTENCY']);

    const dropped = await runWorker('q23b', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,100,1',
          'X,2026-03-10,100,100,100,100,104,1',
          'X,2026-03-10,100,100,100,100,104,abc'].join('\n'),
      },
      { role: 'actions', fileName: 'actions.csv', text: actions },
    ]);
    expect(statuses(dropped, 'DISTRIBUTION', 'X')).toEqual(['SUSPECTED_ANOMALY']);
  });
});
