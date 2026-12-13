// T013 regression set: migrated from evidence/review repro tests
// (independent review findings; assertions unchanged unless noted).
import { describe, expect, it } from 'vitest';
import { DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport } from '../../src/core/types';
import { handleAuditRequest } from '../../src/worker/audit.worker';
import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';

const DECLARED: AuditConfig = {
  ...DEFAULT_AUDIT_CONFIG,
  priceBasis: 'UNADJUSTED',
  volumeBasis: 'UNADJUSTED',
  adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
  dividendsFieldSemantics: 'ORDINARY_ONLY',
};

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

const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';

describe('R-01 adjacent splits contaminate median windows', () => {
  it('two correct consecutive 2:1 splits produce no confirmed inconsistency', async () => {
    const report = await runWorker('r01', DECLARED, [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-10,100,100,100,100,100,1',
          'X,2026-03-11,50,50,50,50,50,2',
          'X,2026-03-12,25,25,25,25,25,4',
        ].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-11,stock_split,,2,1',
          'X,2026-03-12,stock_split,,2,1',
        ].join('\n'),
      },
    ]);
    const splits = report.findings.filter((f) => f.category === 'SPLIT');
    expect(splits.some((f) => f.status === 'CONFIRMED_INCONSISTENCY')).toBe(false);
  });
});

describe('R-15 non-trading-day split exDate is replaced in the finding', () => {
  it('finding eventDate keeps the declared exDate 2026-03-07', async () => {
    const report = await runWorker('r15', DECLARED, [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-06,100,100,100,100,100,1',
          'X,2026-03-09,50,50,50,50,50,2',
        ].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, 'X,2026-03-07,stock_split,,2,1'].join('\n'),
      },
    ]);
    const splits = report.findings.filter((f) => f.category === 'SPLIT');
    expect(splits).toHaveLength(1);
    expect(splits[0]?.eventDate).toBe('2026-03-07');
  });
});

describe('R-13 UNKNOWN bases drop price row references from split evidence', () => {
  it('observed ratio evidence cites the price rows it was computed from', async () => {
    const report = await runWorker('r13', { ...DEFAULT_AUDIT_CONFIG }, [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-06,100,100,100,100,100,1',
          'X,2026-03-09,50,50,50,50,50,2',
        ].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, 'X,2026-03-09,stock_split,,2,1'].join('\n'),
      },
    ]);
    const split = report.findings.find((f) => f.category === 'SPLIT');
    const refs = [...(split?.supportingEvidence ?? []), ...(split?.counterEvidence ?? [])]
      .flatMap((e) => e.rowRefs.map((r) => `${r.file}:${r.row}`));
    expect(split?.status).toBe('INDETERMINATE');
    // Fix-2 N-05: RowRef.file is the identity `${role}:${fileName}`.
    expect(refs.some((r) => r.startsWith('prices:prices.csv:'))).toBe(true);
  });
});
