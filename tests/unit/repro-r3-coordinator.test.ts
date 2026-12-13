// Migrated from evidence/review/ after fix-3 turned every assertion green;
// assertions unchanged. Regression set for M-08/M-09 + propagation controls.
// T013 round 3 coordinator probes: droppedRows propagation matrix
// combinations + candidate defects spotted while reading the fix-2
// code. Assertions state spec-correct behaviour (PROJECT_BOOK
// §6.3/§6.5, Plan §0: dropped rows only downgrade, never upgrade;
// unreliable attribution is treated as unattributable). A failing
// assertion reproduces a defect; passing control assertions pin
// correct boundary behaviour.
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

const splitFinding = (report: AuditReport, symbol = 'X') =>
  report.findings.find((f) => f.category === 'SPLIT' && f.symbol === symbol);
const distFindings = (report: AuditReport, symbol = 'X') =>
  report.findings.filter((f) => f.category === 'DISTRIBUTION' && f.symbol === symbol);
const sessionFindings = (report: AuditReport, symbol = 'X') =>
  report.findings.filter((f) => f.category === 'SESSION' && f.symbol === symbol);

// A clean 2:1 split: five pre rows at 100 (volume 1), post rows at 50
// (volume 2), ex-date 2026-03-11. Full pre window starts 2026-03-04.
const SPLIT_PRICES = [
  'X,2026-03-04,100,100,100,100,100,1',
  'X,2026-03-05,100,100,100,100,100,1',
  'X,2026-03-06,100,100,100,100,100,1',
  'X,2026-03-09,100,100,100,100,100,1',
  'X,2026-03-10,100,100,100,100,100,1',
  'X,2026-03-11,50,50,50,50,50,2',
  'X,2026-03-12,50,50,50,50,50,2',
  'X,2026-03-13,50,50,50,50,50,2',
];
const SPLIT_ACTION = 'X,2026-03-11,stock_split,,2,1';

describe('P1 candidate: RAGGED_ROW attribution reliability', () => {
  it('extra leading cell must not misattribute a dropped price row to another symbol', async () => {
    // The ragged row has 9 cells (header has 8): a leading stray cell
    // shifts every field right, so index-based extraction reads
    // symbol "Y" and no date. The row's cells otherwise describe an X
    // price row dated 2026-03-12, inside the split post window.
    // Spec-correct: ragged alignment is unreliable, so the row is
    // unattributable and the X split check must downgrade.
    const report = await runWorker('p1a', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER, ...SPLIT_PRICES.slice(0, 6),
          'Y,X,2026-03-12,50,50,50,50,50,2',
          ...SPLIT_PRICES.slice(7)].join('\n'),
      },
      { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, SPLIT_ACTION].join('\n') },
    ]);
    const finding = splitFinding(report);
    expect(finding).toBeDefined();
    expect(finding!.status).not.toBe('CONSISTENT');
  });

  it('extra date-like cell must not move a dropped price row outside the window', async () => {
    // 9-cell ragged row: index extraction reads date 2026-03-03
    // (before the full pre window, hence "not covered"), while the
    // row's remaining cells describe 2026-03-12. Spec-correct:
    // unattributable, so the split check downgrades.
    const report = await runWorker('p1b', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER, ...SPLIT_PRICES.slice(0, 6),
          'X,2026-03-03,2026-03-12,50,50,50,50,50,2',
          ...SPLIT_PRICES.slice(7)].join('\n'),
      },
      { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, SPLIT_ACTION].join('\n') },
    ]);
    const finding = splitFinding(report);
    expect(finding).toBeDefined();
    expect(finding!.status).not.toBe('CONSISTENT');
  });
});

describe('P3 boundary controls: window-edge and interval-edge dropped rows', () => {
  it('dropped price row before a full pre window does not downgrade the split', async () => {
    const report = await runWorker('p3a', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-03,abc,100,100,100,100,1',
          ...SPLIT_PRICES].join('\n'),
      },
      { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, SPLIT_ACTION].join('\n') },
    ]);
    expect(splitFinding(report)?.status).toBe('CONSISTENT');
  });

  it('dropped price row inside a short pre-window span downgrades the split', async () => {
    // Only two surviving pre rows: the window would have included a
    // 2026-03-06 row, so its loss makes the window incomplete.
    const report = await runWorker('p3b', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-06,abc,100,100,100,100,1',
          'X,2026-03-09,100,100,100,100,100,1',
          'X,2026-03-10,100,100,100,100,100,1',
          'X,2026-03-11,50,50,50,50,50,2',
          'X,2026-03-12,50,50,50,50,50,2'].join('\n'),
      },
      { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, SPLIT_ACTION].join('\n') },
    ]);
    expect(splitFinding(report)?.status).toBe('INDETERMINATE');
  });

  it('dropped cash row after the interval does not downgrade the interval conclusion', async () => {
    const report = await runWorker('p3c', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,98,1',
          'X,2026-03-10,100,100,100,100,100,1',
          'X,2026-03-11,100,100,100,100,100,1'].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,',
          'X,2026-03-12,cash_dividend,,,'].join('\n'),
      },
    ]);
    const first = distFindings(report).find((f) => f.eventDate === '2026-03-10');
    expect(first?.status).toBe('CONSISTENT');
  });

  it('dropped split record on the prevRow date does not downgrade the distribution', async () => {
    // Split ex-date equals the interval's prevRow date: both interval
    // endpoints already trade ex-split, so the factor cannot enter
    // the interval multiplier.
    const report = await runWorker('p3d', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,98,1',
          'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-09,stock_split,,2,',
          'X,2026-03-10,cash_dividend,2,,'].join('\n'),
      },
    ]);
    const dist = distFindings(report).find((f) => f.eventDate === '2026-03-10');
    expect(dist?.status).toBe('CONSISTENT');
  });
});

describe('P8/P9 downgrade direction: CONFIRMED becomes SUSPECTED, never INDETERMINATE or stays', () => {
  it('split confirmation downgrades to SUSPECTED when a window price row was dropped', async () => {
    // Recorded 3:1, prices follow 2:1 (alternative factor match ->
    // CONFIRMED without the dropped row).
    const report = await runWorker('p8', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER, ...SPLIT_PRICES.slice(0, 6),
          'X,2026-03-12,abc,50,50,50,50,2',
          ...SPLIT_PRICES.slice(7)].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, 'X,2026-03-11,stock_split,,3,1'].join('\n'),
      },
    ]);
    expect(splitFinding(report)?.status).toBe('SUSPECTED_ANOMALY');
  });

  it('distribution confirmation downgrades to SUSPECTED when an interval price row was dropped', async () => {
    // Cash 2 + capital gain 3, m=0.92 -> DOUBLE_COUNT match ->
    // CONFIRMED without the dropped row.
    const report = await runWorker('p9', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,92,1',
          'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,',
          'X,2026-03-10,capital_gain_distribution,3,,'].join('\n'),
      },
    ]);
    // Control: no dropped row -> CONFIRMED.
    expect(distFindings(report)[0]?.status).toBe('CONFIRMED_INCONSISTENCY');

    const withDropped = await runWorker('p9b', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,92,1',
          'X,2026-03-09,abc,100,100,100,100,1',
          'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,',
          'X,2026-03-10,capital_gain_distribution,3,,'].join('\n'),
      },
    ]);
    expect(distFindings(withDropped)[0]?.status).toBe('SUSPECTED_ANOMALY');
  });
});

describe('P6 validation-channel dropped price row', () => {
  it('INVALID_OHLC price row inside the split window downgrades like a parse drop', async () => {
    const report = await runWorker('p6', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER, ...SPLIT_PRICES.slice(0, 6),
          'X,2026-03-12,50,40,60,50,50,2',
          ...SPLIT_PRICES.slice(7)].join('\n'),
      },
      { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, SPLIT_ACTION].join('\n') },
    ]);
    expect(splitFinding(report)?.status).toBe('INDETERMINATE');
    const validation = report.findings.find((f) => f.code === 'INVALID_OHLC');
    expect(validation?.status).toBe('CONFIRMED_INCONSISTENCY');
  });
});

describe('P7/P10/P11/P12 session and cross-symbol propagation', () => {
  const sessionPrices = [
    'X,2026-03-10,100,110,90,105,105,10',
    'Y,2026-03-10,100,110,90,105,105,10',
  ];
  const sessionBars = (symbol: string) => [
    `${symbol},2026-03-10,2026-03-10T09:30:00Z,regular,100,110,95,102,4`,
    `${symbol},2026-03-10,2026-03-10T10:00:00Z,regular,102,108,90,105,6`,
  ];

  it('dropped intraday row with calendar-invalid session_date downgrades only its symbol', async () => {
    const report = await runWorker('p7', [
      { role: 'prices', fileName: 'prices.csv', text: [PRICE_HEADER, ...sessionPrices].join('\n') },
      {
        role: 'intraday', fileName: 'intraday.csv',
        text: [INTRA_HEADER, ...sessionBars('X'), ...sessionBars('Y'),
          'X,2026-02-30,2026-03-10T11:00:00Z,regular,105,106,104,105,1'].join('\n'),
      },
    ]);
    expect(sessionFindings(report, 'X').every((f) => f.status !== 'CONSISTENT')).toBe(true);
    expect(sessionFindings(report, 'Y')[0]?.status).toBe('CONSISTENT');
  });

  it('dropped daily bar leaves the session check INDETERMINATE, never CONSISTENT', async () => {
    const report = await runWorker('p10', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER, 'X,2026-03-10,abc,110,90,105,105,10'].join('\n'),
      },
      {
        role: 'intraday', fileName: 'intraday.csv',
        text: [INTRA_HEADER, ...sessionBars('X')].join('\n'),
      },
    ]);
    expect(sessionFindings(report, 'X')[0]?.status).toBe('INDETERMINATE');
  });

  it('unattributable dropped action row downgrades distribution checks of every symbol', async () => {
    const report = await runWorker('p11', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,98,1',
          'X,2026-03-10,100,100,100,100,100,1',
          'Y,2026-03-09,100,100,100,100,98,1',
          'Y,2026-03-10,100,100,100,100,100,1'].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,',
          'Y,2026-03-10,cash_dividend,2,,',
          ',2026-03-10,cash_dividend,5,,'].join('\n'),
      },
    ]);
    expect(distFindings(report, 'X').every((f) => f.status !== 'CONSISTENT')).toBe(true);
    expect(distFindings(report, 'Y').every((f) => f.status !== 'CONSISTENT')).toBe(true);
  });

  it('dropped price row for X does not downgrade the Y split check', async () => {
    const yPrices = SPLIT_PRICES.map((row) => row.replace(/^X/, 'Y'));
    const report = await runWorker('p12', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER, ...SPLIT_PRICES.slice(0, 6),
          'X,2026-03-12,abc,50,50,50,50,2',
          ...SPLIT_PRICES.slice(7), ...yPrices].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, SPLIT_ACTION, 'Y,2026-03-11,stock_split,,2,1'].join('\n'),
      },
    ]);
    expect(splitFinding(report, 'X')?.status).toBe('INDETERMINATE');
    expect(splitFinding(report, 'Y')?.status).toBe('CONSISTENT');
  });
});

describe('P4 tokenizer probes', () => {
  it('unterminated quote in the symbol field makes the action row unattributable', async () => {
    const report = await runWorker('p4a', [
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
          '"X,2026-03-10,cash_dividend,5,,'].join('\n'),
      },
    ]);
    const validation = report.findings.find((f) => f.code === 'PARSE_UNTERMINATED_QUOTE');
    expect(validation).toBeDefined();
    expect(distFindings(report).every((f) => f.status !== 'CONSISTENT')).toBe(true);
    expect(validateAuditReportShape(report)).toEqual([]);
  });

  it('malformed quote on the amount field keeps symbol/date attribution', async () => {
    const report = await runWorker('p4b', [
      {
        role: 'prices', fileName: 'prices.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,98,1',
          'X,2026-03-10,100,100,100,100,100,1',
          'Y,2026-03-09,100,100,100,100,98,1',
          'Y,2026-03-10,100,100,100,100,100,1'].join('\n'),
      },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER,
          'X,2026-03-10,cash_dividend,2,,',
          'Y,2026-03-10,cash_dividend,2,,',
          'X,2026-03-10,cash_dividend,"5"x,,'].join('\n'),
      },
    ]);
    expect(distFindings(report, 'X').every((f) => f.status !== 'CONSISTENT')).toBe(true);
    expect(distFindings(report, 'Y')[0]?.status).toBe('CONSISTENT');
  });

  it('BOM + CRLF + quoted CRLF keep physical row numbers', async () => {
    const text = '\uFEFF' + [PRICE_HEADER,
      'X,2026-03-09,100,100,100,100,98,1',
      '"X\r\nZ",2026-03-10,100,100,100,100,100,1',
      'X,2026-03-10,abc,100,100,100,100,1',
    ].join('\r\n') + '\r\n';
    const report = await runWorker('p4c', [
      { role: 'prices', fileName: 'prices.csv', text },
      {
        role: 'actions', fileName: 'actions.csv',
        text: [ACTION_HEADER, 'X,2026-03-10,cash_dividend,2,,'].join('\n'),
      },
    ]);
    // Physical lines: 1 header, 2 X 03-09, 3-4 quoted record (CRLF
    // inside quotes), 5 the INVALID_NUMBER row.
    const validation = report.findings.find((f) => f.code === 'INVALID_NUMBER');
    expect(validation).toBeDefined();
    const refs = validation!.supportingEvidence.flatMap((e) => e.rowRefs);
    expect(refs).toContainEqual({ file: 'prices:prices.csv', row: 5 });
    expect(validateAuditReportShape(report)).toEqual([]);
  });

  it('empty prices file and header-only actions file fail closed without crashing', async () => {
    const report = await runWorker('p4d', [
      { role: 'prices', fileName: 'prices.csv', text: '' },
      { role: 'actions', fileName: 'actions.csv', text: `${ACTION_HEADER}\n` },
    ]);
    expect(report.findings.some((f) => f.code === 'EMPTY_FILE')).toBe(true);
    expect(report.findings.every((f) => f.status !== 'CONSISTENT')).toBe(true);
    expect(validateAuditReportShape(report)).toEqual([]);
  });
});

describe('P5 file identity with literal role-prefix names', () => {
  it('every RowRef resolves to exactly one manifest entry', async () => {
    const report = await runWorker('p5', [
      {
        role: 'prices', fileName: 'same.csv',
        text: [PRICE_HEADER,
          'X,2026-03-09,100,100,100,100,98,1',
          'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
      },
      {
        role: 'actions', fileName: 'prices:same.csv',
        text: [ACTION_HEADER, 'X,2026-03-10,cash_dividend,2,,'].join('\n'),
      },
      {
        role: 'intraday', fileName: 'same.csv',
        text: [INTRA_HEADER,
          'X,2026-03-10,2026-03-10T09:30:00Z,regular,100,100,100,100,1',
          'X,2026-03-10,2026-03-10T10:00:00Z,bogus,100,100,100,100,1'].join('\n'),
      },
    ]);
    const identities = report.inputManifest.map((entry) => `${entry.role}:${entry.fileName}`);
    expect(new Set(identities).size).toBe(3);
    const allRefs = report.findings.flatMap((f) => [
      ...f.supportingEvidence.flatMap((e) => e.rowRefs),
      ...f.counterEvidence.flatMap((e) => e.rowRefs),
    ]);
    expect(allRefs.length).toBeGreaterThan(0);
    for (const ref of allRefs) {
      expect(identities.filter((id) => id === ref.file)).toHaveLength(1);
    }
    // The intraday validation issue must anchor to the intraday file,
    // not to the prices file that shares its literal name.
    const sessionIssue = report.findings.find((f) => f.code === 'INVALID_SESSION_LABEL');
    expect(sessionIssue).toBeDefined();
    const refs = sessionIssue!.supportingEvidence.flatMap((e) => e.rowRefs);
    expect(refs).toContainEqual({ file: 'intraday:same.csv', row: 3 });
    expect(validateAuditReportShape(report)).toEqual([]);
  });
});

describe('P2 candidate: cumulative chain through a dropped-price interval', () => {
  it('theoretical cumulative breaks when an interval endpoint may be displaced', async () => {
    // Interval 1 (ex 03-10): a second 03-09 price row was dropped, so
    // which row is P_prev is contested; the theoretical link uses the
    // surviving row's close. Spec-correct per the R-16 principle: a
    // link computed from contested endpoints must not silently feed
    // the cumulative theoretical chain. (Cumulative values are
    // check-level math compared by oracle parity; they are not
    // currently rendered into findings, so this probes the math
    // contract directly.)
    const { checkDistributionEvents } = await import('../../src/core/distribution-audit');
    const { parseActionsCsv, parsePricesCsv } = await import('../../src/io/csv');
    const prices = parsePricesCsv([PRICE_HEADER,
      'X,2026-03-09,100,100,100,100,98,1',
      'X,2026-03-09,abc,100,100,100,100,1',
      'X,2026-03-10,100,100,100,100,100,1',
      'X,2026-03-11,100,100,100,100,100,1'].join('\n'), 'prices:prices.csv');
    const actions = parseActionsCsv([ACTION_HEADER,
      'X,2026-03-10,cash_dividend,2,,',
      'X,2026-03-11,cash_dividend,3,,'].join('\n'), 'actions:actions.csv');
    const checks = checkDistributionEvents(
      prices.rows, actions.rows, DECLARED, actions.droppedRows, prices.droppedRows,
    );
    const second = checks.find((c) => c.exDate === '2026-03-11');
    expect(second).toBeDefined();
    const total = second!.interpretations.find((i) => i.kind === 'TOTAL');
    expect(total?.cumulativeTheoreticalMultiplier).toBeUndefined();
  });
});
