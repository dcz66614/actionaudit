import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { runAudit } from '../../src/core/audit';
import {
  AUDIT_STATUSES,
  DEFAULT_AUDIT_CONFIG,
  REPORT_SCHEMA_VERSION,
  validateAuditReportShape,
  type AuditInput,
  type AuditReport,
  type ValidationIssue,
} from '../../src/core/types';
import { validateActions, validatePriceRows } from '../../src/core/validate';
import { parseActionsCsv, parsePricesCsv } from '../../src/io/csv';
import { parseCsvObjects } from './fixture-helpers';
import {
  buildManifestEntry,
  csvField,
  escapeHtml,
  exportFileName,
  renderFindingsCsv,
  renderReportHtml,
  serializeReport,
} from '../../src/io/export';

const CREATED_AT = '2026-12-13T02:00:00.000Z';

async function aa05Report(): Promise<AuditReport> {
  const dir = join(process.cwd(), 'tests', 'fixtures', 'AA-05');
  const fixture = JSON.parse(readFileSync(join(dir, 'fixture.json'), 'utf8')) as {
    config: AuditReport['config'];
  };
  const pricesText = readFileSync(join(dir, 'prices.csv'), 'utf8');
  const actionsText = readFileSync(join(dir, 'actions.csv'), 'utf8');
  const prices = parsePricesCsv(pricesText, 'prices.csv');
  const actions = parseActionsCsv(actionsText, 'actions.csv');
  const validPrices = validatePriceRows(prices.rows);
  const validActions = validateActions(actions.rows);
  const issues: ValidationIssue[] = [
    ...prices.issues, ...actions.issues, ...validPrices.issues, ...validActions.issues,
  ];
  const input: AuditInput = {
    prices: validPrices.rows,
    actions: validActions.rows,
    intraday: [],
    manifest: [
      await buildManifestEntry('prices', 'prices.csv', new TextEncoder().encode(pricesText), prices.rows.length),
      await buildManifestEntry('actions', 'actions.csv', new TextEncoder().encode(actionsText), actions.rows.length),
    ],
  };
  return runAudit(input, fixture.config, issues, { createdAt: CREATED_AT });
}

function maliciousReport(): AuditReport {
  const report: AuditReport = {
    schemaVersion: REPORT_SCHEMA_VERSION,
    appVersion: '0.1.0',
    createdAt: CREATED_AT,
    inputManifest: [{
      role: 'prices',
      fileName: '<img src=x onerror=alert(1)>.csv',
      byteSize: 42,
      rowCount: 3,
      sha256: 'a'.repeat(64),
    }],
    config: { ...DEFAULT_AUDIT_CONFIG },
    summary: {
      CONFIRMED_INCONSISTENCY: 1,
      SUSPECTED_ANOMALY: 1,
      CONSISTENT: 0,
      INDETERMINATE: 0,
    },
    findings: [
      {
        id: 'F-0001',
        category: 'DISTRIBUTION',
        code: 'EVIL_CODE',
        status: 'CONFIRMED_INCONSISTENCY',
        severity: 'HIGH',
        symbol: '<b>EVIL</b>',
        eventDate: '2026-06-15',
        hypothesis: "=cmd|' /C calc'!A0",
        supportingEvidence: [{
          formulaId: 'DIST.M_OBSERVED',
          observed: '\t=HYPERLINK("x")',
          expected: 'a"b\'c&d<e>',
          rowRefs: [{ file: '<img src=x onerror=alert(1)>.csv', row: 2 }],
          explanation: '<script>alert(1)</script>, "quoted",\nsecond line',
        }],
        counterEvidence: [{
          formulaId: 'DIST.SCAN',
          observed: 'none',
          rowRefs: [{ file: 'prices.csv', row: 1 }],
          explanation: 'No counter-evidence found.',
        }],
        alternatives: ['@SUM(1+1)', 'plain alternative'],
        missingEvidence: ['-2+3+cmd', 'none'],
      },
      {
        id: 'F-0002',
        category: 'SPLIT',
        status: 'SUSPECTED_ANOMALY',
        severity: 'MEDIUM',
        hypothesis: '@SUM(1+1)',
        supportingEvidence: [{
          formulaId: 'SPLIT.RATIO',
          observed: '+1+1',
          rowRefs: [{ file: 'prices.csv', row: 5 }],
          explanation: 'Ratio support.',
        }],
        counterEvidence: [{
          formulaId: 'SPLIT.SCAN',
          observed: 'none',
          rowRefs: [{ file: 'prices.csv', row: 1 }],
          explanation: 'No counter-evidence found.',
        }],
        alternatives: ['none'],
        missingEvidence: ['none'],
      },
    ],
    limitations: ['<script>alert(2)</script> limitation'],
    rawDataModified: false,
  };
  expect(validateAuditReportShape(report)).toEqual([]);
  return report;
}

describe('escapeHtml (T011)', () => {
  it('escapes script tags and all five special characters', () => {
    expect(escapeHtml('<script>alert(1)</script>')).toBe(
      '&lt;script&gt;alert(1)&lt;/script&gt;',
    );
    expect(escapeHtml('a"b\'c&d<e>')).toBe('a&quot;b&#39;c&amp;d&lt;e&gt;');
    expect(escapeHtml('plain text 123')).toBe('plain text 123');
  });
});

describe('csvField (T011)', () => {
  it('prefixes formula-injection lead characters with a single quote', () => {
    expect(csvField('=cmd')).toBe("'=cmd");
    expect(csvField('+1+1')).toBe("'+1+1");
    expect(csvField('-2+3')).toBe("'-2+3");
    expect(csvField('@SUM(1+1)')).toBe("'@SUM(1+1)");
    expect(csvField('\t=HYPERLINK("x")')).toBe('"\'\t=HYPERLINK(""x"")"');
    expect(csvField('\r=cmd')).toBe('"\'\r=cmd"');
  });

  it('quotes fields containing commas, quotes, or newlines and doubles inner quotes', () => {
    expect(csvField('plain')).toBe('plain');
    expect(csvField('a,b')).toBe('"a,b"');
    expect(csvField('a"b')).toBe('"a""b"');
    expect(csvField('a\nb')).toBe('"a\nb"');
    expect(csvField('=a,b')).toBe('"\'=a,b"');
    expect(csvField('')).toBe('');
  });
});

describe('renderReportHtml (T011)', () => {
  it('renders the AA-05 report completely, offline, with hashes and row refs', async () => {
    const report = await aa05Report();
    const html = renderReportHtml(report);

    expect(html).toContain(REPORT_SCHEMA_VERSION);
    expect(html).toContain(report.appVersion);
    expect(html).toContain(CREATED_AT);
    for (const status of AUDIT_STATUSES) {
      expect(html).toContain(status);
      expect(html).toContain(String(report.summary[status]));
    }
    // No aggregate score anywhere.
    expect(html.toLowerCase()).not.toContain('score');

    for (const entry of report.inputManifest) {
      expect(entry.sha256).toMatch(/^[0-9a-f]{64}$/);
      expect(html).toContain(entry.sha256);
      expect(html).toContain(entry.fileName);
      expect(html).toContain(String(entry.byteSize));
      expect(html).toContain(String(entry.rowCount));
    }

    // All eight config values (the declared bases/semantics and tolerances).
    expect(html).toContain(report.config.priceBasis);
    expect(html).toContain(report.config.volumeBasis);
    expect(html).toContain(report.config.adjCloseSemantics);
    expect(html).toContain(report.config.dividendsFieldSemantics);
    expect(html).toContain(String(report.config.priceTolerancePct));
    expect(html).toContain(String(report.config.volumeSupportTolerancePct));
    expect(html).toContain(String(report.config.sessionPriceTolerancePct));
    expect(html).toContain(String(report.config.sessionVolumeTolerancePct));

    for (const limitation of report.limitations) {
      expect(html).toContain(escapeHtml(limitation));
    }
    expect(report.findings.length).toBeGreaterThan(0);
    for (const finding of report.findings) {
      expect(html).toContain(finding.id);
      expect(html).toContain(escapeHtml(finding.hypothesis));
      for (const item of [...finding.supportingEvidence, ...finding.counterEvidence]) {
        expect(html).toContain(item.formulaId);
        for (const ref of item.rowRefs) {
          expect(html).toContain(`${escapeHtml(ref.file)}:${ref.row}`);
        }
      }
    }

    // Fully offline: no external resources, no scripts, no URLs at all.
    expect(html).not.toContain('http');
    expect(html).not.toContain('<link');
    expect(html).not.toContain('<script');
    expect(html).not.toContain('src=');
  });

  it('escapes malicious strings everywhere in the HTML output', () => {
    const html = renderReportHtml(maliciousReport());
    expect(html).not.toContain('<img');
    expect(html).not.toContain('<script');
    expect(html).not.toContain('<b>EVIL</b>');
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;.csv');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).toContain('&lt;b&gt;EVIL&lt;/b&gt;');
    expect(html).toContain('a&quot;b&#39;c&amp;d&lt;e&gt;');
  });

  it('is deterministic: the same report renders byte-identically twice', async () => {
    const report = await aa05Report();
    expect(renderReportHtml(report)).toBe(renderReportHtml(report));
  });
});

describe('renderFindingsCsv (T011)', () => {
  it('renders the AA-05 findings with the exact header and traceable evidence', async () => {
    const report = await aa05Report();
    const csv = renderFindingsCsv(report);

    expect(csv.endsWith('\r\n')).toBe(true);
    const lines = csv.split('\r\n');
    expect(lines[0]).toBe(
      'id,category,code,status,severity,symbol,event_date,hypothesis,'
      + 'supporting_evidence,counter_evidence,alternatives,missing_evidence',
    );

    const parsed = parseCsvObjects(csv);
    expect(parsed.errors).toEqual([]);
    expect(parsed.data).toHaveLength(report.findings.length);
    expect(parsed.data.map((row) => row.id)).toEqual(report.findings.map((f) => f.id));

    for (const [index, finding] of report.findings.entries()) {
      const row = parsed.data[index]!;
      expect(row.category).toBe(finding.category);
      expect(row.status).toBe(finding.status);
      expect(row.severity).toBe(finding.severity);
      expect(row.hypothesis).toBe(finding.hypothesis);
      for (const item of finding.supportingEvidence) {
        expect(row.supporting_evidence).toContain(item.formulaId);
        for (const ref of item.rowRefs) {
          expect(row.supporting_evidence).toContain(`${ref.file}:${ref.row}`);
        }
      }
    }
    expect(renderFindingsCsv(report)).toBe(csv);
  });

  it('neutralizes formula injection and round-trips quoted fields', () => {
    const csv = renderFindingsCsv(maliciousReport());
    const parsed = parseCsvObjects(csv);
    expect(parsed.errors).toEqual([]);
    expect(parsed.data).toHaveLength(2);

    const first = parsed.data[0]!;
    // Dangerous lead characters are prefixed with a single quote after parsing.
    expect(first.hypothesis).toBe("'=cmd|' /C calc'!A0");
    expect(parsed.data[1]!.hypothesis).toBe("'@SUM(1+1)");
    expect(first.supporting_evidence).toContain("observed='\t=HYPERLINK(\"x\")");
    expect(first.alternatives).toContain('@SUM(1+1)');
    expect(first.missing_evidence).toContain('-2+3+cmd');
    // Commas, quotes, and the embedded newline survive the round trip.
    expect(first.supporting_evidence).toContain('<script>alert(1)</script>, "quoted",\nsecond line');
    expect(first.supporting_evidence).toContain('expected=a"b\'c&d<e>');
    expect(first.supporting_evidence).toContain('rows=<img src=x onerror=alert(1)>.csv:2');

    // The raw text also carries the defense before any quoting.
    expect(csv).toContain("'=cmd|");
    expect(csv).toContain("'@SUM(1+1)");
  });
});

describe('exportFileName (T011)', () => {
  it('derives dated download names from the report createdAt date', () => {
    const report = maliciousReport();
    expect(exportFileName(report, 'json')).toBe('actionaudit-report-2026-12-13.json');
    expect(exportFileName(report, 'html')).toBe('actionaudit-report-2026-12-13.html');
    expect(exportFileName(report, 'csv')).toBe('actionaudit-findings-2026-12-13.csv');
    const odd = { ...report, createdAt: 'not a date/with:chars' };
    expect(exportFileName(odd, 'json')).toMatch(/^actionaudit-report-[A-Za-z0-9-]+\.json$/);
  });
});

describe('export samples (T011 evidence)', () => {
  it('writes the AA-05 JSON/HTML/CSV samples to evidence/export_samples', async () => {
    const report = await aa05Report();
    const dir = join(process.cwd(), 'evidence', 'export_samples');
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'report.json'), serializeReport(report));
    writeFileSync(join(dir, 'report.html'), renderReportHtml(report));
    writeFileSync(join(dir, 'findings.csv'), renderFindingsCsv(report));
    expect(existsSync(join(dir, 'report.json'))).toBe(true);
    expect(existsSync(join(dir, 'report.html'))).toBe(true);
    expect(existsSync(join(dir, 'findings.csv'))).toBe(true);
    expect(JSON.parse(readFileSync(join(dir, 'report.json'), 'utf8')).schema_version)
      .toBe(REPORT_SCHEMA_VERSION);
  });
});
