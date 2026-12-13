// T013 round 7: coordinator probes for same-finding evidence
// mutual-exclusion (fix-6 ruling: evidence inherits the main
// computation's per-ex-date constraints). Assertions state
// spec-correct behaviour; a failing assertion reproduces a defect
// through the real Worker pipeline.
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

const JOINT_PRICES = [PRICE_HEADER,
  'X,2026-03-09,100,100,100,100,100,1',
  'X,2026-03-12,50,50,50,50,50,2'].join('\n');

function allText(finding: AuditReport['findings'][number]): string {
  return [
    finding.hypothesis,
    ...finding.supportingEvidence.map((e) => `${e.observed} ${e.explanation}`),
    ...finding.counterEvidence.map((e) => `${e.observed} ${e.explanation}`),
    ...finding.missingEvidence,
  ].join('\n');
}

describe('R7 coordinator probes: complete-group qualifiers', () => {
  it('R7-C1 joint: complete 03-10 group is not described as possibly incomplete', async () => {
    const report = await runWorker('r7-c1', [
      { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,',
          'X,2026-03-11,cash_dividend,bad,,'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    // Control: INTERVAL_JOINT treats 03-10 as complete, 03-11 unknown.
    const joint = finding.supportingEvidence
      .find((e) => e.formulaId === 'DIST.INTERVAL_JOINT')!;
    expect(joint.observed).toContain('2026-03-10: D=2');
    expect(joint.observed).toContain('2026-03-11: D=unknown');
    expect(finding.status).toBe('INDETERMINATE');
    // Spec-correct: the only dropped row is proven to belong to
    // 2026-03-11, so no evidence may imply 03-10 amounts may grow.
    const record = finding.supportingEvidence
      .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
    expect(record.observed).not.toContain('dropped rows may add unknown amounts');
    expect(record.explanation).not.toContain('dropped rows may add unknown amounts');
    expect(finding.missingEvidence.join('\n'))
      .not.toContain('any cash distribution amount for 2026-03-10 beyond the usable records is unknown');
    expect(finding.hypothesis)
      .not.toContain('usable records only (dropped rows may add unknown amounts)');
  });

  it('R7-C2 single group: symbol-unreliable other-date row does not make ex-date amount unknown', async () => {
    const report = await runWorker('r7-c2', [
      { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,',
          ',2026-03-11,cash_dividend,bad,,'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    // Control: interval cannot be judged (row may be X's 03-11 cash).
    expect(finding.status).toBe('INDETERMINATE');
    expect(allText(finding)).toContain('are not records for 2026-03-10');
    // Spec-correct: the row is reliably dated 03-11, so the 03-10
    // amount beyond usable records is known to be none.
    expect(finding.missingEvidence.join('\n'))
      .not.toContain('any cash distribution amount for 2026-03-10 beyond the usable records is unknown');
    const record = finding.supportingEvidence
      .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
    expect(record.observed).not.toContain('dropped rows may add unknown amounts');
    expect(finding.hypothesis)
      .not.toContain('usable records only (dropped rows may add unknown amounts)');
  });

  it('R7-C5 return-of-capital note is scoped to rows that could add to this ex-date', async () => {
    const report = await runWorker('r7-c5', [
      { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,',
          'X,2026-03-10,return_of_capital,1,,',
          'X,2026-03-11,cash_dividend,bad,,'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    const roc = finding.supportingEvidence
      .find((e) => e.formulaId === 'DIST.RETURN_OF_CAPITAL')!;
    // The dropped 03-11 cash row cannot add return of capital to 03-10.
    expect(roc.explanation).not.toContain('dropped rows may add unknown amounts');
  });
});

describe('R7 coordinator controls', () => {
  it('R7-C3 certain cash row dropped at split event date stays absent tier', async () => {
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
    const report = await runWorker('r7-c3', [
      { role: 'prices', fileName: 'prices.csv', text: rows.join('\n') },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, 'X,2026-03-10,cash_dividend,bad,,'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    const text = allText(finding);
    expect(text).toContain('No corporate action record declares a split at this date');
    expect(text).not.toContain('may include a split record');
    expect(text).not.toContain('has unknown type');
  });

  it('R7-C4 complete joint interval carries no dropped-row qualifiers', async () => {
    const report = await runWorker('r7-c4', [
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
    expect(allText(finding)).not.toContain('dropped rows may add unknown amounts');
    expect(allText(finding)).not.toContain('beyond the usable records is unknown');
  });

  it('R7-C6 incomplete group keeps its usable-only qualifier', async () => {
    const report = await runWorker('r7-c6', [
      { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,',
          'X,2026-03-10,cash_dividend,bad,,'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    // A same-date certain dropped cash row genuinely leaves the
    // ex-date total unknown, so the qualifier must remain.
    expect(allText(finding)).toContain('dropped rows may add unknown amounts');
    expect(finding.status).toBe('INDETERMINATE');
  });
});
