// T013 regression set: migrated from evidence/review repro tests
// (independent review findings; assertions unchanged unless noted).
import { describe, expect, it } from 'vitest';
import { checkSessions } from '../../src/core/session-audit';
import { DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport } from '../../src/core/types';
import { parseIntradayCsv, parsePricesCsv } from '../../src/io/csv';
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
const INTRADAY_HEADER = 'symbol,session_date,timestamp,session,open,high,low,close,volume';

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

const DAILY = [PRICE_HEADER, 'X,2026-03-10,100,100,100,100,100,1'].join('\n');

describe('R-04 missing session label row is dropped before session check', () => {
  it('session is not consistent when a same-day bar has no label', async () => {
    const report = await runWorker('r04', DECLARED, [
      { role: 'prices', fileName: 'prices.csv', text: DAILY },
      {
        role: 'intraday', fileName: 'intraday.csv',
        text: [INTRADAY_HEADER,
          'X,2026-03-10,2026-03-10T12:00:00Z,regular,100,100,100,100,1',
          'X,2026-03-10,2026-03-10T13:00:00Z,,100,100,100,100,1',
        ].join('\n'),
      },
    ]);
    const session = report.findings.find((f) => f.category === 'SESSION');
    expect(session?.status).not.toBe('CONSISTENT');
  });
});

describe('R-08 UNKNOWN price/volume bases still yield session CONSISTENT', () => {
  it('default UNKNOWN config keeps the session conclusion conditional', async () => {
    const report = await runWorker('r08', { ...DEFAULT_AUDIT_CONFIG }, [
      { role: 'prices', fileName: 'prices.csv', text: DAILY },
      {
        role: 'intraday', fileName: 'intraday.csv',
        text: [INTRADAY_HEADER,
          'X,2026-03-10,2026-03-10T12:00:00Z,regular,100,100,100,100,1',
        ].join('\n'),
      },
    ]);
    const session = report.findings.find((f) => f.category === 'SESSION');
    expect(session?.status).not.toBe('CONSISTENT');
  });
});

describe('R-10 sub-millisecond timestamps lose ordering precision', () => {
  it('earlier sub-ms bar provides the open', () => {
    const prices = parsePricesCsv([PRICE_HEADER,
      'X,2026-03-10,100,110,100,110,110,2',
    ].join('\n'), 'prices.csv');
    const intraday = parseIntradayCsv([INTRADAY_HEADER,
      'X,2026-03-10,2026-03-10T12:00:00.0002Z,regular,110,110,110,110,1',
      'X,2026-03-10,2026-03-10T12:00:00.0001Z,regular,100,100,100,100,1',
    ].join('\n'), 'intraday.csv');
    const [check] = checkSessions(prices.rows, intraday.rows, DECLARED);
    expect(check?.conclusion).toBe('CONSISTENT');
  });
});

describe('R-17 session evidence text contradicts the comparison result', () => {
  it('all-aggregate evidence does not claim regular differs when both match', () => {
    const prices = parsePricesCsv([PRICE_HEADER,
      'X,2026-03-10,100,100,100,100,100,1',
    ].join('\n'), 'prices.csv');
    const intraday = parseIntradayCsv([INTRADAY_HEADER,
      'X,2026-03-10,2026-03-10T12:00:00Z,regular,100,100,100,100,1',
      'X,2026-03-10,2026-03-10T13:00:00Z,post,100,100,100,100,0',
    ].join('\n'), 'intraday.csv');
    const [check] = checkSessions(prices.rows, intraday.rows, DECLARED);
    const all = [...(check?.supportingEvidence ?? []), ...(check?.counterEvidence ?? [])]
      .find((e) => e.formulaId === 'SESSION.ALL_AGGREGATE');
    expect(check?.conclusion).toBe('CONSISTENT');
    expect(all?.explanation).not.toContain('regular-only aggregation differs');
  });
});
