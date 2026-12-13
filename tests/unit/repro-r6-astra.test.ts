// T013 round 6: coordinator reproductions of Astra findings
// J-01..J-05 (05_code_review/astra_final_round6.md). Assertions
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

describe('J-01 reliably other-dated cash row described as attribution unknown', () => {
  it('A: mistyped 03-10 + certain cash 03-11 — 03-10 text must not call the 03-11 row unprovable', async () => {
    const report = await runWorker('j01a', [
      { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,mistyped,2,,',
          'X,2026-03-11,cash_dividend,bad,,'].join('\n'),
      },
    ]);
    const march10 = byCategory(report, 'DISTRIBUTION', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    expect(march10.status).toBe('INDETERMINATE');
    const record = march10.supportingEvidence
      .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
    expect(record.explanation).not.toContain('their symbol or date cannot be proven');
    expect(record.explanation).not.toContain('unreliable attribution');
  });

  it('B: certain cash both days — neither finding may say the other-date row may involve its date', async () => {
    const report = await runWorker('j01b', [
      { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,bad,,',
          'X,2026-03-11,cash_dividend,bad,,'].join('\n'),
      },
    ]);
    for (const [date, other] of [['2026-03-10', '2026-03-11'], ['2026-03-11', '2026-03-10']] as const) {
      const finding = byCategory(report, 'DISTRIBUTION', 'X')
        .find((f) => f.eventDate === date)!;
      const record = finding.supportingEvidence
        .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
      expect(record.explanation).toContain(`Every cash distribution record for ${date} was dropped`);
      expect(record.explanation).not.toContain(`may also involve ${date}`);
      expect(record.explanation).not.toContain('attribution unknown');
      void other;
    }
  });
});

describe('J-02 joint-interval evidence renders unknown amounts as D=0', () => {
  it('both groups amount-unknown: INTERVAL_JOINT must not present D=0 / multiplier=1 as observed', async () => {
    const report = await runWorker('j02a', [
      { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,bad,,',
          'X,2026-03-11,cash_dividend,bad,,'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    expect(finding.status).toBe('INDETERMINATE');
    const joint = finding.supportingEvidence
      .find((e) => e.formulaId === 'DIST.INTERVAL_JOINT');
    if (joint !== undefined) {
      expect(joint.observed).not.toContain('D=0');
      expect(joint.observed).not.toContain('multiplier=1');
      // The dropped rows that make the amounts unknown must be cited.
      expect(joint.rowRefs.some((r) => r.file === 'actions:actions.csv')).toBe(true);
    }
  });

  it('one group usable, one unknown: only the usable group may show a numeric D', async () => {
    const report = await runWorker('j02b', [
      { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,',
          'X,2026-03-11,cash_dividend,bad,,'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')
      .find((f) => f.eventDate === '2026-03-11')!;
    const joint = finding.supportingEvidence
      .find((e) => e.formulaId === 'DIST.INTERVAL_JOINT');
    if (joint !== undefined) {
      expect(joint.observed).toContain('2026-03-10: D=2');
      expect(joint.observed).not.toContain('2026-03-11: D=0');
    }
  });
});

describe('J-03 field-semantics contradiction evidence misattributed / from missing amounts', () => {
  const INCLUDES: AuditConfig = { ...DECLARED, dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS' };

  it('A: a positive group must not carry a negative-derivation contradiction', async () => {
    const report = await runWorker('j03a', [
      { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,',
          'X,2026-03-11,capital_gain_distribution,3,,'].join('\n'),
      },
    ], INCLUDES);
    const march10 = byCategory(report, 'DISTRIBUTION', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    const contradiction = march10.counterEvidence
      .find((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION');
    if (contradiction !== undefined) {
      // If stated at all on this finding, it must cite the
      // 2026-03-11 group that actually derives negative, with
      // that group's numbers.
      expect(contradiction.observed).not.toContain('derivedOrdinary=2');
      expect(contradiction.rowRefs.some((r) => r.file === 'actions:actions.csv' && r.row === 3)).toBe(true);
    }
    const march11 = byCategory(report, 'DISTRIBUTION', 'X')
      .find((f) => f.eventDate === '2026-03-11')!;
    const own = march11.counterEvidence
      .find((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')!;
    expect(own.observed).toContain('derivedOrdinary=-3');
  });

  it('B: a dropped cash amount must not prove a semantics contradiction', async () => {
    const prices = [PRICE_HEADER,
      'X,2026-03-09,100,100,100,100,100,1',
      'X,2026-03-12,100,100,100,100,102,1'].join('\n');
    const report = await runWorker('j03b', [
      { role: 'prices', fileName: 'prices.csv', text: prices },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-11,cash_dividend,bad,,',
          'X,2026-03-11,capital_gain_distribution,3,,'].join('\n'),
      },
    ], INCLUDES);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
    expect(finding.status).toBe('INDETERMINATE');
    const contradiction = finding.counterEvidence
      .find((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION');
    // The cash total is unknown (its only record was dropped);
    // 0 - 3 = -3 must not be presented as a proven contradiction.
    expect(contradiction).toBeUndefined();
  });

  it('B control: the same input with a usable cash amount of 4 derives positive and states no contradiction', async () => {
    const prices = [PRICE_HEADER,
      'X,2026-03-09,100,100,100,100,100,1',
      'X,2026-03-12,100,100,100,100,102,1'].join('\n');
    const report = await runWorker('j03c', [
      { role: 'prices', fileName: 'prices.csv', text: prices },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-11,cash_dividend,4,,',
          'X,2026-03-11,capital_gain_distribution,3,,'].join('\n'),
      },
    ], INCLUDES);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
    expect(finding.counterEvidence
      .some((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')).toBe(false);
  });
});

describe('J-04 split unknown tier treats reliably off-date rows as event-date candidates', () => {
  it('A1: symbol-unreliable split row reliably dated 03-09 must not be implied to be a 03-10 candidate', async () => {
    const report = await runWorker('j04a1', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, ',2026-03-09,stock_split,,-2,1'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
    expect(finding.status).toBe('SUSPECTED_ANOMALY');
    // The row's date is reliable and is not the event date: the
    // finding must disclose the known date and must not claim
    // event-date existence is undeterminable because of this row.
    const text = JSON.stringify(finding);
    expect(text).toContain('2026-03-09');
    expect(text).not.toContain('may include a split record for this symbol');
    expect(finding.hypothesis).not.toContain('whether one exists cannot be determined');
  });

  it('A2: type-unreliable row reliably dated 03-09 must not support event-date undeterminability', async () => {
    const report = await runWorker('j04a2', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, 'X,2026-03-09,mistyped,2,,'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
    const text = JSON.stringify(finding);
    expect(text).toContain('2026-03-09');
    expect(text).not.toContain('may include a split record for this symbol');
    expect(finding.hypothesis).not.toContain('whether one exists cannot be determined');
  });

  it('B: event-date unattributable row — missing evidence must distinguish usable from existing', async () => {
    const report = await runWorker('j04b', [
      { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, ',2026-03-10,stock_split,,2,1'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
    const missing = finding.missingEvidence.join('\n');
    // No usable record is a known fact; only the dropped row's
    // original existence is undeterminable.
    expect(missing).not.toContain('Whether a usable corporate action record exists');
    expect(missing).toContain('cannot be determined');
  });
});

describe('J-05 mixed-type citation wording labels the whole cited set unknown-type', () => {
  it('the unknown-type clause must be scoped to the type-unknown row only', async () => {
    const prices = [PRICE_HEADER,
      'X,2026-03-09,100,100,100,100,100,1',
      'X,2026-03-10,100,100,100,100,102,1'].join('\n');
    const report = await runWorker('j05', [
      { role: 'prices', fileName: 'prices.csv', text: prices },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,mistyped,2,,',
          'X,wrong,cash_dividend,2,,'].join('\n'),
      },
    ]);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
    expect(finding.status).toBe('INDETERMINATE');
    const record = finding.supportingEvidence
      .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
    expect(record.explanation).toContain('cannot be determined');
    // Row 3 is reliably cash-typed; the explanation must not
    // describe the cited rows collectively as unknown-type
    // without scoping to row 2.
    expect(record.explanation).not.toContain('the dropped action row(s) cited have unknown type');
  });
});
