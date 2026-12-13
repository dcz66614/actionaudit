// T013 round 7: coordinator reproductions of Astra findings
// H-01..H-08 (05_code_review/astra_final_round7.md). Assertions
// state spec-correct behaviour; a failing assertion reproduces
// the defect through the real Worker pipeline.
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

describe('R7 Astra H-01 currency conflict', () => {
  it('cross-currency amounts do not prove a negative ordinary amount or numeric multipliers', async () => {
    const report = await runWorker('r7-h01', [
      { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
      {
        role: 'actions', fileName: 'actions.csv',
        text: ['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency',
          'X,2026-03-10,cash_dividend,2,,,USD',
          'X,2026-03-10,capital_gain_distribution,3,,,EUR',
          'X,2026-03-11,cash_dividend,4,,,USD'].join('\n'),
      },
    ], INCLUDES);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    expect(finding.status).toBe('INDETERMINATE');
    expect(allText(finding)).toContain('Conflicting currencies');
    // Spec-correct: USD 2 minus EUR 3 proves nothing.
    expect(finding.counterEvidence
      .some((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')).toBe(false);
    expect(allText(finding)).not.toContain('derivedOrdinary=-1');
    const joint = finding.supportingEvidence
      .find((e) => e.formulaId === 'DIST.INTERVAL_JOINT')!;
    expect(joint.observed).not.toContain('multiplier=0.98');
  });
});

describe('R7 Astra H-02 negated theory in joint evidence', () => {
  it('a proven-negative group is not presented as a valid multiplier-1 event', async () => {
    const report = await runWorker('r7-h02', [
      { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,',
          'X,2026-03-11,capital_gain_distribution,3,,'].join('\n'),
      },
    ], INCLUDES);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')
      .find((f) => f.eventDate === '2026-03-11')!;
    // Control: the contradiction itself is correctly proven here.
    expect(finding.counterEvidence
      .some((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')).toBe(true);
    const joint = finding.supportingEvidence
      .find((e) => e.formulaId === 'DIST.INTERVAL_JOINT')!;
    // Spec-correct: the negated group carries no valid theoretical multiplier.
    expect(joint.observed).not.toContain('2026-03-11: D=0, multiplier=1');
    expect(joint.explanation).not.toContain('multiplied together and compared once');
  });
});

describe('R7 Astra H-03 dropped-split qualifier', () => {
  it('a dropped split row does not make cash amounts possibly incomplete', async () => {
    const report = await runWorker('r7-h03b', [
      { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,',
          'X,2026-03-10,stock_split,,-2,1'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    expect(allText(finding)).toContain('the split factor is unknown');
    expect(finding.hypothesis).not.toContain('dropped rows may add unknown amounts');
    const record = finding.supportingEvidence
      .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
    expect(record.observed).not.toContain('dropped rows may add unknown amounts');
  });
});

describe('R7 Astra H-04 off-date unknown variant scope', () => {
  it('A1: observed scopes the unknown to symbol attribution, event date excluded', async () => {
    const report = await runWorker('r7-h04a', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, ',2026-03-09,stock_split,,-2,1'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    const unknown = finding.counterEvidence
      .find((e) => e.formulaId === 'SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN')!;
    // Explanation correctly excludes the event date; observed must too.
    expect(unknown.explanation).toContain('excludes it as a record for the event date 2026-03-10');
    expect(unknown.observed).not.toContain('split record existence undetermined');
    expect(allText(finding)).not.toContain('falls in the judged window; its reliable date excludes');
  });

  it('B: hypothesis does not call one off-date set the only dropped candidates', async () => {
    const report = await runWorker('r7-h04b', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-09,stock_split,,-2,1',
          ',2026-03-06,stock_split,,-2,1'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    expect(finding.counterEvidence
      .some((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT')).toBe(true);
    expect(finding.hypothesis).not.toContain('the only dropped candidate rows are reliably dated 2026-03-06');
  });
});

describe('R7 Astra H-05 median-input claim', () => {
  it('a dropped action row does not make price/volume medians incomplete', async () => {
    const report = await runWorker('r7-h05', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, 'X,2026-03-10,stock_split,,-2,1'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    expect(allText(finding)).toContain('INVALID_SPLIT_RATIO');
    expect(allText(finding)).not.toContain('window medians were computed from incomplete input');
  });

  it('control: a dropped price row in the window does support the median claim', async () => {
    const prices = splitPrices().replace(
      'X,2026-03-09,100,100,100,100,100,1',
      'X,2026-03-09,100,100,100,bad,100,1',
    );
    const report = await runWorker('r7-h05-control', [
      { role: 'prices', fileName: 'prices.csv', text: prices },
      { role: 'actions', fileName: 'actions.csv', text: ACTION_HEADER },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    expect(allText(finding)).toContain('window medians were computed from incomplete input');
  });
});

describe('R7 Astra H-06 reliable ROC dropped row', () => {
  it('cash and capital-gain totals stay provable when only the ROC amount is missing', async () => {
    const report = await runWorker('r7-h06', [
      { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,',
          'X,2026-03-10,capital_gain_distribution,3,,',
          'X,2026-03-10,return_of_capital,-1,,'].join('\n'),
      },
    ], INCLUDES);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    expect(finding.status).toBe('INDETERMINATE');
    // Cash 2 and capital gain 3 are complete: derived -1 is proven.
    expect(allText(finding))
      .not.toContain('dropped rows leave the cash and capital-gain totals unknown');
    expect(finding.counterEvidence
      .some((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')).toBe(true);
  });
});

describe('R7 Astra H-07/H-08 traceability and number agreement', () => {
  it('H-07: certain-branch attribution-unknown clause names its rows', async () => {
    const report = await runWorker('r7-h07', [
      { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,-1,,',
          'X,2026-03-10,mistyped,2,,',
          'X,2026-03-xx,cash_dividend,-1,,',
          'X,2026-03-xx,mistyped,2,,'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    const record = finding.supportingEvidence
      .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
    expect(record.explanation).toContain('attribution unknown (actions:actions.csv:4)');
  });

  it('H-08: two same-date other-date records are not described in the singular', async () => {
    const report = await runWorker('r7-h08', [
      { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,-1,,',
          'X,2026-03-11,cash_dividend,-1,,',
          'X,2026-03-11,cash_dividend,-1,,'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    const record = finding.supportingEvidence
      .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
    expect(record.explanation).not.toContain('A dropped cash record dated 2026-03-11 (actions:actions.csv:3, actions:actions.csv:4) is proven');
  });
});
