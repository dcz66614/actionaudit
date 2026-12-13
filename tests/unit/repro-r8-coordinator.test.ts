// T013 round 8: coordinator independent probes of the fix-7 formula
// provability matrix (written before the Astra round-8 output was
// read). Assertions state spec-correct behaviour; a failing
// assertion reproduces a defect through the real Worker pipeline.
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
const INCLUDES: AuditConfig = { ...DECLARED, dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS' };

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

function allText(finding: AuditReport['findings'][number]): string {
  return [
    finding.hypothesis,
    ...finding.supportingEvidence.map((e) => `${e.observed} ${e.explanation}`),
    ...finding.counterEvidence.map((e) => `${e.observed} ${e.explanation}`),
    ...finding.missingEvidence,
  ].join('\n');
}

const JOINT_PRICES = [PRICE_HEADER,
  'X,2026-03-09,100,100,100,100,100,1',
  'X,2026-03-12,50,50,50,50,50,2'].join('\n');

describe('R8 coordinator probes', () => {
  it('C1 missing-amount cash row: presented totals carry an incompleteness qualifier', async () => {
    const report = await runWorker('r8-c1', [
      { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,',
          'X,2026-03-10,cash_dividend,,,'].join('\n'),
      },
    ], INCLUDES);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    const record = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
    // The second cash row has no amount: the cash total is not
    // provably 2, so the presented sums must be qualified.
    expect(record.observed + record.explanation).toMatch(/usable records only|incomplete|unknown amounts/);
    expect(finding.counterEvidence
      .some((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')).toBe(false);
  });

  it('C2 unstated cash currency vs stated EUR capital gain and USD price: no proven contradiction', async () => {
    const report = await runWorker('r8-c2', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: ['symbol,date,open,high,low,close,adj_close,volume,currency',
          'X,2026-03-09,100,100,100,100,100,1,USD',
          'X,2026-03-12,50,50,50,50,50,2,USD'].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: ['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency',
          'X,2026-03-10,cash_dividend,2,,,',
          'X,2026-03-10,capital_gain_distribution,3,,,EUR'].join('\n'),
      },
    ], INCLUDES);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    expect(allText(finding)).toContain('Conflicting currencies');
    // The cash amount's currency is unstated; subtracting a EUR
    // capital gain from it proves no negative ordinary amount.
    expect(finding.counterEvidence
      .some((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')).toBe(false);
    expect(allText(finding)).not.toContain('derivedOrdinary=-1');
  });

  it('C3 internally comparable EUR group vs USD price: contradiction is provable, joint D unknown', async () => {
    const report = await runWorker('r8-c3', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: ['symbol,date,open,high,low,close,adj_close,volume,currency',
          'X,2026-03-09,100,100,100,100,100,1,USD',
          'X,2026-03-12,50,50,50,50,50,2,USD'].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: ['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency',
          'X,2026-03-10,cash_dividend,2,,,EUR',
          'X,2026-03-10,capital_gain_distribution,3,,,EUR',
          'X,2026-03-11,cash_dividend,4,,,EUR'].join('\n'),
      },
    ], INCLUDES);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    // EUR 2 < EUR 3 is provable within one currency.
    expect(finding.counterEvidence
      .some((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')).toBe(true);
    const joint = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.INTERVAL_JOINT')!;
    expect(joint.observed).toContain('2026-03-10: D=unknown');
    expect(joint.observed).not.toMatch(/multiplier=0\./);
  });

  it('C4 ROC-only incompleteness in a joint group keeps numeric D and names other amounts unknown', async () => {
    const report = await runWorker('r8-c4', [
      { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,5,,',
          'X,2026-03-10,return_of_capital,-1,,',
          'X,2026-03-11,cash_dividend,4,,'].join('\n'),
      },
    ], INCLUDES);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    const joint = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.INTERVAL_JOINT')!;
    // D depends only on cash + capital gain, both complete here.
    expect(joint.observed).toContain('2026-03-10: D=5');
    expect(joint.explanation).toContain('Other distribution amounts are unknown');
    expect(joint.explanation).not.toContain('marked ex-date amounts are unknown');
  });

  it('C5 dropped price row older than the median window does not make medians incomplete', async () => {
    const rows = [PRICE_HEADER,
      'X,2026-03-02,100,100,100,bad,100,1',
      'X,2026-03-03,100,100,100,100,100,1',
      'X,2026-03-04,100,100,100,100,100,1',
      'X,2026-03-05,100,100,100,100,100,1',
      'X,2026-03-06,100,100,100,100,100,1',
      'X,2026-03-09,100,100,100,100,100,1',
      'X,2026-03-10,50,50,50,50,50,2',
      'X,2026-03-11,50,50,50,50,50,2',
      'X,2026-03-12,50,50,50,50,50,2',
      'X,2026-03-13,50,50,50,50,50,2',
      'X,2026-03-16,50,50,50,50,50,2'];
    const report = await runWorker('r8-c5', [
      { role: 'prices', fileName: 'prices.csv', text: rows.join('\n') },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, 'X,2026-03-10,stock_split,,2,1'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
    // Five usable pre rows (03-03..03-09) fill the median window;
    // the dropped 03-02 row could not enter it, so the medians
    // rest on a complete sample.
    expect(allText(finding)).not.toContain('window medians were computed from incomplete input');
  });

  it('C6 dropped price row inside the median window does make medians incomplete (control)', async () => {
    const rows = [PRICE_HEADER,
      'X,2026-03-03,100,100,100,100,100,1',
      'X,2026-03-04,100,100,100,100,100,1',
      'X,2026-03-05,100,100,100,bad,100,1',
      'X,2026-03-06,100,100,100,100,100,1',
      'X,2026-03-09,100,100,100,100,100,1',
      'X,2026-03-10,50,50,50,50,50,2',
      'X,2026-03-11,50,50,50,50,50,2',
      'X,2026-03-12,50,50,50,50,50,2',
      'X,2026-03-13,50,50,50,50,50,2',
      'X,2026-03-16,50,50,50,50,50,2'];
    const report = await runWorker('r8-c6', [
      { role: 'prices', fileName: 'prices.csv', text: rows.join('\n') },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, 'X,2026-03-10,stock_split,,2,1'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
    expect(allText(finding)).toContain('window medians were computed from incomplete input');
  });

  it('C7 off-date unknown variant with a usable event-date cash record still proves no event-date split record', async () => {
    const rows = [PRICE_HEADER,
      'X,2026-03-03,100,100,100,100,100,1',
      'X,2026-03-04,100,100,100,100,100,1',
      'X,2026-03-05,100,100,100,100,100,1',
      'X,2026-03-06,100,100,100,100,100,1',
      'X,2026-03-09,100,100,100,100,100,1',
      'X,2026-03-10,50,50,50,50,50,2',
      'X,2026-03-11,50,50,50,50,50,2',
      'X,2026-03-12,50,50,50,50,50,2',
      'X,2026-03-13,50,50,50,50,50,2',
      'X,2026-03-16,50,50,50,50,50,2'];
    const report = await runWorker('r8-c7', [
      { role: 'prices', fileName: 'prices.csv', text: rows.join('\n') },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,1,,',
          ',2026-03-09,stock_split,,-2,1'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
    expect(allText(finding)).toContain('no split record for the event date');
    expect(finding.status).not.toBe('CONFIRMED_INCONSISTENCY');
  });

  it('C8 unknown-type dropped row makes every category unknown but keeps per-category naming complete', async () => {
    const report = await runWorker('r8-c8', [
      { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,',
          'X,2026-03-10,mistyped,3,,'].join('\n'),
      },
    ], INCLUDES);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    expect(finding.counterEvidence
      .some((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')).toBe(false);
    expect(finding.missingEvidence.join('\n'))
      .toContain('the cash and capital-gain totals are unknown');
  });
});
