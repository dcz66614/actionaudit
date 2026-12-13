// T013 round 8: coordinator reproductions of Astra findings
// G-01..G-07 (05_code_review/astra_final_round8.md). Assertions
// state spec-correct behaviour; a failing assertion reproduces
// the defect through the real Worker pipeline (G-03/G-04 use the
// public core API, matching Astra's reachability note).
import { describe, expect, it } from 'vitest';
import Decimal from 'decimal.js';
import {
  DEFAULT_AUDIT_CONFIG,
  type AuditConfig, type AuditReport, type CorporateAction,
  type DroppedRow, type PriceRow,
} from '../../src/core/types';
import { checkDistributionEvents } from '../../src/core/distribution-audit';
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

const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den,currency';
const EUR_PRICES = ['symbol,date,open,high,low,close,adj_close,volume,currency',
  'X,2026-03-09,100,100,100,100,98,1,EUR',
  'X,2026-03-13,100,100,100,100,100,1,EUR'].join('\n');
const USD_PRICES = ['symbol,date,open,high,low,close,adj_close,volume,currency',
  'X,2026-03-09,100,100,100,100,98,1,USD',
  'X,2026-03-13,100,100,100,100,100,1,USD'].join('\n');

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

describe('R8 Astra G-01 unstated currency in deterministic formulas', () => {
  it('unstated cash 2 minus EUR capital gain 3 proves no contradiction', async () => {
    const report = await runWorker('r8-g01a', [
      { role: 'prices', fileName: 'prices.csv', text: EUR_PRICES },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,,',
          'X,2026-03-10,capital_gain_distribution,3,,,EUR'].join('\n'),
      },
    ], INCLUDES);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
    expect(finding.counterEvidence
      .some((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')).toBe(false);
    expect(allText(finding)).not.toContain('derivedOrdinary=-1');
  });

  it('unstated cash 2 with EUR capital gain 1 does not yield CONSISTENT', async () => {
    const report = await runWorker('r8-g01b', [
      { role: 'prices', fileName: 'prices.csv', text: EUR_PRICES },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,,',
          'X,2026-03-10,capital_gain_distribution,1,,,EUR'].join('\n'),
      },
    ], INCLUDES);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
    // Without a proven common currency basis the 0.98 match
    // proves nothing; the conclusion must stay indeterminate.
    expect(finding.status).toBe('INDETERMINATE');
  });

  it('unstated cash 4 with EUR capital gain 1 does not yield CONFIRMED', async () => {
    const report = await runWorker('r8-g01c', [
      { role: 'prices', fileName: 'prices.csv', text: EUR_PRICES },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,4,,,',
          'X,2026-03-10,capital_gain_distribution,1,,,EUR'].join('\n'),
      },
    ], INCLUDES);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
    expect(finding.status).toBe('INDETERMINATE');
  });
});

describe('R8 Astra G-02 category totals summed across currencies', () => {
  it('USD 2 + EUR 3 cash is not presented as a single definite total 5', async () => {
    const report = await runWorker('r8-g02a', [
      { role: 'prices', fileName: 'prices.csv', text: USD_PRICES },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,,USD',
          'X,2026-03-10,cash_dividend,3,,,EUR',
          'X,2026-03-10,capital_gain_distribution,1,,,USD'].join('\n'),
      },
    ], INCLUDES);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
    const record = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
    expect(record.observed).not.toContain('cashDividend=5');
  });

  it('USD 2 + EUR 3 ROC is not presented as a single definite total 5', async () => {
    const report = await runWorker('r8-g02b', [
      { role: 'prices', fileName: 'prices.csv', text: USD_PRICES },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,1,,,USD',
          'X,2026-03-10,return_of_capital,2,,,USD',
          'X,2026-03-10,return_of_capital,3,,,EUR'].join('\n'),
      },
    ], INCLUDES);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
    const roc = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.RETURN_OF_CAPITAL')!;
    expect(roc.observed).not.toBe('5');
  });
});

function corePrices(): PriceRow[] {
  const row = (date: string, adj: string, sourceRow: number): PriceRow => ({
    symbol: 'X', date,
    open: new Decimal(100), high: new Decimal(100), low: new Decimal(100),
    close: new Decimal(100), adjClose: new Decimal(adj), volume: 1n,
    sourceFile: 'prices:prices.csv', sourceRow,
  });
  return [row('2026-03-09', '98', 2), row('2026-03-13', '100', 3)];
}

function coreAction(
  actionType: CorporateAction['actionType'], cashAmount: string | undefined, sourceRow: number,
): CorporateAction {
  return {
    symbol: 'X', exDate: '2026-03-10', actionType,
    cashAmount: cashAmount === undefined ? undefined : new Decimal(cashAmount),
    sourceFile: 'actions:actions.csv', sourceRow,
  };
}

describe('R8 Astra G-03 core API missing amount zero-substituted', () => {
  it('a usable cash record without an amount is not presented as cashDividend=0, ordinary=-3', () => {
    const checks = checkDistributionEvents(corePrices(), [
      coreAction('cash_dividend', undefined, 2),
      coreAction('capital_gain_distribution', '3', 3),
    ], INCLUDES);
    const check = checks[0]!;
    const record = check.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
    expect(record.observed).not.toContain('cashDividend=0');
    expect(record.observed).not.toContain('ordinary=-3');
  });
});

describe('R8 Astra G-04 core interpretations expose unprovable distributionAmount', () => {
  it('a dropped cash row leaves interpretation amounts undefined, not usable subtotals', () => {
    const droppedCash: DroppedRow = {
      role: 'actions', file: 'actions:actions.csv', row: 4,
      code: 'INVALID_NUMBER', symbol: 'X', exDate: '2026-03-10',
      actionType: 'cash_dividend',
      reliableSymbol: true, reliableDate: true, reliableActionType: true,
    };
    const checks = checkDistributionEvents(corePrices(), [
      coreAction('cash_dividend', '4', 2),
      coreAction('capital_gain_distribution', '3', 3),
    ], INCLUDES, [droppedCash]);
    const check = checks[0]!;
    for (const interpretation of check.interpretations) {
      expect(interpretation.distributionAmount).toBeUndefined();
    }
  });
});

describe('R8 Astra G-05 unknown-type dropped row and split stripping', () => {
  it('a possibly-split dropped row leaves the stripped multiplier unknown', async () => {
    const report = await runWorker('r8-g05', [
      { role: 'prices', fileName: 'prices.csv', text: USD_PRICES },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,,USD',
          'X,2026-03-10,mistyped,1,,,USD',
          'X,2026-03-10,stock_split,,2,1,USD'].join('\n'),
      },
    ], INCLUDES);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
    // The mistyped row may be a further split record, so the
    // known 2:1 factor is not provably the complete factor.
    expect(allText(finding)).not.toContain('after stripping the in-interval split factor 1.96');
    const stripped = finding.supportingEvidence
      .find((e) => e.formulaId === 'DIST.SPLIT_FACTOR_STRIPPED');
    expect(stripped?.observed).not.toBe('1.96');
  });
});

describe('R8 Astra G-06 zero-group definition (program behaviour)', () => {
  it('cash = capital gain gives ordinary=0 but TOTAL D = cash, not D=0', async () => {
    const report = await runWorker('r8-g06', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: ['symbol,date,open,high,low,close,adj_close,volume,currency',
          'X,2026-03-09,100,100,100,100,100,1,USD',
          'X,2026-03-13,100,100,100,100,100,1,USD'].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,,USD',
          'X,2026-03-10,capital_gain_distribution,2,,,USD',
          'X,2026-03-11,cash_dividend,3,,,USD'].join('\n'),
      },
    ], INCLUDES);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')
      .find((f) => f.eventDate === '2026-03-10')!;
    const joint = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.INTERVAL_JOINT')!;
    // Program is correct per §6.3 (TOTAL D = ordinary + capital
    // gain = cash); FIX7_REPORT:20 mislabels this group D=0.
    expect(joint.observed).toContain('2026-03-10: D=2');
    expect(allText(finding)).toContain('ordinary=0');
  });
});

describe('R8 Astra G-07 singular/plural in dropped-row templates', () => {
  it('one dropped row is not described with mixed singular/plural verbs', async () => {
    const report = await runWorker('r8-g07', [
      { role: 'prices', fileName: 'prices.csv', text: USD_PRICES },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,,USD',
          'X,2026-03-10,cash_dividend,bad,,,USD'].join('\n'),
      },
    ], INCLUDES);
    const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
    expect(allText(finding)).not.toContain('row(s) falls in the interval and were dropped');
  });
});
