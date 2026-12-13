import Decimal from 'decimal.js';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseActionsCsv, parseIntradayCsv, parsePricesCsv } from '../../src/io/csv';
import type { AuditConfig, CorporateAction, IntradayBar, PriceRow } from '../../src/core/types';

const ORACLE = join(process.cwd(), 'oracle', 'reference_math.py');

export interface LoadedFixture {
  id: string;
  prices: PriceRow[];
  actions: CorporateAction[];
  intraday: IntradayBar[];
  config: AuditConfig;
  expected: Record<string, unknown>;
  fixture: Record<string, unknown>;
}

function readFixtureFile(id: string, name: string): string {
  return readFileSync(join(process.cwd(), 'tests', 'fixtures', id, name), 'utf8');
}

export function loadFixture(id: string): LoadedFixture {
  const fixture = JSON.parse(readFixtureFile(id, 'fixture.json')) as Record<string, unknown>;
  const expected = JSON.parse(readFixtureFile(id, 'expected.json')) as Record<string, unknown>;
  const prices = parsePricesCsv(readFixtureFile(id, 'prices.csv'), 'prices.csv');
  const actions = parseActionsCsv(readFixtureFile(id, 'actions.csv'), 'actions.csv');
  let intraday: IntradayBar[] = [];
  try {
    const parsed = parseIntradayCsv(readFixtureFile(id, 'intraday.csv'), 'intraday.csv');
    intraday = parsed.rows;
  } catch {
    intraday = [];
  }
  for (const result of [prices, actions]) {
    const errors = result.issues.filter((issue) => issue.severity === 'ERROR');
    if (errors.length > 0) throw new Error(`${id} fixture parse errors: ${JSON.stringify(errors)}`);
  }
  return {
    id,
    prices: prices.rows,
    actions: actions.rows,
    intraday,
    config: fixture.config as AuditConfig,
    expected,
    fixture,
  };
}

export function runOracle(fixtureDir: string): Record<string, unknown> {
  const stdout = execFileSync('python3', [ORACLE, fixtureDir], { encoding: 'utf8' });
  return JSON.parse(stdout) as Record<string, unknown>;
}

// Fixed-seed perturbation sweep generator (Book §11), shared by the
// hypothesis sweep and the Worker-path sweep (R-19) so both exercise
// exactly the same 1000 cases.
export const PERTURBATION_SEED = 20261213;

export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function perturbationPriceRows(random: () => number): PriceRow[] {
  const dates = Array.from({ length: 14 }, (_, index) =>
    `2026-03-${String(2 + index).padStart(2, '0')}`,
  );
  const base = 80 + random() * 40;
  const splitLike = random() < 0.5;
  const factors = [2, 3, 4, 5, 10, 0.5, 0.25, 0.2];
  const factor = factors[Math.floor(random() * factors.length)]!;
  const volumeScales = random() < 0.5;
  const rows: PriceRow[] = [];
  let walk = base;
  for (let index = 0; index < dates.length; index += 1) {
    const post = index >= 7;
    let close: number;
    let volume: number;
    if (splitLike) {
      const level = post ? base / factor : base;
      close = level * (1 + (random() - 0.5) * 0.02);
      const preVolume = 1000000 * (0.9 + random() * 0.2);
      volume = post && volumeScales ? preVolume * factor * (0.7 + random() * 0.6) : preVolume;
    } else {
      walk *= 1 + (random() - 0.5) * 0.06;
      close = walk;
      volume = 1000000 * (0.7 + random() * 0.6);
    }
    const c = new Decimal(close.toFixed(4));
    rows.push({
      symbol: 'SYNTH', date: dates[index]!, open: c, high: c, low: c, close: c,
      adjClose: c, volume: BigInt(Math.round(volume)), currency: 'USD',
      sourceFile: 'prices.csv', sourceRow: index + 2,
    });
  }
  return rows;
}

/**
 * Independent minimal RFC 4180 reader for round-trip assertions. Kept
 * separate from the product parser so exports are verified by code that
 * shares no implementation with it (papaparse was removed under R-26:
 * its bundle carries network literals).
 */
export function parseCsvMatrix(csv: string): { data: string[][]; errors: string[] } {
  const records: string[][] = [];
  const errors: string[] = [];
  let record: string[] = [];
  let field = '';
  let quoted = false;
  let atFieldStart = true;
  const pushField = () => { record.push(field); field = ''; atFieldStart = true; };
  const pushRecord = () => { pushField(); records.push(record); record = []; };
  for (let i = 0; i < csv.length; i += 1) {
    const ch = csv[i]!;
    if (quoted) {
      if (ch === '"') {
        if (csv[i + 1] === '"') { field += '"'; i += 1; } else quoted = false;
      } else field += ch;
    } else if (ch === '"' && atFieldStart) {
      quoted = true; atFieldStart = false;
    } else if (ch === ',') {
      pushField();
    } else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && csv[i + 1] === '\n') i += 1;
      pushRecord();
    } else {
      field += ch; atFieldStart = false;
    }
  }
  if (quoted) errors.push('unterminated quoted field');
  if (field !== '' || record.length > 0) pushRecord();
  return { data: records, errors };
}

export function parseCsvObjects(csv: string): { data: Record<string, string>[]; errors: string[] } {
  const { data: records, errors } = parseCsvMatrix(csv);
  const nonEmpty = records.filter((row) => !(row.length === 1 && row[0] === ''));
  const [headers = [], ...rows] = nonEmpty;
  return {
    data: rows.map((row) => Object.fromEntries(headers.map((h, i) => [h, row[i] ?? '']))),
    errors,
  };
}

/** Writes ad-hoc CSVs to a temp fixture directory and runs the Python oracle on them. */
export function runOracleOnCsvs(files: Record<string, string>): Record<string, unknown> {
  const dir = mkdtempSync(join(tmpdir(), 'actionaudit-oracle-'));
  try {
    for (const [name, content] of Object.entries(files)) {
      writeFileSync(join(dir, name), content);
    }
    return runOracle(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
