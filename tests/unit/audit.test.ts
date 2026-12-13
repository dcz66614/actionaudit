import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { APP_VERSION, runAudit } from '../../src/core/audit';
import { severityForStatus } from '../../src/core/evidence';
import {
  validateAuditReportShape,
  type AuditConfig,
  type AuditInput,
  type AuditReport,
  type ValidationIssue,
} from '../../src/core/types';
import { validateActions, validateIntradayRows, validatePriceRows } from '../../src/core/validate';
import { parseActionsCsv, parseIntradayCsv, parsePricesCsv } from '../../src/io/csv';
import { buildManifestEntry, serializeReport } from '../../src/io/export';

const CREATED_AT = '2026-12-13T02:00:00.000Z';
const FIXTURE_IDS = ['AA-01', 'AA-02', 'AA-03', 'AA-04', 'AA-05', 'AA-06', 'AA-07', 'AA-08'];

function fixturePath(id: string, name: string): string {
  return join(process.cwd(), 'tests', 'fixtures', id, name);
}

async function loadAuditFixture(id: string): Promise<{
  input: AuditInput;
  config: AuditConfig;
  issues: ValidationIssue[];
  expectedStatus: string;
}> {
  const fixture = JSON.parse(readFileSync(fixturePath(id, 'fixture.json'), 'utf8')) as {
    config: AuditConfig;
    expectedStatus: string;
  };
  const pricesText = readFileSync(fixturePath(id, 'prices.csv'), 'utf8');
  const actionsText = readFileSync(fixturePath(id, 'actions.csv'), 'utf8');
  const prices = parsePricesCsv(pricesText, 'prices.csv');
  const actions = parseActionsCsv(actionsText, 'actions.csv');
  const issues: ValidationIssue[] = [...prices.issues, ...actions.issues];
  const validPrices = validatePriceRows(prices.rows);
  const validActions = validateActions(actions.rows);
  issues.push(...validPrices.issues, ...validActions.issues);

  const manifest = [
    await buildManifestEntry('prices', 'prices.csv', new TextEncoder().encode(pricesText), prices.rows.length),
    await buildManifestEntry('actions', 'actions.csv', new TextEncoder().encode(actionsText), actions.rows.length),
  ];
  let intraday: AuditInput['intraday'] = [];
  if (existsSync(fixturePath(id, 'intraday.csv'))) {
    const intradayText = readFileSync(fixturePath(id, 'intraday.csv'), 'utf8');
    const parsed = parseIntradayCsv(intradayText, 'intraday.csv');
    const valid = validateIntradayRows(parsed.rows);
    issues.push(...parsed.issues, ...valid.issues);
    intraday = valid.rows;
    manifest.push(
      await buildManifestEntry('intraday', 'intraday.csv', new TextEncoder().encode(intradayText), parsed.rows.length),
    );
  }

  return {
    input: { prices: validPrices.rows, actions: validActions.rows, intraday, manifest },
    config: fixture.config,
    issues,
    expectedStatus: fixture.expectedStatus,
  };
}

async function runFixture(id: string, configOverride?: Partial<AuditConfig>): Promise<AuditReport> {
  const { input, config, issues } = await loadAuditFixture(id);
  return runAudit(input, { ...config, ...configOverride }, issues, { createdAt: CREATED_AT });
}

// R-19: exact expected finding multisets (category:status), hand-checked
// against each fixture's derivation. A weaker "expected status present"
// assertion let an extra erroneous CONFIRMED finding pass unnoticed.
const EXPECTED_FINDING_MULTISETS: Record<string, string[]> = {
  'AA-01': ['SPLIT:CONSISTENT'],
  'AA-02': ['SPLIT:CONSISTENT'],
  'AA-03': ['SPLIT:SUSPECTED_ANOMALY'],
  'AA-04': ['DISTRIBUTION:CONSISTENT'],
  'AA-05': ['DISTRIBUTION:INDETERMINATE'],
  'AA-06': ['DISTRIBUTION:INDETERMINATE'],
  'AA-07': ['SESSION:SUSPECTED_ANOMALY'],
  'AA-08': ['SESSION:INDETERMINATE'],
};

describe('runAudit fixture end-to-end (T009)', () => {
  it.each(FIXTURE_IDS)('%s produces a shape-valid report with the exact expected findings', async (id) => {
    const { expectedStatus } = await loadAuditFixture(id);
    const report = await runFixture(id);

    expect(validateAuditReportShape(report)).toEqual([]);
    expect(report.rawDataModified).toBe(false);
    expect(report.appVersion).toBe(APP_VERSION);
    expect(report.createdAt).toBe(CREATED_AT);

    const summaryTotal = Object.values(report.summary).reduce((sum, count) => sum + count, 0);
    expect(summaryTotal).toBe(report.findings.length);
    expect(report.findings.length).toBeGreaterThan(0);

    for (const finding of report.findings) {
      expect(finding.supportingEvidence.length).toBeGreaterThan(0);
      expect(finding.counterEvidence.length).toBeGreaterThan(0);
      expect(finding.alternatives.length).toBeGreaterThan(0);
      expect(finding.missingEvidence.length).toBeGreaterThan(0);
      for (const evidence of [...finding.supportingEvidence, ...finding.counterEvidence]) {
        expect(evidence.rowRefs.length).toBeGreaterThan(0);
        expect(evidence.formulaId.length).toBeGreaterThan(0);
      }
      expect(finding.severity).toBe(severityForStatus(finding.status, finding.category));
    }

    const multiset = report.findings
      .map((finding) => `${finding.category}:${finding.status}`)
      .sort();
    expect(multiset).toEqual([...EXPECTED_FINDING_MULTISETS[id]!].sort());
    // The fixture's declared expected status is part of the multiset, and
    // no fixture expects a CONFIRMED finding: erroneous CONFIRMED count 0.
    expect(multiset.some((entry) => entry.endsWith(`:${expectedStatus}`))).toBe(true);
    const expectedConfirmed = EXPECTED_FINDING_MULTISETS[id]!
      .filter((entry) => entry.endsWith(':CONFIRMED_INCONSISTENCY')).length;
    expect(
      report.findings.filter((finding) => finding.status === 'CONFIRMED_INCONSISTENCY'),
    ).toHaveLength(expectedConfirmed);

    const ids = report.findings.map((finding) => finding.id);
    expect(ids).toEqual(ids.map((_, index) => `F-${String(index + 1).padStart(4, '0')}`));
  });

  it('AA-03 has no CONFIRMED split finding for the unrecorded price shock', async () => {
    const report = await runFixture('AA-03');
    const splits = report.findings.filter((finding) => finding.category === 'SPLIT');
    expect(splits.length).toBeGreaterThan(0);
    expect(splits.some((finding) => finding.status === 'CONFIRMED_INCONSISTENCY')).toBe(false);
    expect(splits[0]?.code).toBe('SPLIT_LIKE_JUMP_NO_RECORD');
  });

  it('AA-06 has no CONSISTENT distribution finding for the unknown distribution', async () => {
    const report = await runFixture('AA-06');
    const distributions = report.findings.filter((finding) => finding.category === 'DISTRIBUTION');
    expect(distributions.length).toBeGreaterThan(0);
    expect(distributions.some((finding) => finding.status === 'CONSISTENT')).toBe(false);
  });

  it('AA-08 has no CONSISTENT session finding while a label is unknown', async () => {
    const report = await runFixture('AA-08');
    const sessions = report.findings.filter((finding) => finding.category === 'SESSION');
    expect(sessions.length).toBeGreaterThan(0);
    expect(sessions.some((finding) => finding.status === 'CONSISTENT')).toBe(false);
  });

  it('AA-01 deduplicates the anchored hypothesis and the event check into one SPLIT finding', async () => {
    const report = await runFixture('AA-01');
    const splits = report.findings.filter((finding) => finding.category === 'SPLIT');
    expect(splits).toHaveLength(1);
    expect(splits[0]?.status).toBe('CONSISTENT');
    expect(splits[0]?.symbol).toBe('SYNTH');
    expect(splits[0]?.eventDate).toBe('2026-03-09');
  });

  it('a recorded split with no price jump yields exactly one CONFIRMED split finding', async () => {
    const pricesText = [
      'symbol,date,open,high,low,close,adj_close,volume,currency',
      'SYNTH,2026-03-04,100,100,100,100,100,1000000,USD',
      'SYNTH,2026-03-05,100,100,100,100,100,1000000,USD',
      'SYNTH,2026-03-06,100,100,100,100,100,1000000,USD',
      'SYNTH,2026-03-09,100,100,100,100,100,1000000,USD',
      'SYNTH,2026-03-10,100,100,100,100,100,1000000,USD',
      'SYNTH,2026-03-11,100,100,100,100,100,1000000,USD',
      '',
    ].join('\n');
    const actionsText = [
      'symbol,ex_date,action_type,cash_amount,currency,split_num,split_den,source_ref',
      'SYNTH,2026-03-09,stock_split,,,2,1,synthetic-no-jump',
      '',
    ].join('\n');
    const prices = parsePricesCsv(pricesText, 'prices.csv');
    const actions = parseActionsCsv(actionsText, 'actions.csv');
    const input: AuditInput = {
      prices: prices.rows,
      actions: actions.rows,
      intraday: [],
      manifest: [
        await buildManifestEntry('prices', 'prices.csv', new TextEncoder().encode(pricesText), prices.rows.length),
        await buildManifestEntry('actions', 'actions.csv', new TextEncoder().encode(actionsText), actions.rows.length),
      ],
    };
    const { config } = await loadAuditFixture('AA-01');
    const report = runAudit(input, config, [], { createdAt: CREATED_AT });
    const splits = report.findings.filter((finding) => finding.category === 'SPLIT');
    expect(splits).toHaveLength(1);
    expect(splits[0]?.status).toBe('CONFIRMED_INCONSISTENCY');
    expect(splits[0]?.code).toBe('SPLIT_FACTOR_MISMATCH');
    expect(validateAuditReportShape(report)).toEqual([]);
  });
});

describe('runAudit determinism and unknown handling', () => {
  it('serializes byte-identically for identical input, config, and createdAt', async () => {
    const first = serializeReport(await runFixture('AA-05'));
    const second = serializeReport(await runFixture('AA-05'));
    expect(second).toBe(first);
  });

  it('changing createdAt changes only the created_at line', async () => {
    const { input, config, issues } = await loadAuditFixture('AA-05');
    const a = serializeReport(runAudit(input, config, issues, { createdAt: CREATED_AT })).split('\n');
    const b = serializeReport(
      runAudit(input, config, issues, { createdAt: '2026-12-14T02:00:00.000Z' }),
    ).split('\n');
    expect(b).toHaveLength(a.length);
    const differing = a.filter((line, index) => line !== b[index]);
    expect(differing).toHaveLength(1);
    expect(differing[0]).toContain('"created_at"');
  });

  it('an UNKNOWN price basis never yields a CONSISTENT split finding (AA-01 data)', async () => {
    const report = await runFixture('AA-01', { priceBasis: 'UNKNOWN' });
    const splits = report.findings.filter((finding) => finding.category === 'SPLIT');
    expect(splits.length).toBeGreaterThan(0);
    expect(splits.some((finding) => finding.status === 'CONSISTENT')).toBe(false);
    expect(splits[0]?.status).toBe('INDETERMINATE');
  });

  it('UNKNOWN Adj Close semantics make the AA-04 distribution finding INDETERMINATE', async () => {
    const report = await runFixture('AA-04', { adjCloseSemantics: 'UNKNOWN' });
    const distributions = report.findings.filter((finding) => finding.category === 'DISTRIBUTION');
    expect(distributions).toHaveLength(1);
    expect(distributions[0]?.status).toBe('INDETERMINATE');
  });
});

describe('validation finding assembly', () => {
  it('maps ERROR and WARNING issues to findings anchored on real rows', async () => {
    const { input, config } = await loadAuditFixture('AA-01');
    const issues: ValidationIssue[] = [
      {
        code: 'DUPLICATE_SYMBOL_DATE',
        severity: 'ERROR',
        message: 'Duplicate price row for SYNTH on 2026-03-06.',
        file: 'prices.csv',
        row: 4,
        field: 'date',
      },
      {
        code: 'MISSING_CURRENCY',
        severity: 'WARNING',
        message: 'The prices file declares no currency.',
        file: 'prices.csv',
      },
    ];
    const report = runAudit(input, config, issues, { createdAt: CREATED_AT });
    const validations = report.findings.filter((finding) => finding.category === 'VALIDATION');
    expect(validations).toHaveLength(2);

    const error = validations.find((finding) => finding.code === 'DUPLICATE_SYMBOL_DATE');
    expect(error?.status).toBe('CONFIRMED_INCONSISTENCY');
    expect(error?.severity).toBe('HIGH');
    expect(error?.supportingEvidence[0]?.formulaId).toBe('VALIDATION.DUPLICATE_SYMBOL_DATE');
    expect(error?.supportingEvidence[0]?.rowRefs).toEqual([{ file: 'prices.csv', row: 4 }]);
    expect(error?.eventDate).toBe('2026-03-06');
    expect(error?.symbol).toBe('SYNTH');

    const warning = validations.find((finding) => finding.code === 'MISSING_CURRENCY');
    expect(warning?.status).toBe('SUSPECTED_ANOMALY');
    expect(warning?.severity).toBe('LOW');
    expect(warning?.supportingEvidence[0]?.rowRefs).toEqual([{ file: 'prices.csv', row: 1 }]);
    expect(warning?.supportingEvidence[0]?.explanation).toContain('header row');

    expect(validateAuditReportShape(report)).toEqual([]);
    expect(report.limitations.some((line) => line.includes('prices.csv') && line.includes('parsed'))).toBe(true);
  });

  it('anchors a file-less issue to the manifest header row instead of fabricating a row', async () => {
    const { input, config } = await loadAuditFixture('AA-01');
    const issues: ValidationIssue[] = [
      { code: 'TOO_MANY_SYMBOLS', severity: 'ERROR', message: 'Received 21 symbols. The limit is 20.' },
    ];
    const report = runAudit(input, config, issues, { createdAt: CREATED_AT });
    const validations = report.findings.filter((finding) => finding.category === 'VALIDATION');
    expect(validations).toHaveLength(1);
    // Fix-2 N-05: the anchor ref carries the file identity.
    expect(validations[0]?.supportingEvidence[0]?.rowRefs).toEqual([{ file: 'prices:prices.csv', row: 1 }]);
    expect(validateAuditReportShape(report)).toEqual([]);
  });

  it('severity mapping follows the four-state rule with the validation WARNING exception', () => {
    expect(severityForStatus('CONFIRMED_INCONSISTENCY')).toBe('HIGH');
    expect(severityForStatus('SUSPECTED_ANOMALY')).toBe('MEDIUM');
    expect(severityForStatus('INDETERMINATE')).toBe('LOW');
    expect(severityForStatus('CONSISTENT')).toBe('INFO');
    expect(severityForStatus('SUSPECTED_ANOMALY', 'VALIDATION')).toBe('LOW');
  });
});
