// T013 fix-5 additional regressions: ruling branches the round-5
// repro set does not cover directly (L-01 off-date window wording
// and its interplay with the unknown tier, L-02 symbol-unreliable
// variant and joint-interval attribution, L-03 per-row file
// identity in distribution and session wording, L-05 not-provided
// versus usable-empty versus unavailable).
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_AUDIT_CONFIG,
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

describe('fix5-1 L-01 existence set separated from window set', () => {
  it('an off-date dropped split record is stated as window evidence, not as an event-date record', async () => {
    const report = await runWorker('fix5-l01-offdate', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, 'X,2026-03-09,stock_split,,-2,1'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
    const offDate = finding.counterEvidence
      .find((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT')!;
    expect(offDate.explanation).toContain(
      'A dropped split record dated 2026-03-09 (actions:actions.csv:2) falls in the judged window',
    );
    expect(offDate.explanation).toContain('whether it relates to this jump is unknown');
    expect(offDate.rowRefs).toEqual([{ file: 'actions:actions.csv', row: 2 }]);
    // The reliably off-date record excludes itself: the definite
    // no-record claim for 2026-03-10 remains provable.
    const text = JSON.stringify(finding);
    expect(text).toContain('No corporate action record declares a split at this date');
    expect(finding.hypothesis).not.toContain('provided but dropped');
  });

  it('an off-date record outside the window leaves the absent tier untouched', async () => {
    const report = await runWorker('fix5-l01-outside', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, 'X,2026-01-05,stock_split,,-2,1'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
    expect(finding.counterEvidence
      .some((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT')).toBe(false);
    expect(JSON.stringify(finding)).toContain('No corporate action record declares a split at this date');
  });

  it('same-date and off-date dropped split records are stated apart', async () => {
    const report = await runWorker('fix5-l01-both', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,stock_split,,-2,1',
          'X,2026-03-09,stock_split,,-3,1'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
    const droppedRecord = finding.counterEvidence
      .find((e) => e.formulaId === 'SPLIT.HYPOTHESIS.DROPPED_ACTION_RECORD')!;
    expect(droppedRecord.rowRefs).toEqual([{ file: 'actions:actions.csv', row: 2 }]);
    const offDate = finding.counterEvidence
      .find((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT')!;
    expect(offDate.rowRefs).toEqual([{ file: 'actions:actions.csv', row: 3 }]);
    expect(finding.hypothesis).toContain('provided but dropped');
  });

  it('an off-date record plus an unattributable row leaves existence undetermined', async () => {
    const report = await runWorker('fix5-l01-unknown', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-09,stock_split,,-2,1',
          ',2026-03-10,stock_split,,2,1'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
    const text = JSON.stringify(finding);
    expect(text).toContain('cannot be determined');
    expect(text).not.toContain('No corporate action record declares a split at this date');
    expect(finding.counterEvidence
      .some((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT')).toBe(true);
  });
});

describe('fix5-1 L-02 cash identity requires certain attribution', () => {
  const distPrices = [PRICE_HEADER,
    'X,2026-03-09,100,100,100,100,100,1',
    'X,2026-03-10,100,100,100,100,102,1'].join('\n');

  it('symbol-unreliable cash row cannot prove cash identity for the date', async () => {
    const report = await runWorker('fix5-l02-symbol', [
      { role: 'prices', fileName: 'prices.csv', text: distPrices },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,mistyped,2,,',
          ',2026-03-10,cash_dividend,2,,'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
    expect(finding.status).toBe('INDETERMINATE');
    const record = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
    expect(record.observed).toContain('amounts unknown');
    expect(record.explanation).not.toContain('cash distribution record for 2026-03-10 was dropped');
    expect(record.explanation).toContain('unreliable attribution');
    expect(record.explanation).toContain('cannot be determined');
  });

  it('a cash row certain only for another ex-date of the joint interval does not prove this date', async () => {
    const prices = [PRICE_HEADER,
      'X,2026-03-09,100,100,100,100,100,1',
      'X,2026-03-12,100,100,100,100,102,1'].join('\n');
    const report = await runWorker('fix5-l02-joint', [
      { role: 'prices', fileName: 'prices.csv', text: prices },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,mistyped,2,,',
          'X,2026-03-11,cash_dividend,bad,,'].join('\n'),
      },
    ]);
    const findings = byCategory(report, 'DISTRIBUTION', 'X');
    const march10 = findings.find((f) => f.eventDate === '2026-03-10')!;
    const march11 = findings.find((f) => f.eventDate === '2026-03-11')!;
    const record10 = march10.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
    expect(record10.explanation).not.toContain('Every cash distribution record for 2026-03-10 was dropped');
    expect(record10.explanation).toContain('cannot be determined');
    const record11 = march11.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
    expect(record11.explanation).toContain('Every cash distribution record for 2026-03-11 was dropped');
  });
});

describe('fix5-1 L-03 per-row file identity in coverage wording', () => {
  it('distribution interval wording carries file identities per row', async () => {
    const report = await runWorker('fix5-l03-dist', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,100,1',
          'X,2026-03-10,100,100,100,100,102,1'].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,bad,,',
          ',2026-03-10,cash_dividend,2,,'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
    const text = JSON.stringify(finding);
    expect(text).toContain('falls in the interval (actions:actions.csv:2)');
    expect(text).toContain('may fall in the interval (attribution unknown) (actions:actions.csv:3)');
    expect(text).toContain('at actions:actions.csv:2');
  });

  it('session dropped-row wording carries file identities per row', async () => {
    const report = await runWorker('fix5-l03-session', [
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
          'X,2026-03-10,2026-03-10T11:00:00Z,regular,50,50,50,50,abc',
          '"W"z,2026-03-10,2026-03-10T12:00:00Z,regular,50,50,50,50,2'].join('\n'),
      },
    ]);
    const session = byCategory(report, 'SESSION', 'X')[0]!;
    const text = JSON.stringify(session);
    expect(text).toContain('intraday:intraday.csv:3');
    expect(text).toContain('intraday:intraday.csv:4');
  });
});

describe('fix5-2 L-04 rowCount cap disclosure', () => {
  it('a header tokenizer error combined with overflow reports the full encountered count', () => {
    const rows = ['symbol,date,open,high,low,close,adj_close,"volume'];
    for (let i = 0; i < 100002; i += 1) rows.push('X,2026-03-09,100,100,100,100,100,1');
    const parsed = parsePricesCsv(rows.join('\n'), 'prices:prices.csv');
    expect(parsed.unavailableCode).toBe('PARSE_UNTERMINATED_QUOTE');
    // The header quote swallows every data line; all 100002 are
    // encountered data records, past the 100000 limit, uncapped.
    expect(parsed.dataRowCount).toBe(100002);
  });

  it('a row-limit rejection caps at limit+1 and limitations disclose the cap', async () => {
    const actionRows = [ACTION_HEADER];
    for (let i = 0; i < 10005; i += 1) actionRows.push('X,2026-03-10,cash_dividend,2,,');
    const report = await runWorker('fix5-l04-cap', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,100,1',
          'X,2026-03-10,100,100,100,100,102,1'].join('\n'),
      },
      { role: 'actions', fileName: 'actions.csv', text: actionRows.join('\n') },
    ]);
    const entry = report.inputManifest.find((candidate) => candidate.role === 'actions')!;
    expect(entry.rowCount).toBe(10001);
    const line = report.limitations.find((candidate) => candidate.includes('TOO_MANY_ROWS'))!;
    expect(line).toContain('capped at the row limit plus one');
    expect(line).toContain('true encountered record count may be higher');
  });

  it('a multi-layer rejection past the limit reports the full count and claims no cap', async () => {
    const actionRows = [ACTION_HEADER, ACTION_HEADER];
    for (let i = 0; i < 10003; i += 1) actionRows.push('X,2026-03-10,cash_dividend,2,,');
    const report = await runWorker('fix5-l04-multilayer', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,100,1',
          'X,2026-03-10,100,100,100,100,102,1'].join('\n'),
      },
      { role: 'actions', fileName: 'actions.csv', text: actionRows.join('\n') },
    ]);
    const entry = report.inputManifest.find((candidate) => candidate.role === 'actions')!;
    expect(entry.rowCount).toBe(10004);
    const line = report.limitations.find((candidate) => candidate.includes('MULTI_LAYER_HEADER'))!;
    expect(line).not.toContain('capped');
  });
});

describe('fix5-1 L-05 not-provided optional files', () => {
  it('no actions file: not-provided wording in hypothesis, evidence, and limitations', async () => {
    const report = await runWorker('fix5-l05-none', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
    expect(finding.hypothesis).toContain('no actions file was provided');
    expect(finding.hypothesis).toContain('cannot be determined');
    expect(report.limitations.some((line) => line.includes('No actions file was provided'))).toBe(true);
    expect(report.limitations.some((line) => line.includes('No intraday file was provided'))).toBe(true);
  });

  it('a provided usable empty actions file keeps the absent tier and no not-provided limitation', async () => {
    const report = await runWorker('fix5-l05-empty', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
      { role: 'actions', fileName: 'actions.csv', text: ACTION_HEADER },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
    expect(JSON.stringify(finding)).toContain('No corporate action record declares a split at this date');
    expect(finding.hypothesis).not.toContain('no actions file was provided');
    expect(report.limitations.some((line) => line.includes('No actions file was provided'))).toBe(false);
  });

  it('a provided but rejected actions file keeps the unavailable tier, not not-provided', async () => {
    const report = await runWorker('fix5-l05-unavailable', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, ACTION_HEADER, 'X,2026-03-10,cash_dividend,2,,'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
    expect(finding.hypothesis).toContain('the actions file is unavailable: MULTI_LAYER_HEADER');
    expect(finding.hypothesis).not.toContain('no actions file was provided');
    expect(report.limitations.some((line) => line.includes('No actions file was provided'))).toBe(false);
  });
});
