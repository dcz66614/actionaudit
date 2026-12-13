// T013 fix-6 regressions beyond the migrated R6 repro sets:
// joint-interval completeness edges, semantics-verifiability,
// other-date wording variants, and split off-date tier branches.
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_AUDIT_CONFIG,
  type AuditConfig, type AuditReport,
} from '../../src/core/types';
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

function bytes(text: string): ArrayBuffer {
  const encoded = new TextEncoder().encode(text);
  return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
}

async function runWorker(
  requestId: string,
  files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
  config: AuditConfig = DECLARED,
): Promise<AuditReport> {
  const responses: WorkerResponse[] = [];
  const request: WorkerRequest = {
    type: 'AUDIT',
    requestId,
    config,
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

const JOINT_PRICES = [PRICE_HEADER,
  'X,2026-03-09,100,100,100,100,100,1',
  'X,2026-03-12,50,50,50,50,50,2'].join('\n');

describe('fix6-1 J-02 joint completeness edges', () => {
  it('an unattributable cash row makes even a usable group amount-incomplete in INTERVAL_JOINT', async () => {
    const report = await runWorker('fix6-j02-unattr', [
      { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,',
          'X,2026-03-11,cash_dividend,3,,',
          'X,wrong,cash_dividend,5,,'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    const joint = finding.supportingEvidence
      .find((e) => e.formulaId === 'DIST.INTERVAL_JOINT')!;
    // The wrong-date row could belong to either group, so neither
    // group may present a numeric total.
    expect(joint.observed).toContain('2026-03-10: D=unknown');
    expect(joint.observed).toContain('2026-03-11: D=unknown');
    expect(joint.rowRefs.some((r) => r.file === 'actions:actions.csv' && r.row === 4)).toBe(true);
  });

  it('a complete joint interval still renders numeric per-event amounts', async () => {
    const report = await runWorker('fix6-j02-complete', [
      { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,',
          'X,2026-03-11,cash_dividend,3,,'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    const joint = finding.supportingEvidence
      .find((e) => e.formulaId === 'DIST.INTERVAL_JOINT')!;
    expect(joint.observed).toContain('2026-03-10: D=2');
    expect(joint.observed).toContain('2026-03-11: D=3');
    expect(joint.observed).not.toContain('unknown');
  });
});

describe('fix6-1 J-03 semantics verifiability', () => {
  const INCLUDES: AuditConfig = { ...DECLARED, dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS' };

  it('a dropped capital-gain amount leaves semantics unverifiable, never contradicted', async () => {
    const prices = [PRICE_HEADER,
      'X,2026-03-09,100,100,100,100,100,1',
      'X,2026-03-12,100,100,100,100,102,1'].join('\n');
    const report = await runWorker('fix6-j03-capgain-dropped', [
      { role: 'prices', fileName: 'prices.csv', text: prices },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-11,cash_dividend,2,,',
          'X,2026-03-11,capital_gain_distribution,bad,,'].join('\n'),
      },
    ], INCLUDES);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
    expect(finding.counterEvidence
      .some((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')).toBe(false);
    expect(finding.missingEvidence.join('\n')).toContain('cannot be verified');
  });
});

describe('fix6-2 J-01/J-05 wording variants', () => {
  it('symbol-unreliable cash row reliably dated the other date is disclosed by date, never as possibly involving this date', async () => {
    const report = await runWorker('fix6-j01-symunrel', [
      { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,mistyped,2,,',
          ',2026-03-11,cash_dividend,2,,'].join('\n'),
      },
    ]);
    const march10 = byCategory(report, 'DISTRIBUTION', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    const record = march10.supportingEvidence
      .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
    expect(record.explanation).toContain('2026-03-11');
    expect(record.explanation).not.toContain('may also involve 2026-03-10');
    expect(record.explanation).not.toContain('their symbol or date cannot be proven');
    expect(record.explanation).not.toContain('unreliable attribution');
  });

  it('certain branch scopes the unknown-type clause to its row identity', async () => {
    const report = await runWorker('fix6-j05-certain', [
      { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,bad,,',
          'X,2026-03-10,mistyped,2,,'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    const record = finding.supportingEvidence
      .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
    expect(record.explanation).toContain('Every cash distribution record for 2026-03-10 was dropped');
    expect(record.explanation).toContain('unknown type (actions:actions.csv:3)');
    expect(record.explanation).not.toContain('the dropped action row(s) cited have unknown type');
  });
});

describe('fix6-2 J-04 split off-date tier branches', () => {
  it('symbol-reliable type-unreliable off-date row yields absent with off-date disclosure', async () => {
    const report = await runWorker('fix6-j04-absent', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, 'X,2026-03-09,mistyped,2,,'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
    expect(finding.status).toBe('SUSPECTED_ANOMALY');
    const text = JSON.stringify(finding);
    expect(text).toContain('No corporate action record declares a split at this date');
    expect(text).toContain('2026-03-09');
    const offDate = finding.counterEvidence
      .find((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_UNKNOWN_ATTRIBUTION')!;
    expect(offDate.rowRefs).toEqual([{ file: 'actions:actions.csv', row: 2 }]);
    expect(offDate.explanation).toContain('unknown type');
  });

  it('event-date unattributable plus off-date unknown row: standard unknown with off-date disclosure', async () => {
    const report = await runWorker('fix6-j04-mixed', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          ',2026-03-10,stock_split,,2,1',
          'X,2026-03-09,mistyped,2,,'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
    const text = JSON.stringify(finding);
    expect(text).toContain('cannot be determined');
    expect(text).not.toContain('No corporate action record declares a split at this date');
    const offDate = finding.counterEvidence
      .find((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_UNKNOWN_ATTRIBUTION')!;
    expect(offDate.explanation).toContain('2026-03-09');
    expect(offDate.rowRefs).toEqual([{ file: 'actions:actions.csv', row: 3 }]);
    // The standard unknown claim is scoped to the event-date row.
    const unknown = finding.counterEvidence
      .find((e) => e.formulaId === 'SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN')!;
    expect(unknown.rowRefs).toEqual([{ file: 'actions:actions.csv', row: 2 }]);
  });

  it('certain off-date split plus symbol-unreliable off-date row keeps unknown tier and both disclosures', async () => {
    const report = await runWorker('fix6-j04-certain-plus-unknown', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-09,stock_split,,-2,1',
          ',2026-03-09,stock_split,,-3,1'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
    const text = JSON.stringify(finding);
    expect(finding.counterEvidence
      .some((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT')).toBe(true);
    expect(finding.counterEvidence
      .some((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_UNKNOWN_ATTRIBUTION')).toBe(true);
    expect(text).not.toContain('No corporate action record declares a split at this date');
    expect(text).not.toContain('may include a split record for this symbol');
    expect(finding.hypothesis).not.toContain('whether one exists cannot be determined');
    expect(text).toContain('cannot be determined');
  });
});
