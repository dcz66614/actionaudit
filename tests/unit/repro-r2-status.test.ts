// T013 fix-2 regression set (group fix2-2): migrated from
// evidence/review/repro-r2-candidates.test.ts (N-04, N-05) and
// repro-r2-astra.test.ts (N-06, N-08). Two assertions are rewritten
// under the fix-2 coordinator rulings (see FIX2_REPORT):
// - N-05: uniqueness now lives in the file identity
//   `${role}:${fileName}` (manifest keeps original names), so the
//   assertion checks identity uniqueness and that every RowRef
//   resolves to exactly one manifest entry — the §7.4 property the
//   original assertion proxied.
// - N-08: the ruling accepts the implementation's separation
//   condition, so recorded 21:10 with observed 1.9 stays
//   SUSPECTED_ANOMALY instead of confirming.
import { describe, expect, it } from 'vitest';
import { checkSplitEvent } from '../../src/core/split-audit';
import {
  DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport,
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

describe('N-04 distribution CONFIRMED under undeclared price basis', () => {
  it('double-count match does not CONFIRM while priceBasis is UNKNOWN', async () => {
    // cash 2 + capital gain 3; observed m = 0.92 = 1 - (2 + 2*3)/100
    // matches DOUBLE_COUNT. With priceBasis UNKNOWN the D/P_prev basis
    // pairing is undeclared (§6.5: CONFIRMED needs a declared basis;
    // session checks already downgrade CONFIRMED under UNKNOWN, R-08).
    const config: AuditConfig = { ...DECLARED, priceBasis: 'UNKNOWN' };
    const report = await runWorker('n-d', config, [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-10,100,100,100,100,92,1',
          'X,2026-03-11,100,100,100,100,100,1',
        ].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-11,cash_dividend,2,,',
          'X,2026-03-11,capital_gain_distribution,3,,',
        ].join('\n'),
      },
    ]);
    const dist = report.findings.find((f) => f.category === 'DISTRIBUTION');
    expect(dist?.status).not.toBe('CONFIRMED_INCONSISTENCY');
  });

  it('a plain mismatch also downgrades to SUSPECTED under UNKNOWN basis, and confirms when declared', async () => {
    const files = [
      {
        role: 'prices' as const, fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-10,100,100,100,100,90,1',
          'X,2026-03-11,100,100,100,100,100,1',
        ].join('\n'),
      },
      {
        role: 'actions' as const, fileName: 'actions.csv',
        text: [ACTION_HEADER, 'X,2026-03-11,cash_dividend,2,,'].join('\n'),
      },
    ];
    const unknown = await runWorker('n04-plain-unknown', { ...DECLARED, priceBasis: 'UNKNOWN' }, files);
    expect(unknown.findings.find((f) => f.category === 'DISTRIBUTION')?.status)
      .toBe('SUSPECTED_ANOMALY');
    const declared = await runWorker('n04-plain-declared', DECLARED, files);
    expect(declared.findings.find((f) => f.category === 'DISTRIBUTION')?.status)
      .toBe('CONFIRMED_INCONSISTENCY');
  });
});

describe('N-05 file identity double collision', () => {
  it('every RowRef resolves to exactly one manifest entry when a literal name equals an identity', async () => {
    const report = await runWorker('n-c', DECLARED, [
      {
        role: 'prices', fileName: 'actions:x.csv',
        text: [PRICE_HEADER, 'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
      },
      {
        role: 'actions', fileName: 'x.csv',
        text: [ACTION_HEADER, 'X,2026-03-10,cash_dividend,2,,'].join('\n'),
      },
      {
        role: 'intraday', fileName: 'x.csv',
        text: [INTRA_HEADER, 'X,2026-03-10,2026-03-10T10:00:00Z,regular,100,100,100,100,1'].join('\n'),
      },
    ]);
    // Spec-correct (§7.4, fix-2 ruling): identities are unique and each
    // RowRef.file is one of them, mapping to exactly one SHA-256.
    const identities = report.inputManifest.map((entry) => `${entry.role}:${entry.fileName}`);
    expect(new Set(identities).size).toBe(identities.length);
    const refs = report.findings.flatMap((f) => [
      ...f.supportingEvidence, ...f.counterEvidence,
    ]).flatMap((e) => e.rowRefs.map((r) => r.file));
    expect(refs.length).toBeGreaterThan(0);
    for (const ref of refs) {
      expect(identities.filter((identity) => identity === ref)).toHaveLength(1);
    }
  });

  it('identities stay unique for the Astra triple-collision shape', async () => {
    const report = await runWorker('n05-astra', DECLARED, [
      {
        role: 'prices', fileName: 'data.csv',
        text: [PRICE_HEADER, 'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
      },
      {
        role: 'actions', fileName: 'data.csv',
        text: [ACTION_HEADER, 'X,2026-03-10,cash_dividend,2,,'].join('\n'),
      },
      {
        role: 'intraday', fileName: 'prices:data.csv',
        text: [INTRA_HEADER, 'X,2026-03-10,2026-03-10T10:00:00Z,regular,100,100,100,100,1'].join('\n'),
      },
    ]);
    const identities = report.inputManifest.map((entry) => `${entry.role}:${entry.fileName}`);
    expect(new Set(identities).size).toBe(3);
    expect(identities).toContain('intraday:prices:data.csv');
  });
});

describe('N-06 non-numeric integer input classification', () => {
  it('volume "N/A" is input insufficiency, not a confirmed formula violation', async () => {
    const report = await runWorker('n06a', DECLARED, [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER, 'X,2026-03-10,100,100,100,100,100,N/A'].join('\n'),
      },
    ]);
    const validation = report.findings.filter((f) => f.category === 'VALIDATION');
    expect(validation.length).toBeGreaterThan(0);
    expect(validation.every((f) => f.status !== 'CONFIRMED_INCONSISTENCY')).toBe(true);
  });

  it('split_num "unknown" is input insufficiency, not a confirmed formula violation', async () => {
    const report = await runWorker('n06b', DECLARED, [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER, 'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, 'X,2026-03-10,stock_split,,unknown,1'].join('\n'),
      },
    ]);
    const validation = report.findings.filter((f) => f.category === 'VALIDATION');
    expect(validation.length).toBeGreaterThan(0);
    expect(validation.every((f) => f.status !== 'CONFIRMED_INCONSISTENCY')).toBe(true);
  });

  it('a parsed but misdirected split ratio still confirms (deterministic contradiction)', async () => {
    const report = await runWorker('n06c', DECLARED, [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER, 'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, 'X,2026-03-10,stock_split,,1,2'].join('\n'),
      },
    ]);
    const validation = report.findings.filter((f) => f.category === 'VALIDATION');
    expect(validation.some((f) => f.code === 'INVALID_SPLIT_RATIO'
      && f.status === 'CONFIRMED_INCONSISTENCY')).toBe(true);
  });
});

describe('N-08 alternative candidate separation condition (fix-2 ruling)', () => {
  it('recorded 21:10 with observed 1.9 stays SUSPECTED: the 2.0 candidate is not separated from 2.1', () => {
    const prices = parsePricesCsv([PRICE_HEADER,
      'X,2026-03-09,190,190,190,190,190,1',
      'X,2026-03-10,190,190,190,190,190,1',
      'X,2026-03-11,100,100,100,100,100,2',
      'X,2026-03-12,100,100,100,100,100,2',
    ].join('\n'), 'prices.csv');
    const actions = parseActionsCsv([ACTION_HEADER,
      'X,2026-03-11,stock_split,,21,10',
    ].join('\n'), 'actions.csv');
    const check = checkSplitEvent(prices.rows, actions.rows[0]!, DECLARED);
    // Fix-2 N-08 ruling: the separation condition stands. Candidate 2.0
    // is within 8% of the recorded 2.1, so observed 1.9 cannot
    // deterministically distinguish the candidate from the record.
    expect(check.conclusion).toBe('SUSPECTED_ANOMALY');
    expect(check.counterEvidence.some((e) => e.formulaId === 'SPLIT.PRICE_DEVIATION_UNCONFIRMED'))
      .toBe(true);
  });

  it('a separated alternative still confirms: recorded 3:1 with observed 2.0', () => {
    const prices = parsePricesCsv([PRICE_HEADER,
      'X,2026-03-09,200,200,200,200,200,1',
      'X,2026-03-10,200,200,200,200,200,1',
      'X,2026-03-11,100,100,100,100,100,2',
      'X,2026-03-12,100,100,100,100,100,2',
    ].join('\n'), 'prices.csv');
    const actions = parseActionsCsv([ACTION_HEADER,
      'X,2026-03-11,stock_split,,3,1',
    ].join('\n'), 'actions.csv');
    const check = checkSplitEvent(prices.rows, actions.rows[0]!, DECLARED);
    expect(check.conclusion).toBe('CONFIRMED_INCONSISTENCY');
    expect(check.counterEvidence.some((e) => e.formulaId === 'SPLIT.ALTERNATIVE_FACTOR_MATCH'))
      .toBe(true);
  });
});
