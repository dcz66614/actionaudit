import { describe, expect, it } from 'vitest';
import Decimal from 'decimal.js';
import { runAudit } from '../../src/core/audit';
import { serializeReport } from '../../src/io/export';
import {
  DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction, type PriceRow,
} from '../../src/core/types';
import { handleAuditRequest } from '../../src/worker/audit.worker';
import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';

const CONFIG: AuditConfig = {
  ...DEFAULT_AUDIT_CONFIG,
  priceBasis: 'UNADJUSTED',
  volumeBasis: 'UNADJUSTED',
  adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
  dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
};
const EVENT_DATE = '2026-03-10';
const ASSUMPTION = 'assumes a common currency basis';

async function workerReport(prices: string[], actions: string[], config: AuditConfig = CONFIG) {
  const encoder = new TextEncoder();
  const files: WorkerRequest['files'] = [
    {
      role: 'prices', fileName: 'prices.csv',
      bytes: encoder.encode(['symbol,date,open,high,low,close,adj_close,volume,currency', ...prices].join('\n')).buffer,
    },
    {
      role: 'actions', fileName: 'actions.csv',
      bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions].join('\n')).buffer,
    },
  ];
  const responses: WorkerResponse[] = [];
  await handleAuditRequest({ type: 'AUDIT', requestId: 'r11', config, files }, (r) => responses.push(r));
  const result = responses.find((r) => r.type === 'RESULT');
  if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
  return result.report;
}

function price(date: string, close: number, sourceRow: number, currency: string | undefined): PriceRow {
  const value = new Decimal(close);
  return {
    symbol: 'X', date, currency, open: value, high: value, low: value, close: value,
    adjClose: value, volume: 100n, sourceFile: 'prices:prices.csv', sourceRow,
  };
}

function action(
  actionType: CorporateAction['actionType'], amount: number | undefined, sourceRow: number,
  currency: string | undefined, exDate = EVENT_DATE,
): CorporateAction {
  return {
    symbol: 'X', exDate, actionType, currency,
    cashAmount: amount === undefined ? undefined : new Decimal(amount),
    sourceFile: 'actions:actions.csv', sourceRow,
  };
}

function coreReport(prices: PriceRow[], actions: CorporateAction[], config: AuditConfig = CONFIG): AuditReport {
  return runAudit(
    { prices, actions, intraday: [], manifest: [] }, config, [], { createdAt: '2026-01-01T00:00:00Z' },
  );
}

function distFinding(report: AuditReport, exDate = EVENT_DATE) {
  const finding = report.findings.find((f) => f.category === 'DISTRIBUTION' && f.eventDate === exDate);
  expect(finding).toBeDefined();
  return finding!;
}

function splitFinding(report: AuditReport, exDate = EVENT_DATE) {
  const finding = report.findings.find((f) => f.category === 'SPLIT' && f.eventDate === exDate);
  expect(finding).toBeDefined();
  return finding!;
}

// Recorded 4:1 split, ex-date 03-10, surviving row ON ex-date, plus one
// price row whose date field is unusable (unreliable date -> possible set).
const ON_DATE_PRICES = [
  'X,2026-03-07,100,100,100,100,100,100,EUR',
  'X,2026-03-08,100,100,100,100,100,100,EUR',
  'X,2026-03-09,100,100,100,100,100,100,EUR',
  'X,2026-03-10,25,25,25,25,25,400,EUR',
  'X,2026-03-11,25,25,25,25,25,400,EUR',
  'X,2026-03-12,25,25,25,25,25,400,EUR',
  'X,2026-03-13,25,25,25,25,25,400,EUR',
  'X,not-a-date,50,50,50,50,50,200,EUR',
];
const SPLIT_ACTION = 'X,2026-03-10,stock_split,,4,1,EUR';

describe('R11 coordinator probes: candidate defects (failure = defect reproduced)', () => {
  it('D-cand-1 ACTION_RECORD does not claim the first trading day is unprovable when a surviving row sits on the ex-date', async () => {
    const report = await workerReport(ON_DATE_PRICES, [SPLIT_ACTION]);
    const finding = splitFinding(report);
    const record = finding.supportingEvidence.find((e) => e.formulaId === 'SPLIT.ACTION_RECORD')!;
    // A surviving price row exists on the ex-date itself, so the first
    // trading day on/after the ex-date IS provable (= ex-date).
    expect(record.explanation).not.toContain('cannot be proven');
  });

  it('D-cand-2 zero pre-median: hypothesis text and missingEvidence do not contradict on computability', () => {
    const prices = [
      price('2026-03-07', 0, 2, undefined), price('2026-03-08', 0, 3, undefined),
      price('2026-03-09', 100, 4, undefined), price('2026-03-10', 50, 5, undefined),
      price('2026-03-11', 50, 6, undefined), price('2026-03-12', 50, 7, undefined),
    ];
    const split: CorporateAction = {
      symbol: 'X', exDate: EVENT_DATE, actionType: 'stock_split', currency: undefined,
      splitNum: 2n, splitDen: 1n, sourceFile: 'actions:actions.csv', sourceRow: 2,
    };
    const report = coreReport(prices, [split]);
    const finding = splitFinding(report);
    expect(finding.status).toBe('INDETERMINATE');
    expect(finding.missingEvidence.join(' ')).toContain('zero pre-split median');
    // The hypothesis text presents a computed window-median ratio; the
    // missing-evidence sentence must not simultaneously say the ratio
    // cannot be computed.
    const presentsRatio = /window-median close ratio is/.test(finding.hypothesis);
    const saysUncomputable = /prevents computing the price ratio/.test(finding.missingEvidence.join(' '));
    expect(presentsRatio && saysUncomputable).toBe(false);
  });

  it('D-cand-3 (Astra D-02) merged hypothesis does not date the combined ratio to the first leg', async () => {
    const report = await workerReport([
      'X,2026-03-06,100,100,100,100,100,100,EUR',
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-11,50,50,50,50,50,200,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
      'X,2026-03-14,25,25,25,25,25,400,EUR',
    ], []);
    const finding = report.findings.find((f) => f.category === 'SPLIT')!;
    // On 2026-03-11 the close moved 100 -> 50 (ratio 2); the ratio-4 move
    // completed on 2026-03-12. The hypothesis must not date ratio 4 to 03-11.
    expect(finding.hypothesis).not.toContain('ratio of 4 on 2026-03-11');
  });

  it('D-cand-4 (Astra D-03) pre-only expected median presentation discloses the basis assumption', () => {
    const split: CorporateAction = {
      symbol: 'X', exDate: EVENT_DATE, actionType: 'stock_split', currency: undefined,
      splitNum: 4n, splitDen: 1n, sourceFile: 'actions:actions.csv', sourceRow: 2,
    };
    const report = coreReport([
      price('2026-03-07', 80, 2, undefined), price('2026-03-08', 100, 3, undefined),
      price('2026-03-09', 120, 4, undefined),
    ], [split]);
    const finding = splitFinding(report);
    expect(finding.hypothesis).toContain('expected post-split median close 25');
    expect(report.limitations.join(' ')).toContain(ASSUMPTION);
  });

  it('D-cand-5 (Astra D-04) ordinary conflict reason does not name a zero-amount row', () => {
    const report = coreReport(
      [price('2026-03-09', 100, 2, 'EUR'), price('2026-03-10', 97, 3, 'EUR')],
      [
        action('cash_dividend', 2, 2, 'EUR'),
        action('cash_dividend', 1, 3, 'USD'),
        action('cash_dividend', 0, 4, 'GBP'),
      ],
    );
    const finding = distFinding(report);
    expect(finding.hypothesis).toContain('conflicting currencies:');
    expect(finding.hypothesis).not.toContain('(GBP)');
  });

  it('D-cand-6 (Astra D-05) recorded hypothesis does not call a gap-spanning ratio single-day', async () => {
    const report = await workerReport([
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-10,50,50,50,bad,50,200,EUR',
      'X,2026-03-11,25,25,25,25,25,400,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
    ], [SPLIT_ACTION]);
    const finding = splitFinding(report);
    expect(finding.hypothesis).toContain('first observed in the surviving price rows');
    expect(finding.hypothesis).not.toContain('single-day ratio');
  });

  it('D-cand-7 (Astra D-06) mixed merged gap explanation mentions possible rows too', async () => {
    const report = await workerReport([
      'X,2026-03-06,100,100,100,100,100,100,EUR',
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-10,50,50,50,bad,50,200,EUR',
      'X,2026-03-11,25,25,25,25,25,400,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
      'X,not-a-date,50,50,50,50,50,200,EUR',
    ], []);
    const finding = report.findings.find((f) => f.category === 'SPLIT')!;
    const ratio = finding.supportingEvidence.find(
      (e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
    )!;
    expect(ratio.explanation).toContain('spanning dropped price data dated 2026-03-10');
    expect(ratio.explanation).toContain('may fall');
  });
});

describe('R11 coordinator probes: controls (must pass)', () => {
  it('C1 E-01 definite+possible gap mix: falls/fall and may-fall clauses with row identities', async () => {
    const report = await workerReport([
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-10,50,50,50,50,50,200,USD',
      'X,2026-03-11,25,25,25,25,25,400,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
      'X,not-a-date,50,50,50,50,50,200,EUR',
    ], [SPLIT_ACTION]);
    const finding = splitFinding(report);
    const record = finding.supportingEvidence.find((e) => e.formulaId === 'SPLIT.ACTION_RECORD')!;
    expect(record.explanation).toContain('first surviving usable price row');
    expect(record.explanation).toContain('falls between the ex-date and that row');
    expect(record.explanation).toContain('may fall between the ex-date and that row');
    expect(record.explanation).toContain('prices:prices.csv:5');
    expect(finding.hypothesis).toContain('first observed in the surviving price rows');
  });

  it('C2 E-01 dropped price row before the ex-date does not trigger gap wording', async () => {
    const report = await workerReport([
      'X,2026-03-06,100,100,100,bad,100,100,EUR',
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-10,25,25,25,25,25,400,EUR',
      'X,2026-03-11,25,25,25,25,25,400,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
    ], [SPLIT_ACTION]);
    const finding = splitFinding(report);
    const record = finding.supportingEvidence.find((e) => e.formulaId === 'SPLIT.ACTION_RECORD')!;
    expect(record.explanation).toContain('first trading day on or after the ex-date in the price data is 2026-03-10');
  });

  it('C3 E-02 three-event cluster: both outer findings name the middle unknown sibling', async () => {
    const report = await workerReport([
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-13,90,90,90,90,90,100,EUR',
    ], [
      'X,2026-03-10,cash_dividend,2,,,EUR',
      'X,2026-03-11,unknown_cash_distribution,1,,,EUR',
      'X,2026-03-12,cash_dividend,1,,,EUR',
    ]);
    for (const exDate of ['2026-03-10', '2026-03-12']) {
      const finding = distFinding(report, exDate);
      expect(finding.status).toBe('INDETERMINATE');
      expect(finding.missingEvidence.join(' ')).toContain('unknown cash distribution on ex-date 2026-03-11');
      expect(finding.missingEvidence.join(' ')).not.toContain('declarations are complete');
    }
    const middle = distFinding(report, '2026-03-11');
    expect(middle.missingEvidence.join(' ')).toContain('type of the unknown cash distribution is undeclared');
  });

  it('C4 E-02 sibling unknown row dropped (bad amount): completeness fallback stays suppressed', async () => {
    const report = await workerReport([
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-13,90,90,90,90,90,100,EUR',
    ], [
      'X,2026-03-10,cash_dividend,2,,,EUR',
      'X,2026-03-11,unknown_cash_distribution,bad,,,EUR',
    ]);
    const finding = distFinding(report, '2026-03-10');
    expect(finding.status).toBe('INDETERMINATE');
    expect(finding.missingEvidence.join(' ')).not.toContain('declarations are complete');
  });

  it('C5 E-03 joint all-undeclared with one presenting event discloses the assumption', () => {
    const report = coreReport(
      [price('2026-03-09', 100, 2, undefined), price('2026-03-13', 97, 3, undefined)],
      [
        action('cash_dividend', 2, 2, undefined, '2026-03-10'),
        action('cash_dividend', undefined, 3, undefined, '2026-03-11'),
      ],
    );
    const finding = distFinding(report, '2026-03-10');
    const joint = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.INTERVAL_JOINT')!;
    expect(joint.observed).toContain('D=2');
    expect(report.limitations.join(' ')).toContain(ASSUMPTION);
  });

  it('C6 E-03 joint with zero prevClose presents no D and needs no assumption disclosure', () => {
    const report = coreReport(
      [price('2026-03-09', 0, 2, undefined), price('2026-03-13', 0, 3, undefined)],
      [
        action('cash_dividend', 2, 2, undefined, '2026-03-10'),
        action('cash_dividend', 1, 3, undefined, '2026-03-11'),
      ],
    );
    const finding = distFinding(report, '2026-03-10');
    const joint = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.INTERVAL_JOINT');
    expect(joint?.explanation ?? '').not.toContain('D=2');
    expect(finding.status).toBe('INDETERMINATE');
  });

  it('C7 E-04 conflict naming covers endpoint price rows and amount rows; zero row not named', () => {
    const report = coreReport(
      [price('2026-03-09', 100, 2, 'USD'), price('2026-03-10', 98, 3, 'EUR')],
      [
        action('cash_dividend', 2, 2, 'EUR'),
        action('return_of_capital', 0, 3, 'USD'),
      ],
    );
    const finding = distFinding(report);
    const text = finding.missingEvidence.join(' ');
    expect(text).toContain('prices:prices.csv:2 (USD)');
    expect(text).toContain('prices:prices.csv:3 (EUR)');
    expect(text).toContain('actions:actions.csv:2 (EUR)');
    expect(text).not.toContain('actions:actions.csv:3 (USD)');
  });

  it('C8 E-05 two undeclared rows listed singly after the declared subtotal', () => {
    const report = coreReport(
      [price('2026-03-09', 100, 2, 'EUR'), price('2026-03-10', 96, 3, 'EUR')],
      [
        action('cash_dividend', 2, 2, 'EUR'),
        action('cash_dividend', 1, 3, undefined),
        action('cash_dividend', 3, 4, undefined),
      ],
    );
    const finding = distFinding(report);
    const record = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
    expect(record.observed).toContain('cashDividend=EUR 2 + undeclared 1 + undeclared 3');
    expect(finding.status).toBe('INDETERMINATE');
  });

  it('C9 E-06 zero post-median symmetry and declared-currency zero pre-median', () => {
    const split: CorporateAction = {
      symbol: 'X', exDate: EVENT_DATE, actionType: 'stock_split', currency: 'EUR',
      splitNum: 2n, splitDen: 1n, sourceFile: 'actions:actions.csv', sourceRow: 2,
    };
    const zeroPost = coreReport([
      price('2026-03-07', 100, 2, 'EUR'), price('2026-03-08', 100, 3, 'EUR'),
      price('2026-03-09', 100, 4, 'EUR'), price('2026-03-10', 0, 5, 'EUR'),
      price('2026-03-11', 0, 6, 'EUR'), price('2026-03-12', 50, 7, 'EUR'),
    ], [split]);
    const f1 = splitFinding(zeroPost);
    expect(f1.status).toBe('INDETERMINATE');
    expect(f1.missingEvidence.join(' ')).toContain('zero post-split median');

    const zeroPre = coreReport([
      price('2026-03-07', 0, 2, 'EUR'), price('2026-03-08', 0, 3, 'EUR'),
      price('2026-03-09', 100, 4, 'EUR'), price('2026-03-10', 50, 5, 'EUR'),
      price('2026-03-11', 50, 6, 'EUR'), price('2026-03-12', 50, 7, 'EUR'),
    ], [split]);
    const f2 = splitFinding(zeroPre);
    expect(f2.status).toBe('INDETERMINATE');
    expect(f2.missingEvidence.join(' ')).toContain('zero pre-split median');
    expect(zeroPre.limitations.join(' ')).not.toContain(ASSUMPTION);
  });

  it('C10 E-07 merged second-anchor gap reworded; no-gap anchor keeps single-day wording', async () => {
    const report = await workerReport([
      'X,2026-03-06,100,100,100,100,100,100,EUR',
      'X,2026-03-07,100,100,100,100,100,100,EUR',
      'X,2026-03-08,100,100,100,100,100,100,EUR',
      'X,2026-03-09,100,100,100,100,100,100,EUR',
      'X,2026-03-10,50,50,50,50,50,200,EUR',
      'X,2026-03-11,50,50,50,bad,50,200,EUR',
      'X,2026-03-12,25,25,25,25,25,400,EUR',
      'X,2026-03-13,25,25,25,25,25,400,EUR',
      'X,2026-03-14,25,25,25,25,25,400,EUR',
    ], []);
    const finding = report.findings.find((f) => f.category === 'SPLIT')!;
    const ratios = finding.supportingEvidence.filter((e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO');
    expect(ratios.length).toBeGreaterThanOrEqual(2);
    expect(ratios[0]!.explanation).toContain('Single-day close ratio into 2026-03-10');
    const gapped = ratios.find((e) => e.explanation.includes('2026-03-12'))!;
    expect(gapped.explanation).toContain('previous surviving row dated 2026-03-10');
    expect(gapped.explanation).toContain('spanning dropped price data dated 2026-03-11');
  });

  it('C11 determinism: gap scenario serializes byte-identically across two runs', async () => {
    const a = await workerReport(ON_DATE_PRICES, [SPLIT_ACTION]);
    const b = await workerReport(ON_DATE_PRICES, [SPLIT_ACTION]);
    const strip = (s: string) => s.replace(/"created_at": "[^"]*"/, '"created_at": "T"');
    expect(strip(serializeReport(a))).toBe(strip(serializeReport(b)));
  });

  it('C12 E-06 all-undeclared zero pre-median carries the assumption disclosure', () => {
    const prices = [
      price('2026-03-07', 0, 2, undefined), price('2026-03-08', 0, 3, undefined),
      price('2026-03-09', 100, 4, undefined), price('2026-03-10', 50, 5, undefined),
      price('2026-03-11', 50, 6, undefined), price('2026-03-12', 50, 7, undefined),
    ];
    const split: CorporateAction = {
      symbol: 'X', exDate: EVENT_DATE, actionType: 'stock_split', currency: undefined,
      splitNum: 2n, splitDen: 1n, sourceFile: 'actions:actions.csv', sourceRow: 2,
    };
    const report = coreReport(prices, [split]);
    expect(report.limitations.join(' ')).toContain(ASSUMPTION);
  });
});
