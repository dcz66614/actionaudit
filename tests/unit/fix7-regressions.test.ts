import { describe, expect, it } from 'vitest';
import { DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditFinding } from '../../src/core/types';
import { handleAuditRequest } from '../../src/worker/audit.worker';
import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';

const INCLUDES: AuditConfig = {
  ...DEFAULT_AUDIT_CONFIG,
  priceBasis: 'UNADJUSTED',
  volumeBasis: 'UNADJUSTED',
  adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
  dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
};

const DISTRIBUTION_PRICES = [
  'X,2026-03-09,100,100,100,100,98,1,USD',
  'X,2026-03-13,100,100,100,100,100,1,USD',
];
const SPLIT_PRICES = [
  'X,2026-03-05,100,100,100,100,100,1,USD',
  'X,2026-03-06,100,100,100,100,100,1,USD',
  'X,2026-03-09,100,100,100,100,100,1,USD',
  'X,2026-03-10,50,50,50,50,50,2,USD',
  'X,2026-03-11,50,50,50,50,50,2,USD',
  'X,2026-03-12,50,50,50,50,50,2,USD',
];

async function runWorker(
  requestId: string, actions: string[], prices = DISTRIBUTION_PRICES,
  category: AuditFinding['category'] = 'DISTRIBUTION',
): Promise<AuditFinding[]> {
  const encoder = new TextEncoder();
  const request: WorkerRequest = {
    type: 'AUDIT',
    requestId,
    config: INCLUDES,
    files: [
      {
        role: 'prices',
        fileName: 'prices.csv',
        bytes: encoder.encode([
          'symbol,date,open,high,low,close,adj_close,volume,currency',
          ...prices,
        ].join('\n')).buffer,
      },
      {
        role: 'actions',
        fileName: 'actions.csv',
        bytes: encoder.encode([
          'symbol,ex_date,action_type,cash_amount,split_num,split_den,currency',
          ...actions,
        ].join('\n')).buffer,
      },
    ],
  };
  const responses: WorkerResponse[] = [];
  await handleAuditRequest(request, (response) => responses.push(response));
  const result = responses.find((response) => response.type === 'RESULT');
  if (!result) throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
  return result.report.findings.filter((finding) => finding.category === category);
}

describe('fix7-1 distribution evidence', () => {
  it('withholds the derived ordinary amount and contradiction for a single mixed-currency group', async () => {
    const [finding] = await runWorker('fix7-single-currency-conflict', [
      'X,2026-03-10,cash_dividend,2,,,USD',
      'X,2026-03-10,capital_gain_distribution,3,,,EUR',
    ]);
    expect(finding!.status).toBe('INDETERMINATE');
    expect(finding!.hypothesis).toContain('ordinary not computable (conflicting currencies: actions:actions.csv:2 (USD), actions:actions.csv:3 (EUR))');
    expect(finding!.hypothesis).not.toMatch(/ordinary\s+-?\d|total-distribution expectation/);
    const record = finding!.supportingEvidence.find((item) => item.formulaId === 'DIST.ACTION_RECORD')!;
    expect(record.observed).toBe(
      'cashDividend=2, ordinary=not computable (conflicting currencies: actions:actions.csv:2 (USD), '
      + 'actions:actions.csv:3 (EUR)), capitalGain=3, returnOfCapital=0, unknown=0',
    );
    expect(record.explanation).toContain('the ordinary amount cannot be derived by subtraction');
    expect(finding!.counterEvidence.map((item) => item.formulaId))
      .not.toContain('DIST.FIELD_SEMANTICS_CONTRADICTION');
  });

  it('retains D but withholds the multiplier for an internally comparable group in a currency conflict', async () => {
    const [finding] = await runWorker('fix7-joint-currency-conflict', [
      'X,2026-03-10,cash_dividend,2,,,USD',
      'X,2026-03-10,capital_gain_distribution,3,,,EUR',
      'X,2026-03-11,cash_dividend,4,,,USD',
    ]);
    const joint = finding!.supportingEvidence.find((item) => item.formulaId === 'DIST.INTERVAL_JOINT')!;
    expect(joint.observed).toBe('2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=4, multiplier=unknown');
    expect(joint.explanation).toContain('Conflicting currencies prevent comparing amounts with prices.');
    expect(joint.explanation).not.toContain('multiplied together and compared once');
  });

  it('retains a genuine zero and compares the single product for a complete joint interval', async () => {
    const [finding] = await runWorker('fix7-joint-zero', [
      'X,2026-03-10,cash_dividend,2,,,USD',
      'X,2026-03-11,cash_dividend,3,,,USD',
      'X,2026-03-11,capital_gain_distribution,3,,,USD',
      'X,2026-03-12,return_of_capital,1,,,USD',
    ]);
    const joint = finding!.supportingEvidence.find((item) => item.formulaId === 'DIST.INTERVAL_JOINT')!;
    expect(joint.observed).toBe(
      '2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=3, multiplier=0.97; 2026-03-12: D=0, multiplier=1',
    );
    expect(joint.explanation).toContain('multiplied together and compared once');
  });

  it('preserves complete D and proves negative ordinary on a separate date when only ROC rows drop', async () => {
    const findings = await runWorker('fix7-joint-roc', [
      'X,2026-03-10,cash_dividend,2,,,USD',
      'X,2026-03-10,return_of_capital,-1,,,USD',
      'X,2026-03-11,cash_dividend,2,,,USD',
      'X,2026-03-11,capital_gain_distribution,3,,,USD',
      'X,2026-03-11,return_of_capital,-1,,,USD',
    ]);
    const negative = findings.find((finding) => finding.eventDate === '2026-03-11')!;
    expect(negative.status).toBe('INDETERMINATE');
    expect(negative.missingEvidence.join('\n')).not.toContain('Consistency with the INCLUDES_CAPITAL_GAINS');
    expect(negative.counterEvidence.find((item) => item.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')?.observed)
      .toContain('derivedOrdinary=-1');
    const joint = negative.supportingEvidence.find((item) => item.formulaId === 'DIST.INTERVAL_JOINT')!;
    expect(joint.observed).toBe('2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=unknown, multiplier=unknown');
    expect(joint.explanation).toContain('The INCLUDES_CAPITAL_GAINS theory is negated for ex-date 2026-03-11');
    expect(joint.explanation).not.toContain('marked ex-date amounts are unknown');
    expect(joint.explanation).not.toContain('multiplied together and compared once');
  });

  it('still proves a same-currency negative ordinary amount', async () => {
    const [finding] = await runWorker('fix7-negative-control', [
      'X,2026-03-10,cash_dividend,2,,,USD',
      'X,2026-03-10,capital_gain_distribution,3,,,USD',
    ]);
    expect(finding!.status).toBe('INDETERMINATE');
    expect(finding!.counterEvidence.find((item) => item.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')?.observed)
      .toBe('cashDividend=2, capitalGain=3, derivedOrdinary=-1');
  });

  it('reports every applicable joint blocker without suppressing an internally comparable contradiction', async () => {
    const findings = await runWorker('fix7-joint-blockers', [
      'X,2026-03-10,cash_dividend,-1,,,USD',
      'X,2026-03-11,cash_dividend,2,,,USD',
      'X,2026-03-11,capital_gain_distribution,3,,,USD',
      'X,2026-03-12,cash_dividend,4,,,EUR',
    ]);
    const negative = findings.find((finding) => finding.eventDate === '2026-03-11')!;
    expect(negative.counterEvidence.map((item) => item.formulaId)).toContain('DIST.FIELD_SEMANTICS_CONTRADICTION');
    const joint = negative.supportingEvidence.find((item) => item.formulaId === 'DIST.INTERVAL_JOINT')!;
    expect(joint.observed).toBe(
      '2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=unknown, multiplier=unknown; '
      + '2026-03-12: D=4, multiplier=unknown',
    );
    expect(joint.explanation).toContain('The joint comparison cannot be completed because the marked ex-date amounts are unknown.');
    expect(joint.explanation).toContain('The references include dropped records that may add amounts.');
    expect(joint.explanation).toContain('Conflicting currencies prevent comparing amounts with prices.');
    expect(joint.explanation).toContain('The INCLUDES_CAPITAL_GAINS theory is negated for ex-date 2026-03-11');
    expect(joint.explanation).not.toContain('multiplied together and compared once');
  });

  it.each([
    { droppedType: 'cash_dividend', unknownTotal: 'the cash total is unknown' },
    { droppedType: 'capital_gain_distribution', unknownTotal: 'the capital-gain total is unknown' },
    { droppedType: 'mistyped', unknownTotal: 'the cash and capital-gain totals are unknown' },
  ])('attributes unknown totals to a dropped $droppedType row', async ({ droppedType, unknownTotal }) => {
    const [finding] = await runWorker(`fix7-dropped-${droppedType}`, [
      'X,2026-03-10,cash_dividend,2,,,USD',
      'X,2026-03-10,capital_gain_distribution,3,,,USD',
      `X,2026-03-10,${droppedType},-1,,,USD`,
    ]);
    const reason = finding!.missingEvidence.find((text) => text.startsWith('Consistency with the INCLUDES_CAPITAL_GAINS'));
    expect(reason).toContain(unknownTotal);
    expect(reason).not.toContain('a usable record is missing its cash amount');
    expect(finding!.counterEvidence.map((item) => item.formulaId))
      .not.toContain('DIST.FIELD_SEMANTICS_CONTRADICTION');
  });
});

describe('fix7-2 distribution evidence scope', () => {
  it.each([
    { droppedType: 'return_of_capital', rocQualified: true, hypothesisQualified: false },
    { droppedType: 'cash_dividend', rocQualified: false, hypothesisQualified: true },
  ])('qualifies only the affected amounts with a same-date dropped $droppedType row', async ({
    droppedType, rocQualified, hypothesisQualified,
  }) => {
    const [finding] = await runWorker(`fix7-same-date-${droppedType}`, [
      'X,2026-03-10,cash_dividend,2,,,USD',
      'X,2026-03-10,return_of_capital,1,,,USD',
      `X,2026-03-10,${droppedType},bad,,,USD`,
    ]);
    const record = finding!.supportingEvidence.find((item) => item.formulaId === 'DIST.ACTION_RECORD')!;
    const roc = finding!.supportingEvidence.find((item) => item.formulaId === 'DIST.RETURN_OF_CAPITAL')!;
    const qualifier = 'dropped rows may add unknown amounts';
    expect(record.observed).toContain(qualifier);
    expect(record.explanation).toContain(qualifier);
    expect(roc.explanation.includes(qualifier)).toBe(rocQualified);
    expect(finding!.hypothesis.includes(qualifier)).toBe(hypothesisQualified);
  });

  it('names the observation interval when a dropped record leaves a different ex-date incomplete', async () => {
    const [finding] = await runWorker('fix7-interval-total', [
      'X,2026-03-10,cash_dividend,2,,,USD',
      'X,2026-03-11,cash_dividend,bad,,,USD',
    ]);
    expect(finding!.eventDate).toBe('2026-03-10');
    const dropped = finding!.counterEvidence.find((item) => item.formulaId === 'DIST.DROPPED_ACTION')!;
    expect(dropped.explanation).toContain('the total distribution amount across the observation interval is unknown');
    expect(finding!.missingEvidence.join(' ')).toContain('the dropped cash record dated 2026-03-11 belongs to another ex-date');
  });

  it.each([
    { firstType: 'cash_dividend', initial: 'Dropped' },
    { firstType: 'mistyped', initial: 'dropped' },
  ])('uses plural clauses for multiple other-date rows with a $firstType lead', async ({ firstType, initial }) => {
    const [finding] = await runWorker(`fix7-plural-${firstType}`, [
      `X,2026-03-10,${firstType},bad,,,USD`,
      ',2026-03-11,cash_dividend,bad,,,USD',
      ',2026-03-11,capital_gain_distribution,bad,,,USD',
      'X,2026-03-11,mistyped,2,,,USD',
      'X,2026-03-11,mistyped,3,,,USD',
    ]);
    const record = finding!.supportingEvidence.find((item) => item.formulaId === 'DIST.ACTION_RECORD')!;
    expect(record.explanation).toContain(
      `${initial} cash-type records reliably dated 2026-03-11 (actions:actions.csv:3, actions:actions.csv:4) `
      + 'are not records for 2026-03-10, although whether they belong to this symbol cannot be proven',
    );
    expect(record.explanation).toContain(
      `${initial} rows reliably dated 2026-03-11 (actions:actions.csv:5, actions:actions.csv:6) `
      + 'have unknown type and are not records for 2026-03-10',
    );
  });
});

describe('fix7-2 split evidence scope', () => {
  it.each([
    { kind: 'recorded', actions: ['X,2026-03-10,stock_split,,2,1,USD'] },
    { kind: 'hypothesized', actions: [] },
  ])('uses conditional median wording for a $kind split with a possibly in-window price row', async ({ kind, actions }) => {
    const [finding] = await runWorker(`fix7-possible-price-${kind}`, [
      ...actions, 'X,2026-03-09,stock_split,,-2,1,USD',
    ], [...SPLIT_PRICES, ',2026-03-06,100,100,100,bad,100,1,USD'], 'SPLIT');
    const dropped = finding!.counterEvidence.find((item) => item.formulaId === 'SPLIT.DROPPED_ROWS')!;
    expect(dropped.explanation).toContain('may fall in the judged window');
    expect(dropped.explanation).toContain('window medians may rest on incomplete input');
    expect(dropped.explanation).not.toContain('window medians were computed from incomplete input');
    expect(dropped.explanation).toContain('The corporate-action input for the window is incomplete.');
    expect(finding!.missingEvidence.join(' ')).toContain('The window price input may be incomplete.');
  });

  it('scopes off-date existence evidence to rows with unresolved symbol attribution', async () => {
    const [finding] = await runWorker('fix7-off-date-unknown-type', [
      ',2026-03-06,stock_split,,-2,1,USD',
      'X,2026-03-09,mistyped,2,,,USD',
    ], SPLIT_PRICES, 'SPLIT');
    const unknown = finding!.counterEvidence.find((item) =>
      item.formulaId === 'SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN')!;
    const offDate = finding!.counterEvidence.find((item) =>
      item.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_UNKNOWN_ATTRIBUTION')!;
    const dropped = finding!.counterEvidence.find((item) => item.formulaId === 'SPLIT.DROPPED_ROWS')!;
    expect(unknown.observed).toContain('no split record for the event date');
    expect(unknown.rowRefs).toEqual([{ file: 'actions:actions.csv', row: 2 }]);
    for (const text of [finding!.hypothesis, unknown.explanation, finding!.missingEvidence[0]]) {
      expect(text).toContain('reliably dated 2026-03-06');
      expect(text).not.toContain('2026-03-09');
    }
    expect(offDate.explanation).toContain('has a date inside the judged window range');
    expect(offDate.explanation).toContain(
      'dated 2026-03-09 (actions:actions.csv:3) has unknown type and falls in the judged window',
    );
    expect(dropped.explanation).toContain('The corporate-action input for the window is incomplete.');
    expect(dropped.explanation).not.toContain('window medians');
    expect(finding!.missingEvidence.join(' ')).not.toContain('window price input');
  });
});
