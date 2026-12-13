// T013 round 6: coordinator probes on fix-5 evidence proof
// precision, constructed independently of the round-6 Astra
// output. Assertions state spec-correct behaviour; a failing
// assertion reproduces a defect through the real Worker pipeline
// (or the parse / core API).
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_AUDIT_CONFIG,
  type AuditConfig, type AuditInput, type AuditReport,
} from '../../src/core/types';
import { runAudit } from '../../src/core/audit';
import { serializeReport } from '../../src/io/export';
import { parseActionsCsv, parsePricesCsv } from '../../src/io/csv';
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

function splitPrices(): string {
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
  return rows.join('\n');
}

describe('R6-Q1 merged two-day jump with dropped split record at the second leg', () => {
  it('a split record dated at leg 2 must not be dismissed as unrelated to the combined jump', async () => {
    // Combined 4:1 move over two legs (100 -> 50 -> 25). The only
    // split record is dropped and dated at the second leg date.
    const rows = [PRICE_HEADER];
    for (const s of ['X']) {
      rows.push(
        `${s},2026-03-03,100,100,100,100,100,1`,
        `${s},2026-03-04,100,100,100,100,100,1`,
        `${s},2026-03-05,100,100,100,100,100,1`,
        `${s},2026-03-06,100,100,100,100,100,1`,
        `${s},2026-03-09,100,100,100,100,100,1`,
        `${s},2026-03-10,50,50,50,50,50,2`,
        `${s},2026-03-11,25,25,25,25,25,4`,
        `${s},2026-03-12,25,25,25,25,25,4`,
        `${s},2026-03-13,25,25,25,25,25,4`,
        `${s},2026-03-16,25,25,25,25,25,4`,
        `${s},2026-03-17,25,25,25,25,25,4`,
      );
    }
    const report = await runWorker('r6-q1', [
      { role: 'prices', fileName: 'prices.csv', text: rows.join('\n') },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, 'X,2026-03-11,stock_split,,-2,1'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
    expect(finding.status).toBe('SUSPECTED_ANOMALY');
    expect(finding.eventDate).toBe('2026-03-10');
    // The dropped split record is dated at the second leg of this
    // merged hypothesis. The absent-tier claim is scoped to the
    // event date (2026-03-10) and stays provable, but the leg-2
    // record must be disclosed as window evidence with its date,
    // and the missing-evidence list must carry the off-date
    // qualification next to any "record is missing" statement.
    const offDate = finding.counterEvidence
      .find((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT')!;
    expect(offDate.explanation).toContain('dated 2026-03-11');
    expect(offDate.rowRefs).toEqual([{ file: 'actions:actions.csv', row: 2 }]);
    const missing = finding.missingEvidence.join('\n');
    expect(missing).toContain('A usable split record dated 2026-03-10 would be needed');
    // No statement may claim the leg-2 record proves a split
    // record at the event date.
    expect(JSON.stringify(finding))
      .not.toContain('declares a split at this date, but it was dropped');
  });
});

describe('R6-Q2 joint interval: other-date certain cash row wording', () => {
  it('a reliably other-dated cash row must not be described as unprovable attribution', async () => {
    const prices = [PRICE_HEADER,
      'X,2026-03-09,100,100,100,100,100,1',
      'X,2026-03-12,100,100,100,100,102,1'].join('\n');
    const report = await runWorker('r6-q2', [
      { role: 'prices', fileName: 'prices.csv', text: prices },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,mistyped,2,,',
          'X,2026-03-11,cash_dividend,bad,,'].join('\n'),
      },
    ]);
    const march10 = byCategory(report, 'DISTRIBUTION', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    const record = march10.supportingEvidence
      .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
    expect(record.explanation).not.toContain('Every cash distribution record for 2026-03-10 was dropped');
    expect(record.explanation).toContain('cannot be determined');
    // The 2026-03-11 cash row is reliably attributed (symbol X,
    // date 2026-03-11): its attribution CAN be proven, and it is
    // proven not to be a 2026-03-10 record. The 2026-03-10
    // explanation must not claim its symbol or date cannot be
    // proven, nor that it may involve 2026-03-10.
    expect(record.explanation).not.toContain('their symbol or date cannot be proven');
    expect(record.explanation).not.toContain('may also involve 2026-03-10');
  });

  it('certain branch: an other-date certain cash row must not be said to possibly involve this date', async () => {
    const prices = [PRICE_HEADER,
      'X,2026-03-09,100,100,100,100,100,1',
      'X,2026-03-12,100,100,100,100,102,1'].join('\n');
    const report = await runWorker('r6-q2b', [
      { role: 'prices', fileName: 'prices.csv', text: prices },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,bad,,',
          'X,2026-03-11,cash_dividend,bad,,'].join('\n'),
      },
    ]);
    const march10 = byCategory(report, 'DISTRIBUTION', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    const record = march10.supportingEvidence
      .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
    expect(record.explanation).toContain('Every cash distribution record for 2026-03-10 was dropped');
    // The 2026-03-11 row is proven to belong to 2026-03-11; it
    // cannot "also involve" 2026-03-10, and its belonging is not
    // unknown.
    expect(record.explanation).not.toContain('may also involve 2026-03-10');
    expect(record.explanation).not.toContain('attribution unknown');
    const missing = march10.missingEvidence.join('\n');
    expect(missing).not.toContain('attribution unknown belong to this symbol and date is unknown');
  });
});

describe('R6-Q3 off-date split row with unreliable symbol', () => {
  it('symbol-unreliable off-date split row forces unknown, never absent or off-date certainty', async () => {
    const report = await runWorker('r6-q3', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, ',2026-03-09,stock_split,,-2,1'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
    const text = JSON.stringify(finding);
    expect(text).toContain('cannot be determined');
    expect(text).not.toContain('No corporate action record declares a split at this date');
    expect(text).not.toContain('declares a split at this date, but it was dropped');
    // The off-date sentence asserts a reliably dated record for
    // this symbol; with the symbol unreliable it must not appear.
    expect(finding.counterEvidence
      .some((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT')).toBe(false);
  });
});

describe('R6-Q4 off-date split row for another symbol', () => {
  it('a reliably other-symbol split row does not touch the absent tier', async () => {
    const report = await runWorker('r6-q4', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, 'Z,2026-03-09,stock_split,,-2,1'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
    const text = JSON.stringify(finding);
    expect(text).toContain('No corporate action record declares a split at this date');
    expect(finding.counterEvidence
      .some((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT')).toBe(false);
  });
});

describe('R6-Q5 ragged split row at the event date', () => {
  it('a ragged split-typed row at the event date proves neither existence nor absence', async () => {
    const report = await runWorker('r6-q5', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
      {
        role: 'actions', fileName: 'actions.csv',
        // Five cells against a six-column header: alignment
        // unprovable, every attribution field unreliable.
        text: [ACTION_HEADER, 'X,2026-03-10,stock_split,,-2'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
    const text = JSON.stringify(finding);
    expect(text).toContain('cannot be determined');
    expect(text).not.toContain('declares a split at this date, but it was dropped');
    expect(text).not.toContain('No corporate action record declares a split at this date');
  });
});

describe('R6-Q6 off-date split record at window boundaries', () => {
  it('records dated at the first pre-window date and last post-window date are off-date evidence', async () => {
    const report = await runWorker('r6-q6a', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-03,stock_split,,-2,1',
          'X,2026-03-16,stock_split,,-3,1'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
    const offDate = finding.counterEvidence
      .find((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT')!;
    expect(offDate.rowRefs).toEqual([
      { file: 'actions:actions.csv', row: 2 },
      { file: 'actions:actions.csv', row: 3 },
    ]);
    expect(offDate.explanation).toContain('dated 2026-03-03');
    expect(offDate.explanation).toContain('dated 2026-03-16');
  });

  it('a record dated one day before the full pre-window is outside and silent', async () => {
    const report = await runWorker('r6-q6b', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, 'X,2026-03-02,stock_split,,-2,1'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
    expect(finding.counterEvidence
      .some((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT')).toBe(false);
    expect(JSON.stringify(finding)).toContain('No corporate action record declares a split at this date');
  });
});

describe('R6-Q7 session wording with cross-file row-number collision', () => {
  it('prices row 6 and intraday row 6 stay distinguishable in session evidence', async () => {
    const priceRows = [PRICE_HEADER,
      'X,2026-03-03,100,100,100,100,100,1',
      'X,2026-03-04,100,100,100,100,100,1',
      'X,2026-03-05,100,100,100,100,100,1',
      'X,2026-03-06,100,100,100,100,100,1',
      'X,2026-03-10,50,50,50,50,50,bad',
      'X,2026-03-11,50,50,50,50,50,2'];
    const intraRows = [INTRA_HEADER,
      'Z1,2026-03-10,2026-03-10T09:00:00Z,regular,50,50,50,50,2',
      'Z2,2026-03-10,2026-03-10T09:30:00Z,regular,50,50,50,50,2',
      'Z3,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
      'Z4,2026-03-10,2026-03-10T10:30:00Z,regular,50,50,50,50,2',
      ',2026-03-10,2026-03-10T11:00:00Z,regular,50,50,50,50,2',
      'X,2026-03-10,2026-03-10T12:00:00Z,regular,50,50,50,50,2'];
    const report = await runWorker('r6-q7', [
      { role: 'prices', fileName: 'p', text: priceRows.join('\n') },
      { role: 'intraday', fileName: 'i', text: intraRows.join('\n') },
    ]);
    const session = byCategory(report, 'SESSION', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    const text = JSON.stringify(session);
    expect(text).toContain('prices:p:6');
    expect(text).toContain('intraday:i:6');
    expect(text).not.toContain('(row 6)');
  });
});

describe('R6-Q8 usable cash record plus attribution-unreliable dropped cash row', () => {
  it('amounts are labelled usable-only and the dropped row is not asserted as a record for the date', async () => {
    const report = await runWorker('r6-q8', [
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
          'X,wrong,cash_dividend,5,,'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
    const record = finding.supportingEvidence
      .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
    expect(record.observed).toContain('cashDividend=2');
    expect(record.observed).toContain('usable records only');
    expect(record.explanation).not.toContain('cash distribution record for 2026-03-10 was dropped');
    expect(finding.status).toBe('INDETERMINATE');
  });
});

describe('R6-Q9 usable split record plus same-date dropped split record', () => {
  it('the recorded check is downgraded and cites the dropped row with its identity', async () => {
    const report = await runWorker('r6-q9', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,stock_split,,2,1',
          'X,2026-03-10,stock_split,,-3,1'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
    expect(finding.status).toBe('INDETERMINATE');
    const text = JSON.stringify(finding);
    expect(text).toContain('actions:actions.csv:3');
    expect(text).not.toContain('No corporate action record declares a split at this date');
  });
});

describe('R6-Q10 header structure rejection and the row limit', () => {
  it('under the limit: a missing required column reports the structure code and the full count', () => {
    const rows = ['symbol,ex_date,cash_amount,split_num,split_den'];
    for (let i = 0; i < 5; i += 1) rows.push('X,2026-03-10,2,,');
    const parsed = parseActionsCsv(rows.join('\n'), 'actions:a');
    expect(parsed.unavailableCode).toBeDefined();
    expect(parsed.unavailableCode).not.toBe('TOO_MANY_ROWS');
    expect(parsed.dataRowCount).toBe(5);
  });

  it('past the limit: the limit rejection fires first; its cap must be disclosed', async () => {
    // Observed precedence (csv.ts): tokenizer header errors and
    // MULTI_LAYER_HEADER are judged before the row limit, header
    // structure after it. A structure-invalid file past the limit
    // is therefore rejected as TOO_MANY_ROWS with a capped,
    // disclosed count; the structure defect is not separately
    // reported. The L-04 contract (no silent truncation) is met
    // via disclosure; this probe pins that contract.
    const rows = ['symbol,ex_date,cash_amount,split_num,split_den'];
    for (let i = 0; i < 10005; i += 1) rows.push('X,2026-03-10,2,,');
    const parsed = parseActionsCsv(rows.join('\n'), 'actions:a');
    expect(parsed.unavailableCode).toBe('TOO_MANY_ROWS');
    expect(parsed.dataRowCount).toBe(10001);
    const report = await runWorker('r6-q10', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,100,1',
          'X,2026-03-10,100,100,100,100,102,1'].join('\n'),
      },
      { role: 'actions', fileName: 'a', text: rows.join('\n') },
    ]);
    const line = report.limitations.find((candidate) => candidate.includes('actions:a'))!;
    expect(line).toContain('capped at the row limit plus one');
    expect(line).toContain('true encountered record count may be higher');
  });
});

describe('R6-Q11 normal-file rowCount reconciliation', () => {
  it('parsed + dropped equals the manifest rowCount, blank lines excluded', () => {
    const text = [PRICE_HEADER,
      'X,2026-03-09,100,100,100,100,100,1',
      '',
      'X,2026-03-10,100,100,100,100,100,bad',
      '   ',
      'X,2026-03-11,100,100,100,100,100,1',
      'X,2026-03-12,100,100,100,100,100,1'].join('\n');
    const parsed = parsePricesCsv(text, 'prices:prices.csv');
    expect(parsed.dataRowCount).toBe(4);
    expect(parsed.rows.length + parsed.droppedRows.length).toBe(4);
  });
});

describe('R6-Q12 determinism with fix-5 evidence text', () => {
  it('two runs over the same rich input serialize byte-identically', async () => {
    const files = [
      { role: 'prices' as const, fileName: 'prices.csv', text: splitPrices() },
      {
        role: 'actions' as const, fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-09,stock_split,,-2,1',
          'X,2026-03-10,mistyped,2,,',
          'X,wrong,cash_dividend,5,,',
          ',2026-03-10,stock_split,,2,1'].join('\n'),
      },
    ];
    const normalize = (report: AuditReport): string =>
      serializeReport(report).replace(/"created_at": "[^"]*"/, '"created_at": "FIXED"');
    const first = normalize(await runWorker('r6-q12a', files));
    const second = normalize(await runWorker('r6-q12b', files));
    expect(second).toBe(first);
    // The rich input really exercises fix-5 text.
    expect(first).toContain('OFF_DATE_DROPPED_SPLIT');
    expect(first).toContain('actions:actions.csv:2');
  });

  it('core runAudit with an injected clock is byte-identical across runs', () => {
    const input: AuditInput = {
      prices: [],
      actions: [],
      intraday: [],
      manifest: [],
      droppedActions: [
        {
          role: 'actions', file: 'actions:actions.csv', row: 3, code: 'INVALID_SPLIT_RATIO',
          symbol: 'X', exDate: '2026-03-09', actionType: 'stock_split',
          reliableSymbol: true, reliableDate: true, reliableActionType: true,
        },
        {
          role: 'actions', file: 'actions:actions.csv', row: 2, code: 'INVALID_CASH_AMOUNT',
          symbol: 'X', exDate: '2026-03-11', actionType: 'cash_dividend',
          reliableSymbol: true, reliableDate: true, reliableActionType: true,
        },
      ],
    };
    const first = serializeReport(runAudit(input, DECLARED, [], { createdAt: '2026-12-13T00:00:00.000Z' }));
    const second = serializeReport(runAudit(input, DECLARED, [], { createdAt: '2026-12-13T00:00:00.000Z' }));
    expect(second).toBe(first);
  });
});
