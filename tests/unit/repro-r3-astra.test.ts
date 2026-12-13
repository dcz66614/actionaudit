// Migrated from evidence/review/ after fix-3 turned every assertion green;
// assertions unchanged. Regression set for M-01..M-07 + M-10.
// T013 round 3: coordinator reproductions of Astra findings
// M-01..M-07 (evidence/review/astra_final_round3.md) plus M-10
// (signed-integer classification, from Astra's observation).
// Assertions state spec-correct behaviour; a failing assertion
// reproduces the defect through the real Worker pipeline.
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_AUDIT_CONFIG, validateAuditReportShape,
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
const INTRA_HEADER = 'symbol,session_date,timestamp,session,open,high,low,close,volume';

function bytes(text: string): ArrayBuffer {
  const encoded = new TextEncoder().encode(text);
  return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
}

async function runWorker(
  requestId: string,
  files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
): Promise<AuditReport> {
  const responses: WorkerResponse[] = [];
  const request: WorkerRequest = {
    type: 'AUDIT',
    requestId,
    config: DECLARED,
    files: files.map((f) => ({ role: f.role, fileName: f.fileName, bytes: bytes(f.text) })),
  };
  await handleAuditRequest(request, (r) => responses.push(r));
  const result = responses.find((r) => r.type === 'RESULT');
  if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
  return result.report;
}

const byCategory = (report: AuditReport, category: string, symbol?: string) =>
  report.findings.filter((f) => f.category === category && (symbol === undefined || f.symbol === symbol));

describe('M-01 multiple malformed fields in one record', () => {
  it('second malformed field (symbol) must not be trusted for session attribution', async () => {
    const report = await runWorker('m01a', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,2'].join('\n'),
      },
      {
        role: 'intraday', fileName: 'intraday.csv',
        text: [`note,${INTRA_HEADER}`,
          'a,X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
          '"a"b,"Y"z,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2'].join('\n'),
      },
    ]);
    const xSession = byCategory(report, 'SESSION', 'X');
    expect(xSession.length).toBeGreaterThan(0);
    // The recovered symbol "Yz" is a guess; the row is unattributable
    // and must downgrade X's session check too.
    expect(xSession.every((f) => f.status !== 'CONSISTENT')).toBe(true);
  });

  it('second malformed field (action_type) must not be trusted as known cash', async () => {
    const prices = [PRICE_HEADER,
      'X,2026-03-09,100,100,100,100,100,1',
      'X,2026-03-10,50,50,50,50,50,2'].join('\n');
    const report = await runWorker('m01b', [
      { role: 'prices', fileName: 'prices.csv', text: prices },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,stock_split,,2,1',
          '"X"z,2026-03-10,"cash_"dividend,2,,'].join('\n'),
      },
    ]);
    // action_type recovered as cash_dividend is a guess; the row may
    // be a split, so the split check must downgrade as well.
    expect(byCategory(report, 'SPLIT', 'X').every((f) => f.status !== 'CONSISTENT')).toBe(true);
    expect(byCategory(report, 'DISTRIBUTION', 'X').every((f) => f.status !== 'CONSISTENT')).toBe(true);
  });
});

describe('M-02 unterminated quote swallowing later records', () => {
  it('a swallowed conflicting bar must not leave the session CONSISTENT', async () => {
    const prices = [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,2'].join('\n');
    const control = await runWorker('m02-control', [
      { role: 'prices', fileName: 'prices.csv', text: prices },
      {
        role: 'intraday', fileName: 'intraday.csv',
        text: [INTRA_HEADER,
          'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
          'X,2026-03-10,2026-03-10T11:00:00Z,regular,70,70,70,70,2'].join('\n'),
      },
    ]);
    expect(byCategory(control, 'SESSION', 'X')[0]?.status).toBe('CONFIRMED_INCONSISTENCY');

    const report = await runWorker('m02', [
      { role: 'prices', fileName: 'prices.csv', text: prices },
      {
        role: 'intraday', fileName: 'intraday.csv',
        text: [INTRA_HEADER,
          'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
          'Y,2026-03-10,"bad',
          'X,2026-03-10,2026-03-10T11:00:00Z,regular,70,70,70,70,2'].join('\n'),
      },
    ]);
    // The unparsed tail may contain X records; X cannot be verified.
    expect(byCategory(report, 'SESSION', 'X').every((f) => f.status !== 'CONSISTENT')).toBe(true);
  });
});

describe('M-03 dropped daily bar must reach the session check', () => {
  const intraday = [INTRA_HEADER,
    'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2'].join('\n');
  const dupA = 'X,2026-03-10,50,50,50,50,50,2';
  const dupB = 'X,2026-03-10,70,70,70,70,50,2';

  it('conflicting duplicate daily bars: session is INDETERMINATE in both orders', async () => {
    for (const [id, rows] of [['m03a', [dupA, dupB]], ['m03b', [dupB, dupA]]] as const) {
      const report = await runWorker(id, [
        { role: 'prices', fileName: 'prices.csv', text: [PRICE_HEADER, ...rows].join('\n') },
        { role: 'intraday', fileName: 'intraday.csv', text: intraday },
      ]);
      const session = byCategory(report, 'SESSION', 'X')[0];
      expect(session?.status).toBe('INDETERMINATE');
      const refs = [
        ...session!.supportingEvidence.flatMap((e) => e.rowRefs),
        ...session!.counterEvidence.flatMap((e) => e.rowRefs),
      ];
      // The dropped competing daily bar (physical row 3) is cited.
      expect(refs).toContainEqual({ file: 'prices:prices.csv', row: 3 });
    }
  });
});

describe('M-04 whole-file rejection evidence', () => {
  it('an over-limit actions file marks split hypotheses as lacking action input', async () => {
    const prices = [PRICE_HEADER,
      'X,2026-03-09,100,100,100,100,100,1',
      'X,2026-03-10,50,50,50,50,50,2'].join('\n');
    const actions = [ACTION_HEADER, 'X,2026-03-10,stock_split,,2,1',
      ...Array.from({ length: 10000 }, () => 'X,2026-03-10,cash_dividend,2,,')].join('\n');
    const report = await runWorker('m04', [
      { role: 'prices', fileName: 'prices.csv', text: prices },
      { role: 'actions', fileName: 'actions.csv', text: actions },
    ]);
    expect(report.findings.some((f) => f.code === 'TOO_MANY_ROWS')).toBe(true);
    const split = byCategory(report, 'SPLIT', 'X')[0];
    expect(split).toBeDefined();
    expect(split!.status).not.toBe('CONSISTENT');
    const missing = split!.missingEvidence.join(' ');
    // The hypothesis must not assert that no record exists when the
    // actions file was rejected unread.
    expect(missing).toMatch(/unavailable|rejected|over.*limit|TOO_MANY_ROWS/i);
  });
});

describe('M-05 reliable date must bound unattributable cash propagation', () => {
  it('dropped cash row dated after the interval does not downgrade it', async () => {
    const report = await runWorker('m05', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,98,1',
          'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,',
          ',2026-03-11,cash_dividend,2,,'].join('\n'),
      },
    ]);
    const dist = byCategory(report, 'DISTRIBUTION', 'X')
      .find((f) => f.eventDate === '2026-03-10');
    expect(dist?.status).toBe('CONSISTENT');
  });
});

describe('M-06 unattributable split row evidence wording', () => {
  it('missingEvidence does not claim the row is certainly inside the interval', async () => {
    const report = await runWorker('m06', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,98,1',
          'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,',
          'X,xxx,stock_split,,x,1'].join('\n'),
      },
    ]);
    const dist = byCategory(report, 'DISTRIBUTION', 'X')[0];
    expect(dist?.status).toBe('INDETERMINATE');
    expect(dist!.missingEvidence.join(' ')).not.toContain('inside the observation interval were dropped');
  });
});

describe('M-07 manifest row count for blank-but-erroneous records', () => {
  it('an unterminated lone quote counts as a data record', async () => {
    const report = await runWorker('m07', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,2'].join('\n'),
      },
      {
        role: 'intraday', fileName: 'intraday.csv',
        text: [INTRA_HEADER,
          'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
          '"'].join('\n'),
      },
    ]);
    const entry = report.inputManifest.find((e) => e.role === 'intraday');
    expect(entry?.rowCount).toBe(2);
    expect(validateAuditReportShape(report)).toEqual([]);
  });
});

describe('M-10 signed integer classification (coordinator elevation of Astra observation)', () => {
  it('volume=-1 is a parsed domain violation (CONFIRMED), not a parse failure', async () => {
    const report = await runWorker('m10', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,-1'].join('\n'),
      },
    ]);
    const validation = report.findings.find((f) => f.category === 'VALIDATION');
    expect(validation?.code).toBe('INVALID_VOLUME');
    expect(validation?.status).toBe('CONFIRMED_INCONSISTENCY');
  });
});
