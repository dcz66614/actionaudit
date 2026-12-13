// T013 round 5: coordinator reproductions of Astra findings
// L-01..L-05 (evidence/review/astra_final_round5.md). Assertions
// state spec-correct behaviour; a failing assertion reproduces the
// defect through the real Worker pipeline (or the parse API).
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

describe('L-01 window-scoped dropped split record stated as event-date record', () => {
  it('a dropped split record dated 2026-03-09 must not prove a record at 2026-03-10', async () => {
    const report = await runWorker('l01', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices(50) },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, 'X,2026-03-09,stock_split,,-2,1'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
    expect(finding.status).toBe('SUSPECTED_ANOMALY');
    const allText = JSON.stringify(finding);
    // The only dropped split record is dated 2026-03-09; existence
    // at 2026-03-10 must not be stated as provided-but-dropped.
    expect(allText).not.toContain('declares a split at this date, but it was dropped');
    expect(finding.hypothesis).not.toContain('provided but dropped');
  });
});

describe('L-02 type-reliable but attribution-unreliable cash row proves date cash identity', () => {
  const distPrices = [PRICE_HEADER,
    'X,2026-03-09,100,100,100,100,100,1',
    'X,2026-03-10,100,100,100,100,102,1'].join('\n');

  it('A: mistyped certain row + wrong-date cash row must not assert cash records for the ex-date', async () => {
    const report = await runWorker('l02a', [
      { role: 'prices', fileName: 'prices.csv', text: distPrices },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,mistyped,2,,',
          'X,wrong,cash_dividend,2,,'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
    expect(finding.status).toBe('INDETERMINATE');
    const record = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
    // No row proves cash-type at 2026-03-10 simultaneously.
    expect(record.explanation).not.toContain('cash distribution record for 2026-03-10 was dropped');
    expect(record.explanation).toContain('cannot be determined');
  });

  it('B: certain cash dropped + wrong-date cash row must not cite the latter as a record for the ex-date', async () => {
    const report = await runWorker('l02b', [
      { role: 'prices', fileName: 'prices.csv', text: distPrices },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,bad,,',
          'X,wrong,cash_dividend,2,,'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
    const record = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
    const citesRow3 = record.rowRefs.some((r) => r.file === 'actions:actions.csv' && r.row === 3);
    const qualifies = record.explanation.includes('attribution unknown')
      || record.explanation.includes('may also');
    expect(citesRow3 && !qualifies).toBe(false);
  });
});

describe('L-03 cross-file same row number in mixed coverage wording', () => {
  it('row lists must distinguish files when physical row numbers collide', async () => {
    const priceRows = [PRICE_HEADER,
      'X,2026-03-03,100,100,100,100,100,1',
      'X,2026-03-04,100,100,100,100,100,1',
      'X,2026-03-05,100,100,100,100,100,1',
      'X,2026-03-06,100,100,100,100,100,1',
      'X,2026-03-10,50,50,50,50,50,bad',
      'X,2026-03-11,50,50,50,50,50,2',
      'X,2026-03-12,50,50,50,50,50,2',
      'X,2026-03-13,50,50,50,50,50,2',
      'X,2026-03-16,50,50,50,50,50,2',
      'Y,2026-03-03,100,100,100,100,100,1',
      'Y,2026-03-04,100,100,100,100,100,1',
      'Y,2026-03-05,100,100,100,100,100,1',
      'Y,2026-03-06,100,100,100,100,100,1',
      'Y,2026-03-09,100,100,100,100,100,1',
      'Y,2026-03-10,50,50,50,50,50,2',
      'Y,2026-03-11,50,50,50,50,50,2',
      'Y,2026-03-12,50,50,50,50,50,2',
      'Y,2026-03-13,50,50,50,50,50,2',
      'Y,2026-03-16,50,50,50,50,50,2'];
    const actionRows = [ACTION_HEADER,
      'Z1,2026-01-05,cash_dividend,1,,',
      'Z2,2026-01-05,cash_dividend,1,,',
      'Z3,2026-01-05,cash_dividend,1,,',
      'Z4,2026-01-05,cash_dividend,1,,',
      ',2026-03-10,stock_split,,2,1',
      'X,2026-03-10,stock_split,,2,1',
      'Y,2026-03-10,stock_split,,2,1'];
    const report = await runWorker('l03', [
      { role: 'prices', fileName: 'p', text: priceRows.join('\n') },
      { role: 'actions', fileName: 'a', text: actionRows.join('\n') },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
    const droppedEvidence = finding.counterEvidence.find((e) => e.formulaId === 'SPLIT.DROPPED_ROWS')!;
    expect(droppedEvidence.explanation).toContain('fall in the judged window');
    expect(droppedEvidence.explanation).toContain('may fall in the judged window');
    const mentionsFiles = droppedEvidence.explanation.includes('prices:p')
      || droppedEvidence.explanation.includes('actions:a');
    expect(mentionsFiles).toBe(true);
  });
});

describe('L-04 header rejection combined with row-limit overflow caps count silently', () => {
  it('multi-layer actions beyond the limit must report all encountered records or disclose the cap', () => {
    const rows = [ACTION_HEADER, ACTION_HEADER];
    for (let i = 0; i < 10003; i += 1) rows.push('X,2026-03-10,cash_dividend,2,,');
    const parsed = parseActionsCsv(rows.join('\n'), 'actions:a');
    expect(parsed.unavailableCode).toBe('MULTI_LAYER_HEADER');
    // 10004 data records encountered (the duplicate header line
    // plus 10003 cash records; the header itself is excluded by
    // the rowCount contract, matching coordinator Q9's count).
    // Only a row-limit rejection may cap at limit+1, with
    // disclosure; the pre-fix capped value was 10001.
    // (Fix-5 migration note: the round-5 original asserted 10005,
    // counting the header line as a data record; corrected to the
    // contract count without weakening the defect assertion.)
    expect(parsed.dataRowCount).toBe(10004);
  });
});

describe('L-05 actions file not provided stated as definite no-record', () => {
  it('no actions file must not produce the absent-tier definite wording', async () => {
    const report = await runWorker('l05', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices(50) },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
    expect(finding.status).toBe('SUSPECTED_ANOMALY');
    const allText = JSON.stringify(finding);
    expect(allText).not.toContain('No corporate action record declares a split at this date');
    expect(allText).not.toContain('is missing');
  });
});
