// T013 regression set: migrated from evidence/review repro tests
// (independent review findings; assertions unchanged unless noted).
import { describe, expect, it } from 'vitest';
import { checkDistributionEvents } from '../../src/core/distribution-audit';
import { DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport } from '../../src/core/types';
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

function bytes(text: string): ArrayBuffer {
  const encoded = new TextEncoder().encode(text);
  return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
}

async function runWorker(
  requestId: string,
  config: AuditConfig,
  files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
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

describe('R-02 split and cash distribution on the same ex-date', () => {
  it('combined split+dividend factor 0.49 is not a confirmed inconsistency', async () => {
    const report = await runWorker('r02', DECLARED, [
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
          'X,2026-03-11,stock_split,,2,1',
          'X,2026-03-11,cash_dividend,2,,',
        ].join('\n'),
      },
    ]);
    const dist = report.findings.find((f) => f.category === 'DISTRIBUTION');
    expect(dist?.status).not.toBe('CONFIRMED_INCONSISTENCY');
  });
});

describe('R-03 two ex-dates reuse one observation interval', () => {
  it('two weekend distributions of 2 are not both consistent on one 0.98 move', () => {
    const prices = parsePricesCsv([PRICE_HEADER,
      'X,2026-03-06,100,100,100,100,98,1',
      'X,2026-03-09,100,100,100,100,100,1',
    ].join('\n'), 'prices.csv');
    const actions = parseActionsCsv([ACTION_HEADER,
      'X,2026-03-07,cash_dividend,2,,',
      'X,2026-03-08,cash_dividend,2,,',
    ].join('\n'), 'actions.csv');
    const checks = checkDistributionEvents(prices.rows, actions.rows, DECLARED);
    for (const c of checks) {
    }
    // One observed 0.98 interval cannot independently verify two separate
    // distributions of 2 (combined expectation 0.96).
    expect(checks.every((c) => c.conclusion === 'CONSISTENT')).toBe(false);
  });
});

describe('R-05 same-day distribution with a missing amount', () => {
  it('distribution stays indeterminate when a same-day amount is missing', async () => {
    const report = await runWorker('r05', DECLARED, [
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
          'X,2026-03-09,cash_dividend,2,,',
          'X,2026-03-09,cash_dividend,,,',
        ].join('\n'),
      },
    ]);
    const dist = report.findings.find((f) => f.category === 'DISTRIBUTION');
    expect(dist?.status).toBe('INDETERMINATE');
  });
});

describe('R-06 INCLUDES_CAPITAL_GAINS source field counted once', () => {
  const config: AuditConfig = { ...DECLARED, dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS' };
  const actions = parseActionsCsv([ACTION_HEADER,
    'X,2026-03-11,cash_dividend,4.20,,',
    'X,2026-03-11,capital_gain_distribution,3.00,,',
  ].join('\n'), 'actions.csv');

  it('correct total-once factor 0.958 is consistent', () => {
    const prices = parsePricesCsv([PRICE_HEADER,
      'X,2026-03-10,100,100,100,100,95.8,1',
      'X,2026-03-11,100,100,100,100,100,1',
    ].join('\n'), 'prices.csv');
    const [check] = checkDistributionEvents(prices.rows, actions.rows, config);
    expect(check?.conclusion).toBe('CONSISTENT');
  });

  it('double-counted factor 0.928 is a confirmed double count', () => {
    const prices = parsePricesCsv([PRICE_HEADER,
      'X,2026-03-10,100,100,100,100,92.8,1',
      'X,2026-03-11,100,100,100,100,100,1',
    ].join('\n'), 'prices.csv');
    const [check] = checkDistributionEvents(prices.rows, actions.rows, config);
    expect(check?.conclusion).toBe('CONFIRMED_INCONSISTENCY');
    expect(check?.code).toBe('CAPITAL_GAIN_DOUBLE_COUNT');
  });
});

describe('R-09 UNKNOWN price basis still yields distribution CONSISTENT', () => {
  it('unknown price basis keeps the distribution conclusion conditional', () => {
    const prices = parsePricesCsv([PRICE_HEADER,
      'X,2026-03-06,100,100,100,100,98,1',
      'X,2026-03-09,100,100,100,100,100,1',
    ].join('\n'), 'prices.csv');
    const actions = parseActionsCsv([ACTION_HEADER,
      'X,2026-03-09,cash_dividend,2,,',
    ].join('\n'), 'actions.csv');
    const [check] = checkDistributionEvents(prices.rows, actions.rows, {
      ...DECLARED, priceBasis: 'UNKNOWN',
    });
    expect(check?.conclusion).not.toBe('CONSISTENT');
  });
});

describe('R-16 cumulative theoretical chain restarts after a gap', () => {
  it('a broken cumulative chain stays uncomputable', () => {
    const prices = parsePricesCsv([PRICE_HEADER,
      'X,2026-03-06,100,100,100,100,98,1',
      'X,2026-03-09,100,100,100,100,100,1',
    ].join('\n'), 'prices.csv');
    const actions = parseActionsCsv([ACTION_HEADER,
      'X,2026-03-05,cash_dividend,2,,',
      'X,2026-03-09,cash_dividend,2,,',
    ].join('\n'), 'actions.csv');
    const checks = checkDistributionEvents(prices.rows, actions.rows, DECLARED);
    const second = checks[1];
    const total = second?.interpretations.find((i) => i.kind === 'TOTAL');
    expect(total?.cumulativeTheoreticalMultiplier).toBeUndefined();
  });
});
