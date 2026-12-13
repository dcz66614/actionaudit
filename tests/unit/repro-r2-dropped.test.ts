// T013 fix-2 regression set (group fix2-1): migrated from
// evidence/review/repro-r2-astra.test.ts (N-01, N-02A/B, N-03, N-07)
// and repro-r2-candidates.test.ts (N-13, N-14, N-15). Assertions are
// unchanged; the N-07 dropped-row literal gains the structured `role`
// field the fix-2 DroppedRow contract requires. Additional tests at the
// end cover ruling branches the round-2 repro set did not exercise.
import { describe, expect, it } from 'vitest';
import { checkDistributionEvents } from '../../src/core/distribution-audit';
import {
  DEFAULT_AUDIT_CONFIG, validateAuditReportShape,
  type AuditConfig, type AuditReport,
} from '../../src/core/types';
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
  config: AuditConfig,
  files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
  defaultSymbol?: string,
): Promise<AuditReport> {
  const responses: WorkerResponse[] = [];
  const request: WorkerRequest = {
    type: 'AUDIT',
    requestId,
    config,
    ...(defaultSymbol !== undefined ? { defaultSymbol } : {}),
    files: files.map((f) => ({ role: f.role, fileName: f.fileName, bytes: bytes(f.text) })),
  };
  await handleAuditRequest(request, (r) => responses.push(r));
  const result = responses.find((r) => r.type === 'RESULT');
  if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
  return result.report;
}

describe('N-01 dropped cash row in a shared observation interval', () => {
  it('both interval members downgrade when one member amount is missing', async () => {
    const report = await runWorker('n01', DECLARED, [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-06,100,100,100,100,98,1',
          'X,2026-03-09,100,100,100,100,100,1',
        ].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-07,cash_dividend,2,,',
          'X,2026-03-08,cash_dividend,,,',
        ].join('\n'),
      },
    ]);
    const dists = report.findings.filter((f) => f.category === 'DISTRIBUTION');
    // Spec-correct (§6.3/§6.5): the shared interval input is incomplete,
    // so no member may be CONSISTENT.
    expect(dists.length).toBeGreaterThan(0);
    expect(dists.every((f) => f.status !== 'CONSISTENT')).toBe(true);
  });
});

describe('N-02A calendar-invalid session_date in a dropped row', () => {
  it('a 2026-02-30 intraday row downgrades the valid session day', async () => {
    const report = await runWorker('n02a', DECLARED, [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER, 'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
      },
      {
        role: 'intraday', fileName: 'intraday.csv',
        text: [INTRA_HEADER,
          'X,2026-03-10,2026-03-10T10:00:00Z,regular,100,100,100,100,1',
          'X,2026-02-30,2026-02-30T10:00:00Z,regular,100,100,100,100,1',
        ].join('\n'),
      },
    ]);
    const session = report.findings.find(
      (f) => f.category === 'SESSION' && f.eventDate === '2026-03-10',
    );
    // Spec-correct (§6.4/§6.5): the unattributable dropped row cannot be
    // ruled out for the valid day.
    expect(session?.status).not.toBe('CONSISTENT');
  });
});

describe('N-02B empty symbol cell with defaultSymbol set', () => {
  it('the dropped row is not silently attributed to the default symbol only', async () => {
    const report = await runWorker('n02b', DECLARED, [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER, 'BBB,2026-03-10,100,100,100,100,100,1'].join('\n'),
      },
      {
        role: 'intraday', fileName: 'intraday.csv',
        text: [INTRA_HEADER,
          'BBB,2026-03-10,2026-03-10T10:00:00Z,regular,100,100,100,100,1',
          ',2026-03-10,2026-03-10T11:00:00Z,,100,100,100,100,1',
        ].join('\n'),
      },
    ], 'AAA');
    const session = report.findings.find(
      (f) => f.category === 'SESSION' && f.symbol === 'BBB',
    );
    // Spec-correct: the symbol column is mapped, so an empty symbol cell
    // is unattributable; BBB cannot be verified CONSISTENT.
    expect(session?.status).not.toBe('CONSISTENT');
  });
});

describe('N-03 synthetic group evidence refs', () => {
  it('report shape stays valid when every cash row of a date was dropped', async () => {
    const report = await runWorker('n03', DECLARED, [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-10,100,100,100,100,98,1',
          'X,2026-03-11,100,100,100,100,100,1',
        ].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, 'X,2026-03-11,cash_dividend,,,'].join('\n'),
      },
    ]);
    expect(validateAuditReportShape(report)).toEqual([]);
    const dist = report.findings.find((f) => f.category === 'DISTRIBUTION');
    expect(dist).toBeDefined();
    for (const evidence of [...(dist?.supportingEvidence ?? []), ...(dist?.counterEvidence ?? [])]) {
      expect(evidence.rowRefs.length).toBeGreaterThan(0);
    }
  });
});

describe('N-07 theoretical cumulative chain with a missing amount', () => {
  it('theoretical cumulative stays undefined after a missing-amount interval', () => {
    const prices = parsePricesCsv([PRICE_HEADER,
      'X,2026-03-09,100,100,100,100,98,1',
      'X,2026-03-10,100,100,100,100,100,1',
      'X,2026-03-11,100,100,100,100,100,1',
      'X,2026-03-12,100,100,100,100,100,1',
    ].join('\n'), 'prices.csv');
    const actions = parseActionsCsv([ACTION_HEADER,
      'X,2026-03-10,cash_dividend,2,,',
      'X,2026-03-11,cash_dividend,,,',
      'X,2026-03-12,cash_dividend,3,,',
    ].join('\n'), 'actions.csv');
    // Feed the dropped middle row through the droppedActions channel the
    // way the worker does (validation drops it for MISSING_ACTION_FIELD).
    const checks = checkDistributionEvents(prices.rows, actions.rows, DECLARED, [
      {
        role: 'actions', file: 'actions.csv', row: 3, code: 'MISSING_ACTION_FIELD',
        symbol: 'X', exDate: '2026-03-11', actionType: 'cash_dividend',
        reliableSymbol: true, reliableDate: true, reliableActionType: true,
      },
    ]);
    const third = checks.find((c) => c.exDate === '2026-03-12');
    // Spec-correct (R-16): an uncomputable theoretical link breaks the
    // theoretical chain; it must not continue as if the amount were 0.
    const total = third?.interpretations.find((i) => i.kind === 'TOTAL');
    expect(total?.cumulativeTheoreticalMultiplier).toBeUndefined();
  });
});

describe('N-13 dropped split record inside a distribution interval', () => {
  it('distribution is not CONFIRMED when the interval split record was dropped as unusable', async () => {
    // 2:1 split + cash dividend 2 on 2026-03-11; combined factor 0.49 is
    // correct, but the split row lacks split_den and is dropped by
    // validation, so the split factor is unknown to the distribution check.
    const report = await runWorker('n-a', DECLARED, [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-10,100,100,100,100,49,1',
          'X,2026-03-11,49,49,49,49,49,2',
        ].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-11,stock_split,,2,',
          'X,2026-03-11,cash_dividend,2,,',
        ].join('\n'),
      },
    ]);
    const dist = report.findings.find((f) => f.category === 'DISTRIBUTION');
    // Spec-correct: the split factor in the interval is unknown, so the
    // distribution cannot be confirmed inconsistent (§6.5).
    expect(dist?.status).not.toBe('CONFIRMED_INCONSISTENCY');
  });
});

describe('N-14 dropped action row with unrecognized action_type', () => {
  it('distribution is not CONSISTENT when a same-date row of unknown type was dropped', async () => {
    const report = await runWorker('n-b', DECLARED, [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-10,100,100,100,100,98,1',
          'X,2026-03-11,100,100,100,100,100,1',
        ].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-11,cash_dividend,2,,',
          'X,2026-03-11,dividnd,5,,',
        ].join('\n'),
      },
    ]);
    const dist = report.findings.find((f) => f.category === 'DISTRIBUTION');
    // Spec-correct: the dropped row may be a cash distribution of unknown
    // amount; the same-date total is unknown (§6.3/§6.5, R-05 principle).
    expect(dist?.status).not.toBe('CONSISTENT');
  });
});

describe('N-15 dropped price row inside a split window', () => {
  it('split is not CONSISTENT when a post-window price row was dropped', async () => {
    const report = await runWorker('n-e', DECLARED, [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,100,1',
          'X,2026-03-10,100,100,100,100,100,1',
          'X,2026-03-11,50,50,50,50,50,2',
          'X,2026-03-12,50,50,50,abc,50,2',
          'X,2026-03-13,50,50,50,50,50,2',
        ].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, 'X,2026-03-11,stock_split,,2,1'].join('\n'),
      },
    ]);
    const split = report.findings.find((f) => f.category === 'SPLIT');
    // Spec-correct (§6.5 sufficient input): a dropped row inside the
    // judged window means the window input is incomplete.
    expect(split?.status).not.toBe('CONSISTENT');
  });
});

// --- Fix-2 ruling branches beyond the round-2 repro set ---------------

describe('fix2-1 dropped price row inside a distribution interval', () => {
  it('downgrades a CONSISTENT distribution to INDETERMINATE', async () => {
    const report = await runWorker('f21-dist-price', DECLARED, [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-10,100,100,100,100,98,1',
          'X,2026-03-11,100,100,100,abc,100,1',
          'X,2026-03-12,100,100,100,100,100,1',
        ].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, 'X,2026-03-12,cash_dividend,2,,'].join('\n'),
      },
    ]);
    const dist = report.findings.find((f) => f.category === 'DISTRIBUTION');
    expect(dist?.status).toBe('INDETERMINATE');
    const refs = [...(dist?.supportingEvidence ?? []), ...(dist?.counterEvidence ?? [])]
      .flatMap((e) => e.rowRefs.map((r) => r.row));
    expect(refs).toContain(3);
  });

  it('downgrades a CONFIRMED distribution to SUSPECTED', async () => {
    const report = await runWorker('f21-dist-price-confirm', DECLARED, [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-10,100,100,100,100,90,1',
          'X,2026-03-11,100,100,100,abc,100,1',
          'X,2026-03-12,100,100,100,100,100,1',
        ].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, 'X,2026-03-12,cash_dividend,2,,'].join('\n'),
      },
    ]);
    const dist = report.findings.find((f) => f.category === 'DISTRIBUTION');
    expect(dist?.status).toBe('SUSPECTED_ANOMALY');
  });

  it('a dropped price row in one interval does not downgrade another interval', async () => {
    const report = await runWorker('f21-dist-price-isolated', DECLARED, [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,98,1',
          'X,2026-03-10,100,100,100,100,100,1',
          'X,2026-03-11,100,100,100,abc,100,1',
          'X,2026-03-12,100,100,100,100,100,1',
        ].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, 'X,2026-03-10,cash_dividend,2,,'].join('\n'),
      },
    ]);
    const dist = report.findings.find((f) => f.category === 'DISTRIBUTION');
    expect(dist?.status).toBe('CONSISTENT');
  });
});

describe('fix2-1 dropped split record inside a split window', () => {
  it('downgrades the recorded split check whose window covers the dropped split ex-date', async () => {
    const report = await runWorker('f21-split-dropped-split', DECLARED, [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,100,1',
          'X,2026-03-10,100,100,100,100,100,1',
          'X,2026-03-11,50,50,50,50,50,2',
          'X,2026-03-12,50,50,50,50,50,2',
          'X,2026-03-13,50,50,50,50,50,2',
        ].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-11,stock_split,,2,1',
          'X,2026-03-12,stock_split,,3,',
        ].join('\n'),
      },
    ]);
    const split = report.findings.find(
      (f) => f.category === 'SPLIT' && f.eventDate === '2026-03-11',
    );
    expect(split?.status).toBe('INDETERMINATE');
  });
});

describe('fix2-1 unattributable dropped rows', () => {
  it('a cash row with an unextractable ex-date downgrades every interval of its symbol', async () => {
    const report = await runWorker('f21-cash-no-exdate', DECLARED, [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-10,100,100,100,100,98,1',
          'X,2026-03-11,100,100,100,100,100,1',
        ].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-11,cash_dividend,2,,',
          'X,not-a-date,cash_dividend,5,,',
        ].join('\n'),
      },
    ]);
    const dist = report.findings.find((f) => f.category === 'DISTRIBUTION');
    expect(dist?.status).toBe('INDETERMINATE');
  });

  it('a price row with an unextractable date downgrades the split check', async () => {
    const report = await runWorker('f21-price-no-date', DECLARED, [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,100,1',
          'X,2026-03-10,100,100,100,100,100,1',
          'X,2026-03-11,50,50,50,50,50,2',
          'X,2026-03-12,50,50,50,50,50,2',
          'X,bad-date,50,50,50,50,50,2',
        ].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, 'X,2026-03-11,stock_split,,2,1'].join('\n'),
      },
    ]);
    const split = report.findings.find((f) => f.category === 'SPLIT');
    expect(split?.status).toBe('INDETERMINATE');
  });
});

describe('fix2-1 N-07 chain independence', () => {
  it('the observed chain continues while the theoretical chain is broken', () => {
    const prices = parsePricesCsv([PRICE_HEADER,
      'X,2026-03-09,100,100,100,100,98,1',
      'X,2026-03-10,100,100,100,100,100,1',
      'X,2026-03-11,100,100,100,100,100,1',
      'X,2026-03-12,100,100,100,100,100,1',
    ].join('\n'), 'prices.csv');
    const actions = parseActionsCsv([ACTION_HEADER,
      'X,2026-03-10,cash_dividend,2,,',
      'X,2026-03-11,cash_dividend,,,',
      'X,2026-03-12,cash_dividend,3,,',
    ].join('\n'), 'actions.csv');
    const checks = checkDistributionEvents(prices.rows, actions.rows, DECLARED, [
      {
        role: 'actions', file: 'actions.csv', row: 3, code: 'MISSING_ACTION_FIELD',
        symbol: 'X', exDate: '2026-03-11', actionType: 'cash_dividend',
        reliableSymbol: true, reliableDate: true, reliableActionType: true,
      },
    ]);
    const third = checks.find((c) => c.exDate === '2026-03-12');
    expect(third?.cumulativeObservedMultiplier).toBeDefined();
    const second = checks.find((c) => c.exDate === '2026-03-11');
    expect(second?.interpretations.find((i) => i.kind === 'TOTAL')?.theoreticalMultiplier)
      .toBeUndefined();
  });
});
