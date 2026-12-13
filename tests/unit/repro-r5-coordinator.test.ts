// T013 round 5: coordinator probes for the fix-4 alignment
// provability contract and five-tier record evidence. Assertions
// state spec-correct behaviour; a failing assertion reproduces a
// defect through the real Worker pipeline (or the parse API).
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_AUDIT_CONFIG,
  type AuditConfig, type AuditReport,
} from '../../src/core/types';
import { handleAuditRequest } from '../../src/worker/audit.worker';
import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
import { parsePricesCsv } from '../../src/io/csv';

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

describe('R5 coordinator: alignment provability matrix', () => {
  it('Q1 last-column quote, cells==header: prefix adopted, only X downgrades', async () => {
    const report = await runWorker('r5q1', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices(50, ['X,2026-03-10,50,50,50,50,50,"2']) },
      { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
    ]);
    expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
    expect(statuses(report, 'SPLIT', 'Y')).toEqual(['CONSISTENT']);
  });

  it('Q2 cells>header with quote in final present column: count unprovable, both downgrade', async () => {
    const report = await runWorker('r5q2', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices(50, ['X,2026-03-10,50,50,50,50,50,50,"2']) },
      { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
    ]);
    expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
    expect(statuses(report, 'SPLIT', 'Y')).toEqual(['INDETERMINATE']);
  });

  it('Q3 malformed trailing quote in volume only, cells==header: precise X downgrade', async () => {
    const report = await runWorker('r5q3', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices(50, ['X,2026-03-10,50,50,50,50,50,"2"junk']) },
      { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
    ]);
    expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
    expect(statuses(report, 'SPLIT', 'Y')).toEqual(['CONSISTENT']);
  });

  it('Q4 malformed symbol quote, reliable date outside windows: no downgrade', async () => {
    const report = await runWorker('r5q4', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices(50, ['"X"junk,2026-01-05,50,50,50,50,50,2']) },
      { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
    ]);
    expect(statuses(report, 'SPLIT', 'X')).toEqual(['CONSISTENT']);
    expect(statuses(report, 'SPLIT', 'Y')).toEqual(['CONSISTENT']);
  });

  it('Q4b malformed symbol quote, reliable date inside windows: cross-symbol downgrade', async () => {
    const report = await runWorker('r5q4b', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices(50, ['"X"junk,2026-03-10,50,50,50,50,50,2']) },
      { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
    ]);
    expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
    expect(statuses(report, 'SPLIT', 'Y')).toEqual(['INDETERMINATE']);
  });

  it('Q11 permuted header, quote in symbol column (last): symbol unreliable, date scopes cross-symbol', async () => {
    const header = 'volume,date,open,high,low,close,adj_close,symbol';
    const rows = [header];
    for (const s of ['X', 'Y']) {
      rows.push(
        `1,2026-03-03,100,100,100,100,100,${s}`,
        `1,2026-03-04,100,100,100,100,100,${s}`,
        `1,2026-03-05,100,100,100,100,100,${s}`,
        `1,2026-03-06,100,100,100,100,100,${s}`,
        `1,2026-03-09,100,100,100,100,100,${s}`,
        `2,2026-03-10,50,50,50,50,50,${s}`,
        `2,2026-03-11,50,50,50,50,50,${s}`,
        `2,2026-03-12,50,50,50,50,50,${s}`,
        `2,2026-03-13,50,50,50,50,50,${s}`,
        `2,2026-03-16,50,50,50,50,50,${s}`,
      );
    }
    rows.push('2,2026-03-10,50,50,50,50,50,"X');
    const report = await runWorker('r5q11', [
      { role: 'prices', fileName: 'prices.csv', text: rows.join('\n') },
      { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
    ]);
    expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
    expect(statuses(report, 'SPLIT', 'Y')).toEqual(['INDETERMINATE']);
  });

  it('Q12 properly quoted symbol + last-column quote: symbol reliable, X only', async () => {
    const report = await runWorker('r5q12', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices(50, ['"X",2026-03-10,50,50,50,50,50,"2']) },
      { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
    ]);
    expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
    expect(statuses(report, 'SPLIT', 'Y')).toEqual(['CONSISTENT']);
  });

  it('Q17 precise last-column-quote row downgrades CONFIRMED to SUSPECTED for X only', async () => {
    const report = await runWorker('r5q17', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices(100, ['X,2026-03-10,50,50,50,50,50,"2']) },
      { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
    ]);
    expect(statuses(report, 'SPLIT', 'X')).toEqual(['SUSPECTED_ANOMALY']);
    expect(statuses(report, 'SPLIT', 'Y')).toEqual(['CONFIRMED_INCONSISTENCY']);
  });

  it('Q18 session: last-column quote intraday row scoped to its session date and symbol', async () => {
    const report = await runWorker('r5q18', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices(50) },
      { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
      {
        role: 'intraday', fileName: 'intraday.csv',
        text: [INTRA_HEADER,
          'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
          'Y,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
          'X,2026-03-10,2026-03-10T11:00:00Z,regular,50,50,50,50,"2'].join('\n'),
      },
    ]);
    expect(statuses(report, 'SESSION', 'X')).toEqual(['INDETERMINATE']);
    expect(statuses(report, 'SESSION', 'Y')).toEqual(['CONSISTENT']);
  });
});

describe('R5 coordinator: five-tier evidence', () => {
  const jumpPrices = (extra: string[] = []) => splitPrices(50, extra);
  const jumpActions = (rows: string[]) => [ACTION_HEADER, ...rows].join('\n');

  it('Q5 dropped tier with an additional unknown row: definite no-record text absent', async () => {
    const report = await runWorker('r5q5', [
      { role: 'prices', fileName: 'prices.csv', text: jumpPrices() },
      {
        role: 'actions', fileName: 'actions.csv',
        text: jumpActions(['X,2026-03-10,stock_split,,-2,1', ',2026-03-10,stock_split,,2,1']),
      },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
    const allText = JSON.stringify(finding);
    expect(allText).not.toContain('No corporate action record declares a split at this date');
    expect(allText).not.toContain('is missing');
    expect(finding.hypothesis).toContain('provided but dropped');
  });

  it('Q6 unknown tier, symbol reliable + date unreliable split row: existence undetermined', async () => {
    const report = await runWorker('r5q6', [
      { role: 'prices', fileName: 'prices.csv', text: jumpPrices() },
      {
        role: 'actions', fileName: 'actions.csv',
        text: jumpActions(['X,2026-02-30,stock_split,,2,1']),
      },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
    const allText = JSON.stringify(finding);
    expect(allText).not.toContain('No corporate action record declares a split at this date');
    expect(allText).toContain('cannot be determined');
  });

  it('Q13 synthetic group, mistyped type only: amounts unknown, no cash identity claim', async () => {
    const report = await runWorker('r5q13', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,100,1',
          'X,2026-03-10,100,100,100,100,102,1'].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, 'X,2026-03-10,mistyped,2,,'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
    expect(finding.status).toBe('INDETERMINATE');
    expect(finding.hypothesis).toContain('amounts unknown');
    const record = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
    expect(record.observed).toContain('amounts unknown');
    expect(record.explanation).not.toContain('Every cash distribution record');
    expect(record.explanation).toContain('cannot be determined');
  });

  it('Q7 synthetic mixed: certain cash dropped + unattributable cash dropped', async () => {
    const report = await runWorker('r5q7', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,100,1',
          'X,2026-03-10,100,100,100,100,102,1'].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,,,',
          'X,2026-02-30,cash_dividend,2,,'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
    expect(finding.status).toBe('INDETERMINATE');
    const record = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
    expect(record.observed).toContain('amounts unknown');
    // The certain row proves a cash record for 2026-03-10; the
    // unattributable row (invalid date) must not be described as a
    // record for that date.
    expect(record.explanation).toContain('Every cash distribution record for 2026-03-10 was dropped');
  });
});

describe('R5 coordinator: evidence precision edges', () => {
  it('Q7b synthetic branch-1 references must not present an unattributable row as a record for the ex-date', async () => {
    const report = await runWorker('r5q7b', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,100,1',
          'X,2026-03-10,100,100,100,100,102,1'].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,,,',
          'X,2026-02-30,cash_dividend,2,,'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
    const record = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
    // Row 3 has an invalid date: it may belong to any interval. The
    // branch-1 text claims every cash record "for 2026-03-10" was
    // dropped and that the references cite those records; citing
    // row 3 under that claim overstates what the input proves.
    const citesRow3 = record.rowRefs.some((r) => r.file === 'actions:actions.csv' && r.row === 3);
    const qualifies = record.explanation.includes('attribution unknown')
      || record.explanation.includes('may also');
    expect(citesRow3 && !qualifies).toBe(false);
  });

  it('Q8 mixed coverage row lists must distinguish files when row numbers collide', async () => {
    const priceRows = [PRICE_HEADER];
    for (const s of ['X', 'Y']) {
      priceRows.push(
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
    // Physical line 22: certain dropped price row for X in-window.
    priceRows.push('X,2026-03-10,50,50,50,50,50,notanumber');
    const actionRows = [ACTION_HEADER, 'X,2026-03-10,stock_split,,2,1', 'Y,2026-03-10,stock_split,,2,1'];
    for (let i = 0; i < 18; i += 1) actionRows.push(`Z${i},2026-01-05,cash_dividend,1,,`);
    // Physical line 22: possible dropped action row (symbol empty).
    actionRows.push(',2026-03-10,stock_split,,2,1');
    const report = await runWorker('r5q8', [
      { role: 'prices', fileName: 'prices.csv', text: priceRows.join('\n') },
      { role: 'actions', fileName: 'actions.csv', text: actionRows.join('\n') },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
    const droppedEvidence = finding.counterEvidence.find((e) => e.formulaId === 'SPLIT.DROPPED_ROWS')!;
    // Both groups cite "row 22" (different files). The text must
    // keep the two row-22 references distinguishable.
    expect(droppedEvidence.explanation).toContain('fall in the judged window');
    expect(droppedEvidence.explanation).toContain('may fall in the judged window');
    const mentionsFiles = droppedEvidence.explanation.includes('prices:prices.csv')
      || droppedEvidence.explanation.includes('actions:actions.csv');
    expect(mentionsFiles).toBe(true);
  });
});

describe('R5 coordinator: rowCount reconciliation', () => {
  it('Q14 usable file with swallowed lines: rowCount == parsed + dropped', () => {
    const text = [PRICE_HEADER,
      'X,2026-03-09,100,100,100,100,100,1',
      'X,2026-03-10,50,50,50,50,50,"2',
      'X,2026-03-11,50,50,50,50,50,2',
      'X,2026-03-12,50,50,50,50,50,2'].join('\n');
    const parsed = parsePricesCsv(text, 'prices:prices.csv');
    expect(parsed.dataRowCount).toBe(parsed.rows.length + parsed.droppedRows.length);
    expect(parsed.dataRowCount).toBe(4);
  });

  it('Q9 multi-layer rejection beyond the row limit: encountered count is not silently capped', () => {
    const rows = [PRICE_HEADER, 'symbol,date,open,high,low,close,adj_close,volume'];
    for (let i = 0; i < 100001; i += 1) rows.push('X,2026-03-09,100,100,100,100,100,1');
    const parsed = parsePricesCsv(rows.join('\n'), 'prices:prices.csv');
    expect(parsed.unavailableCode).toBe('MULTI_LAYER_HEADER');
    // Contract (types.ts / DATA_DICTIONARY): only a row-limit
    // rejection caps the encountered count at limit+1. A
    // multi-layer rejection must report every encountered record,
    // or state the cap; 100002 records were encountered.
    expect(parsed.dataRowCount).toBe(100002);
  });
});
