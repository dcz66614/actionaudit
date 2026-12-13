import { describe, expect, it } from 'vitest';
import Decimal from 'decimal.js';
import {
  ACTION_TYPES,
  ADJ_CLOSE_SEMANTICS,
  AUDIT_STATUSES,
  CANDIDATE_SPLIT_RATIOS,
  DEFAULT_AUDIT_CONFIG,
  DIVIDENDS_FIELD_SEMANTICS,
  LIMITS,
  PRICE_BASES,
  REPORT_SCHEMA_VERSION,
  SESSION_LABELS,
  validateAuditConfigShape,
  validateAuditReportShape,
  type AuditReport,
  type PriceRow,
} from '../../src/core/types';
import { isWorkerRequest, isWorkerResponse } from '../../src/worker/protocol';

describe('frozen enums (Book §6–§8)', () => {
  it('exposes the four audit statuses verbatim', () => {
    expect([...AUDIT_STATUSES].sort()).toEqual(
      ['CONFIRMED_INCONSISTENCY', 'CONSISTENT', 'INDETERMINATE', 'SUSPECTED_ANOMALY'].sort(),
    );
  });

  it('exposes the six action types verbatim', () => {
    expect([...ACTION_TYPES].sort()).toEqual(
      [
        'capital_gain_distribution',
        'cash_dividend',
        'return_of_capital',
        'reverse_split',
        'stock_split',
        'unknown_cash_distribution',
      ].sort(),
    );
  });

  it('exposes session labels and basis semantics verbatim', () => {
    expect([...SESSION_LABELS].sort()).toEqual(['post', 'pre', 'regular', 'unknown'].sort());
    expect([...PRICE_BASES].sort()).toEqual(['SPLIT_ADJUSTED', 'UNADJUSTED', 'UNKNOWN'].sort());
    expect([...ADJ_CLOSE_SEMANTICS].sort()).toEqual(
      ['PROVIDER_DEFINED', 'TOTAL_RETURN_ADJUSTED', 'UNKNOWN'].sort(),
    );
    expect([...DIVIDENDS_FIELD_SEMANTICS].sort()).toEqual(
      ['INCLUDES_CAPITAL_GAINS', 'ORDINARY_ONLY', 'UNKNOWN'].sort(),
    );
  });
});

describe('frozen defaults and limits (Plan §4.1–§4.2)', () => {
  it('defaults tolerances to 8 / 45 / 0.1 / 0.5 percent', () => {
    expect(DEFAULT_AUDIT_CONFIG.priceTolerancePct).toBe(8);
    expect(DEFAULT_AUDIT_CONFIG.volumeSupportTolerancePct).toBe(45);
    expect(DEFAULT_AUDIT_CONFIG.sessionPriceTolerancePct).toBe(0.1);
    expect(DEFAULT_AUDIT_CONFIG.sessionVolumeTolerancePct).toBe(0.5);
  });

  it('defaults every basis/semantics to UNKNOWN (never guessed)', () => {
    expect(DEFAULT_AUDIT_CONFIG.priceBasis).toBe('UNKNOWN');
    expect(DEFAULT_AUDIT_CONFIG.volumeBasis).toBe('UNKNOWN');
    expect(DEFAULT_AUDIT_CONFIG.adjCloseSemantics).toBe('UNKNOWN');
    expect(DEFAULT_AUDIT_CONFIG.dividendsFieldSemantics).toBe('UNKNOWN');
  });

  it('freezes input limits', () => {
    expect(LIMITS.maxSymbols).toBe(20);
    expect(LIMITS.maxPriceRows).toBe(100_000);
    expect(LIMITS.maxActionRows).toBe(10_000);
    expect(LIMITS.maxIntradayRows).toBe(250_000);
    expect(LIMITS.maxFileBytes).toBe(25 * 1024 * 1024);
  });

  it('freezes the candidate split-ratio set (Book §6.2)', () => {
    expect(CANDIDATE_SPLIT_RATIOS).toHaveLength(12);
    const asStrings = CANDIDATE_SPLIT_RATIOS.map((r) => `${r.num}/${r.den}`);
    expect(asStrings).toContain('2/1');
    expect(asStrings).toContain('1/2');
    expect(asStrings).toContain('20/1');
    expect(asStrings).toContain('1/20');
    for (const r of CANDIDATE_SPLIT_RATIOS) {
      expect(r.num).toBeGreaterThan(0n);
      expect(r.den).toBeGreaterThan(0n);
    }
  });
});

describe('decimal policy (Book §6.1)', () => {
  it('parses prices from strings without binary-float error', () => {
    expect(new Decimal('0.1').plus(new Decimal('0.2')).toString()).toBe('0.3');
    const row: PriceRow = {
      symbol: 'SYNTH',
      date: '2026-03-09',
      open: new Decimal('99.5'),
      high: new Decimal('101'),
      low: new Decimal('98.5'),
      close: new Decimal('100'),
      adjClose: new Decimal('98'),
      volume: 1_000_000n,
      sourceFile: 'prices.csv',
      sourceRow: 2,
    };
    expect(row.close.equals(new Decimal('100'))).toBe(true);
    expect(row.volume).toBe(1_000_000n);
  });
});

function validReport(): AuditReport {
  return {
    schemaVersion: REPORT_SCHEMA_VERSION,
    appVersion: '0.1.0',
    createdAt: '2026-12-13T00:00:00Z',
    inputManifest: [
      { role: 'prices', fileName: 'prices.csv', byteSize: 123, rowCount: 2, sha256: 'a'.repeat(64) },
    ],
    config: { ...DEFAULT_AUDIT_CONFIG },
    summary: {
      CONFIRMED_INCONSISTENCY: 0,
      SUSPECTED_ANOMALY: 0,
      CONSISTENT: 1,
      INDETERMINATE: 0,
    },
    findings: [
      {
        id: 'F-1',
        category: 'SPLIT',
        status: 'CONSISTENT',
        severity: 'INFO',
        symbol: 'SYNTH',
        eventDate: '2026-03-10',
        hypothesis: '2:1 split explains the price change',
        supportingEvidence: [
          {
            formulaId: 'SPLIT-PRICE-FACTOR',
            observed: '50',
            expected: '50',
            rowRefs: [{ file: 'prices.csv', row: 3 }],
            explanation: '100 / 2 = 50',
          },
        ],
        // Book §5 FR-10 / §4.2: all four evidence arrays must be non-empty. When no
        // counter-evidence, alternative, or missing evidence exists, say so with an
        // explicit "none found" entry instead of an empty array.
        counterEvidence: [
          {
            formulaId: 'SPLIT-COUNTER-CHECK',
            observed: 'none found',
            rowRefs: [{ file: 'prices.csv', row: 3 }],
            explanation: 'No counter-evidence found: no price or volume observation contradicts the 2:1 split.',
          },
        ],
        alternatives: ['none found: no alternative explanation identified for the price change'],
        missingEvidence: ['none found: no missing evidence identified'],
      },
    ],
    limitations: [],
    rawDataModified: false,
  };
}

describe('report schema shape validation (Book §7.4)', () => {
  it('accepts a well-formed report', () => {
    expect(validateAuditReportShape(validReport())).toEqual([]);
    expect(REPORT_SCHEMA_VERSION).toBe('actionaudit.report/v1');
  });

  it('rejects rawDataModified=true', () => {
    const bad = { ...validReport(), rawDataModified: true };
    expect(validateAuditReportShape(bad).length).toBeGreaterThan(0);
  });

  it('rejects an unknown finding status', () => {
    const report = validReport();
    const bad = {
      ...report,
      findings: [{ ...report.findings[0], status: 'PROBABLY_FINE' }],
    };
    expect(validateAuditReportShape(bad).length).toBeGreaterThan(0);
  });

  it('rejects a wrong schema version and a missing findings array', () => {
    expect(validateAuditReportShape({ ...validReport(), schemaVersion: 'other/v9' }).length).toBeGreaterThan(0);
    const { findings: _dropped, ...noFindings } = validReport();
    expect(validateAuditReportShape(noFindings).length).toBeGreaterThan(0);
  });

  it('rejects findings with any empty evidence array (Book §5 FR-10)', () => {
    const report = validReport();
    for (const field of ['supportingEvidence', 'counterEvidence', 'alternatives', 'missingEvidence'] as const) {
      const bad = {
        ...report,
        findings: [{ ...report.findings[0], [field]: [] }],
      };
      const problems = validateAuditReportShape(bad);
      expect(problems.length, field).toBeGreaterThan(0);
      expect(problems.some((p) => p.includes(field)), field).toBe(true);
    }
  });

  it('rejects evidence without row references', () => {
    const report = validReport();
    const bad = {
      ...report,
      findings: [
        {
          ...report.findings[0],
          supportingEvidence: [{ formulaId: 'X', observed: '1', rowRefs: [], explanation: 'x' }],
        },
      ],
    };
    expect(validateAuditReportShape(bad).length).toBeGreaterThan(0);
  });
});

describe('config shape validation', () => {
  it('accepts the default config', () => {
    expect(validateAuditConfigShape({ ...DEFAULT_AUDIT_CONFIG })).toEqual([]);
  });

  it('rejects negative tolerances and unknown bases', () => {
    expect(
      validateAuditConfigShape({ ...DEFAULT_AUDIT_CONFIG, priceTolerancePct: -1 }).length,
    ).toBeGreaterThan(0);
    expect(
      validateAuditConfigShape({ ...DEFAULT_AUDIT_CONFIG, priceBasis: 'GUessed' }).length,
    ).toBeGreaterThan(0);
  });
});

// T010 deviation from Plan §4.3 (see src/worker/protocol.ts header): the
// AUDIT payload carries original file bytes, and RESULT carries a timeline.
describe('worker protocol guards (T010 byte payload)', () => {
  it('accepts AUDIT and CANCEL requests', () => {
    expect(
      isWorkerRequest({
        type: 'AUDIT',
        requestId: 'r1',
        files: [{ role: 'prices', fileName: 'prices.csv', bytes: new ArrayBuffer(4) }],
        config: { ...DEFAULT_AUDIT_CONFIG },
      }),
    ).toBe(true);
    expect(isWorkerRequest({ type: 'CANCEL', requestId: 'r1' })).toBe(true);
  });

  it('rejects malformed requests', () => {
    expect(isWorkerRequest({ type: 'AUDIT', requestId: 'r1' })).toBe(false);
    expect(
      isWorkerRequest({
        type: 'AUDIT',
        requestId: 'r1',
        files: [{ role: 'nope', fileName: 'prices.csv', bytes: new ArrayBuffer(4) }],
        config: { ...DEFAULT_AUDIT_CONFIG },
      }),
    ).toBe(false);
    expect(
      isWorkerRequest({
        type: 'AUDIT',
        requestId: 'r1',
        files: [{ role: 'prices', fileName: 'prices.csv', bytes: 'not-bytes' }],
        config: { ...DEFAULT_AUDIT_CONFIG },
      }),
    ).toBe(false);
    expect(isWorkerRequest({ type: 'NOPE', requestId: 'r1' })).toBe(false);
    expect(isWorkerRequest(null)).toBe(false);
  });

  it('accepts PROGRESS/RESULT/ERROR responses and rejects others', () => {
    expect(isWorkerResponse({ type: 'PROGRESS', requestId: 'r1', percent: 50, stage: 'split' })).toBe(true);
    expect(isWorkerResponse({ type: 'RESULT', requestId: 'r1', report: validReport(), timeline: [] })).toBe(true);
    expect(isWorkerResponse({ type: 'RESULT', requestId: 'r1', report: validReport() })).toBe(false);
    expect(isWorkerResponse({ type: 'ERROR', requestId: 'r1', code: 'X', message: 'boom' })).toBe(true);
    expect(isWorkerResponse({ type: 'PROGRESS', requestId: 'r1', percent: '50', stage: 'split' })).toBe(false);
  });
});
