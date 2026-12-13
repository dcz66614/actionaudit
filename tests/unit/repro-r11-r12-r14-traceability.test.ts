// T013 regression set: migrated from evidence/review repro tests
// (independent review findings; assertions unchanged unless noted).
import { describe, expect, it } from 'vitest';
import { validationFindingDrafts } from '../../src/core/evidence';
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

const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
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

describe('R-11 identical file names make RowRefs ambiguous', () => {
  it('every row ref resolves to exactly one manifest hash', async () => {
    const report = await runWorker('r11', DECLARED, [
      {
        role: 'prices', fileName: 'same.csv',
        text: [PRICE_HEADER,
          'X,2026-03-06,100,100,100,100,100,1',
          'X,2026-03-09,50,50,50,50,50,2',
        ].join('\n'),
      },
      {
        role: 'actions', fileName: 'same.csv',
        text: [ACTION_HEADER, 'X,2026-03-09,stock_split,,2,1'].join('\n'),
      },
    ]);
    const split = report.findings.find((f) => f.category === 'SPLIT');
    const refs = [...(split?.supportingEvidence ?? []), ...(split?.counterEvidence ?? [])]
      .flatMap((e) => e.rowRefs.map((r) => `${e.formulaId} ${r.file}:${r.row}`));
    // Fix-2 N-05 supersedes the R-11 collision-only scheme: the manifest
    // keeps original names (both files are 'same.csv'), and uniqueness
    // lives in the identity `${role}:${fileName}` that RowRefs carry.
    const identities = report.inputManifest.map((m) => `${m.role}:${m.fileName}`);
    expect(new Set(identities).size).toBe(identities.length);
    expect(refs.some((r) => r.includes('prices:same.csv:'))).toBe(true);
    expect(refs.some((r) => r.includes('actions:same.csv:'))).toBe(true);
  });
});

describe('R-12 session finding omits daily and unknown-bar row refs', () => {
  it('indeterminate session evidence cites the daily row and the unknown bar', async () => {
    const report = await runWorker('r12', DECLARED, [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER, 'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
      },
      {
        role: 'intraday', fileName: 'intraday.csv',
        text: [INTRADAY_HEADER,
          'X,2026-03-10,2026-03-10T12:00:00Z,regular,100,100,100,100,1',
          'X,2026-03-10,2026-03-10T13:00:00Z,unknown,100,100,100,100,1',
        ].join('\n'),
      },
    ]);
    const session = report.findings.find((f) => f.category === 'SESSION');
    const refs = [...(session?.supportingEvidence ?? []), ...(session?.counterEvidence ?? [])]
      .flatMap((e) => e.rowRefs.map((r) => `${r.file}:${r.row}`));
    expect(session?.status).toBe('INDETERMINATE');
    // Fix-2 N-05: RowRef.file is the identity `${role}:${fileName}`.
    expect(refs).toContain('prices:prices.csv:2');
    expect(refs).toContain('intraday:intraday.csv:3');
  });
});

describe('R-14 input-insufficiency errors become confirmed inconsistencies', () => {
  it('a missing session label alone does not confirm an inconsistency', async () => {
    const report = await runWorker('r14', DECLARED, [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER, 'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
      },
      {
        role: 'intraday', fileName: 'intraday.csv',
        text: [INTRADAY_HEADER,
          'X,2026-03-10,2026-03-10T12:00:00Z,regular,100,100,100,100,1',
          'X,2026-03-10,2026-03-10T13:00:00Z,,100,100,100,100,1',
        ].join('\n'),
      },
    ]);
    const validation = report.findings.filter((f) => f.category === 'VALIDATION');
    expect(validation.every((f) => f.status !== 'CONFIRMED_INCONSISTENCY')).toBe(true);
  });

  it('an oversized-file error is indeterminate, not a formula violation', () => {
    const drafts = validationFindingDrafts(
      [{ code: 'FILE_TOO_LARGE', severity: 'ERROR', file: 'prices.csv', message: 'too large' }],
      { prices: [], actions: [], intraday: [], manifest: [] },
    );
    expect(drafts[0]?.status).toBe('INDETERMINATE');
  });
});
