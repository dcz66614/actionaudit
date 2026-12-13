import { describe, expect, it } from 'vitest';
import { runAudit } from '../../src/core/audit';
import {
  DEFAULT_AUDIT_CONFIG,
  validateAuditReportShape,
  type AuditInput,
} from '../../src/core/types';
import { buildManifestEntry, serializeReport, sha256Hex } from '../../src/io/export';

const CREATED_AT = '2026-12-13T02:00:00.000Z';

function collectKeys(value: unknown, keys: string[] = []): string[] {
  if (Array.isArray(value)) {
    for (const entry of value) collectKeys(entry, keys);
  } else if (typeof value === 'object' && value !== null) {
    for (const [key, entry] of Object.entries(value)) {
      keys.push(key);
      collectKeys(entry, keys);
    }
  }
  return keys;
}

async function emptyInput(): Promise<AuditInput> {
  return {
    prices: [],
    actions: [],
    intraday: [],
    manifest: [
      await buildManifestEntry('prices', 'prices.csv', new TextEncoder().encode('date,open\n'), 0),
    ],
  };
}

describe('sha256Hex (T009)', () => {
  it('matches the empty-input SHA-256 known vector', async () => {
    await expect(sha256Hex(new Uint8Array(0))).resolves.toBe(
      'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    );
  });

  it('matches the "abc" SHA-256 known vector', async () => {
    await expect(sha256Hex(new TextEncoder().encode('abc'))).resolves.toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    );
  });

  it('throws instead of fabricating a hash when bytes are missing', async () => {
    await expect(sha256Hex(undefined as unknown as Uint8Array)).rejects.toThrow(TypeError);
    await expect(
      buildManifestEntry('prices', 'prices.csv', undefined as unknown as Uint8Array, 0),
    ).rejects.toThrow(TypeError);
  });

  it('builds a manifest entry with byte size, row count, and lowercase hex hash', async () => {
    const entry = await buildManifestEntry('actions', 'actions.csv', new TextEncoder().encode('abc'), 7);
    expect(entry).toEqual({
      role: 'actions',
      fileName: 'actions.csv',
      byteSize: 3,
      rowCount: 7,
      sha256: 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    });
  });

  it('rejects a negative or fractional row count', async () => {
    await expect(buildManifestEntry('prices', 'prices.csv', new Uint8Array(0), -1)).rejects.toThrow(RangeError);
    await expect(buildManifestEntry('prices', 'prices.csv', new Uint8Array(0), 1.5)).rejects.toThrow(RangeError);
  });
});

describe('serializeReport (Book §7.4)', () => {
  it('emits the fail-closed schema literals and a complete four-state summary', async () => {
    const report = runAudit(await emptyInput(), DEFAULT_AUDIT_CONFIG, [], { createdAt: CREATED_AT });
    expect(validateAuditReportShape(report)).toEqual([]);

    const text = serializeReport(report);
    expect(text).toContain('"schema_version": "actionaudit.report/v1"');
    expect(text).toContain('"raw_data_modified": false');

    const parsed = JSON.parse(text) as Record<string, unknown>;
    expect(Object.keys(parsed)).toEqual([
      'schema_version',
      'app_version',
      'created_at',
      'input_manifest',
      'config',
      'summary',
      'findings',
      'limitations',
      'raw_data_modified',
    ]);
    const summary = parsed.summary as Record<string, unknown>;
    expect(Object.keys(summary)).toEqual([
      'consistent',
      'suspected_anomaly',
      'confirmed_inconsistency',
      'indeterminate',
    ]);
    expect(collectKeys(parsed).some((key) => key.toLowerCase().includes('score'))).toBe(false);

    const manifest = parsed.input_manifest as Record<string, unknown>[];
    expect(manifest[0]).toEqual({
      role: 'prices',
      file_name: 'prices.csv',
      sha256: (await sha256Hex(new TextEncoder().encode('date,open\n'))),
      bytes: 10,
      rows: 0,
    });

    const config = parsed.config as Record<string, unknown>;
    expect(Object.keys(config)).toEqual([
      'price_basis',
      'volume_basis',
      'adj_close_semantics',
      'dividends_field_semantics',
      'price_tolerance_pct',
      'volume_support_tolerance_pct',
      'session_price_tolerance_pct',
      'session_volume_tolerance_pct',
    ]);
  });

  it('omits undefined optional keys instead of writing null', async () => {
    const report = runAudit(await emptyInput(), DEFAULT_AUDIT_CONFIG, [
      { code: 'TOO_MANY_SYMBOLS', severity: 'ERROR', message: 'Received 21 symbols. The limit is 20.' },
    ], { createdAt: CREATED_AT });
    const parsed = JSON.parse(serializeReport(report)) as {
      findings: Record<string, unknown>[];
    };
    expect(parsed.findings).toHaveLength(1);
    const finding = parsed.findings[0]!;
    expect(finding.code).toBe('TOO_MANY_SYMBOLS');
    expect('symbol' in finding).toBe(false);
    expect('event_date' in finding).toBe(false);
    const supporting = finding.supporting_evidence as Record<string, unknown>[];
    expect('expected' in supporting[0]!).toBe(false);
    // Fix-2 N-05: row_refs carry the file identity `${role}:${fileName}`.
    expect(supporting[0]?.row_refs).toEqual([{ file: 'prices:prices.csv', row: 1 }]);
    expect(Object.keys(finding)).toEqual([
      'id',
      'category',
      'code',
      'status',
      'severity',
      'hypothesis',
      'supporting_evidence',
      'counter_evidence',
      'alternatives',
      'missing_evidence',
    ]);
  });

  it('keeps findings ordered by category, symbol, event date, and first row ref', async () => {
    const report = runAudit(await emptyInput(), DEFAULT_AUDIT_CONFIG, [
      { code: 'B_CODE', severity: 'WARNING', message: 'Second by code.', file: 'prices.csv', row: 9 },
      { code: 'A_CODE', severity: 'WARNING', message: 'First by row.', file: 'prices.csv', row: 3 },
    ], { createdAt: CREATED_AT });
    expect(report.findings.map((finding) => finding.code)).toEqual(['A_CODE', 'B_CODE']);
    expect(report.findings.map((finding) => finding.id)).toEqual(['F-0001', 'F-0002']);
  });
});
