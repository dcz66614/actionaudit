import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decimalToString } from '../../src/core/decimal';
import { DEFAULT_AUDIT_CONFIG, validateAuditReportShape, type AuditConfig } from '../../src/core/types';
import { handleAuditRequest } from '../../src/worker/audit.worker';
import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
import { mulberry32, perturbationPriceRows, PERTURBATION_SEED } from './fixture-helpers';

function fixtureBytes(id: string, name: string): ArrayBuffer {
  const buffer = readFileSync(join(process.cwd(), 'tests', 'fixtures', id, name));
  return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer;
}

const AA05_CONFIG: AuditConfig = {
  ...DEFAULT_AUDIT_CONFIG,
  priceBasis: 'UNADJUSTED',
  volumeBasis: 'UNADJUSTED',
  adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
  dividendsFieldSemantics: 'UNKNOWN',
};

function auditRequest(requestId: string, files: Extract<WorkerRequest, { type: 'AUDIT' }>['files']): WorkerRequest {
  return { type: 'AUDIT', requestId, files, config: { ...AA05_CONFIG } };
}

describe('audit worker handler', () => {
  it('audits AA-05 bytes end to end with monotonic progress and a timeline', async () => {
    const responses: WorkerResponse[] = [];
    await handleAuditRequest(
      auditRequest('w-aa05', [
        { role: 'prices', fileName: 'prices.csv', bytes: fixtureBytes('AA-05', 'prices.csv') },
        { role: 'actions', fileName: 'actions.csv', bytes: fixtureBytes('AA-05', 'actions.csv') },
      ]),
      (response) => responses.push(response),
    );

    const progress = responses.filter((r) => r.type === 'PROGRESS');
    expect(progress.length).toBeGreaterThanOrEqual(3);
    const percents = progress.map((r) => (r.type === 'PROGRESS' ? r.percent : -1));
    expect(percents).toEqual([...percents].sort((a, b) => a - b));
    expect(progress.every((r) => r.requestId === 'w-aa05')).toBe(true);

    const result = responses.find((r) => r.type === 'RESULT');
    if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
    expect(validateAuditReportShape(result.report)).toEqual([]);
    expect(result.report.inputManifest.map((entry) => entry.role)).toEqual(['prices', 'actions']);
    expect(result.report.inputManifest[0]?.rowCount).toBe(4);

    const distribution = result.report.findings.filter((f) => f.category === 'DISTRIBUTION');
    expect(distribution.some((f) => f.status === 'INDETERMINATE' && f.eventDate === '2026-06-15')).toBe(true);

    expect(result.timeline).toHaveLength(1);
    const series = result.timeline[0];
    expect(series?.symbol).toBe('SYNTH');
    expect(series?.points).toHaveLength(4);
    expect(series?.points.map((p) => p.date)).toEqual(['2026-06-11', '2026-06-12', '2026-06-15', '2026-06-16']);
    expect(series?.points.map((p) => p.close)).toEqual(['100', '100', '100', '100']);
    expect(series?.points.map((p) => p.adjClose)).toEqual(['95.8', '95.8', '100', '100']);
    expect(series?.volumes.map((v) => v.volume)).toEqual(['1000000', '1000000', '1000000', '1000000']);
  });

  it('reports CANCELLED and no RESULT when cancellation is preset', async () => {
    const responses: WorkerResponse[] = [];
    const post = (response: WorkerResponse) => responses.push(response);
    await handleAuditRequest({ type: 'CANCEL', requestId: 'w-cancel' }, post);
    await handleAuditRequest(
      auditRequest('w-cancel', [
        { role: 'prices', fileName: 'prices.csv', bytes: fixtureBytes('AA-05', 'prices.csv') },
      ]),
      post,
    );
    expect(responses.some((r) => r.type === 'RESULT')).toBe(false);
    expect(responses).toContainEqual(
      expect.objectContaining({ type: 'ERROR', requestId: 'w-cancel', code: 'CANCELLED' }),
    );
  });

  it('reports MISSING_PRICES when no prices file is supplied', async () => {
    const responses: WorkerResponse[] = [];
    await handleAuditRequest(
      auditRequest('w-noprices', [
        { role: 'actions', fileName: 'actions.csv', bytes: fixtureBytes('AA-05', 'actions.csv') },
      ]),
      (response) => responses.push(response),
    );
    expect(responses).toContainEqual(
      expect.objectContaining({ type: 'ERROR', requestId: 'w-noprices', code: 'MISSING_PRICES' }),
    );
    expect(responses.some((r) => r.type === 'RESULT')).toBe(false);
  });

  it('survives non-UTF-8 prices bytes and returns a VALIDATION finding', async () => {
    const responses: WorkerResponse[] = [];
    const badBytes = new Uint8Array([0xff, 0xfe, 0x00, 0x61, 0x80, 0x81]).buffer as ArrayBuffer;
    await handleAuditRequest(
      auditRequest('w-badbytes', [{ role: 'prices', fileName: 'prices.csv', bytes: badBytes }]),
      (response) => responses.push(response),
    );
    const result = responses.find((r) => r.type === 'RESULT');
    if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
    expect(validateAuditReportShape(result.report)).toEqual([]);
    expect(result.report.findings.some((f) => f.category === 'VALIDATION' && f.code === 'INVALID_UTF8')).toBe(true);
    expect(result.timeline).toEqual([]);
  });

  it('applies column mappings and a default symbol', async () => {
    const csv = [
      'Day,Open,High,Low,Close,Shares',
      '2026-01-05,10,11,9,10,5000',
      '2026-01-06,10,11,9,10,5000',
      '',
    ].join('\n');
    const bytes = new TextEncoder().encode(csv).buffer as ArrayBuffer;
    const responses: WorkerResponse[] = [];
    await handleAuditRequest(
      {
        type: 'AUDIT',
        requestId: 'w-mapping',
        files: [{ role: 'prices', fileName: 'mapped.csv', bytes }],
        mappings: { prices: { date: 'Day', volume: 'Shares' } },
        defaultSymbol: 'MAPX',
        config: { ...AA05_CONFIG },
      },
      (response) => responses.push(response),
    );
    const result = responses.find((r) => r.type === 'RESULT');
    if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
    expect(result.timeline[0]?.symbol).toBe('MAPX');
    expect(result.timeline[0]?.points).toHaveLength(2);
  });
});

// R-19: the 1000-case perturbation sweep also runs through the full
// Worker pipeline (CSV bytes -> parse -> validate -> audit -> report),
// asserting no no-record jump is ever upgraded to CONFIRMED or
// CONSISTENT anywhere in the assembled findings.
describe('1000-case perturbation sweep through the Worker (R-19, seed 20261213)', () => {
  it('never produces a CONFIRMED or CONSISTENT SPLIT finding', async () => {
    const random = mulberry32(PERTURBATION_SEED);
    let splitFindings = 0;
    for (let index = 0; index < 1000; index += 1) {
      const rows = perturbationPriceRows(random);
      const csv = [
        'symbol,date,open,high,low,close,adj_close,volume,currency',
        ...rows.map((row) => {
          const c = decimalToString(row.close);
          return `SYNTH,${row.date},${c},${c},${c},${c},${c},${row.volume.toString()},USD`;
        }),
        '',
      ].join('\n');
      const responses: WorkerResponse[] = [];
      await handleAuditRequest(
        {
          type: 'AUDIT',
          requestId: `sweep-${index}`,
          files: [{
            role: 'prices', fileName: 'prices.csv',
            bytes: new TextEncoder().encode(csv).buffer as ArrayBuffer,
          }],
          config: {
            ...DEFAULT_AUDIT_CONFIG, priceBasis: 'UNADJUSTED', volumeBasis: 'UNADJUSTED',
          },
        },
        (response) => responses.push(response),
      );
      const result = responses.find((r) => r.type === 'RESULT');
      if (!result || result.type !== 'RESULT') {
        throw new Error(`case ${index}: expected RESULT, got ${JSON.stringify(responses)}`);
      }
      const splits = result.report.findings.filter((finding) => finding.category === 'SPLIT');
      splitFindings += splits.length;
      for (const finding of splits) {
        expect(['SUSPECTED_ANOMALY', 'INDETERMINATE']).toContain(finding.status);
      }
    }
    // Sanity: the sweep must actually produce split-like detections.
    expect(splitFindings).toBeGreaterThan(300);
  }, 180_000);
});
