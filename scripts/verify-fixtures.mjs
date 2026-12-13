// T012 verify:fixtures — fail-closed fixture + frozen-literal gate.
//
// Checks, each printed with PASS/FAIL (any FAIL exits 1):
//   1. All eight fixtures (AA-01..AA-08) carry fixture.json with id, config
//      (all eight AuditConfig fields), expectedStatus in the four audit
//      states, and a non-empty derivation.
//   2. Each fixture's expected.json equals a fresh run of the independent
//      Python oracle (oracle/reference_math.py <fixtureDir>), field for
//      field — the same mechanism tests/unit/fixture-helpers.ts uses.
//   3. Frozen specification literals in src/core/types.ts and audit.ts:
//      REPORT_SCHEMA_VERSION, rawDataModified: false, CANDIDATE_SPLIT_RATIOS
//      (2,3,4,5,10,20 and reciprocals), LIMITS (20 / 100000 / 10000 /
//      250000 / 25 MiB), default tolerances (8 / 45 / 0.1 / 0.5).
//
// Runs under plain node (no build artifacts needed): reads files and calls
// python3 for the oracle.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const FOUR_STATES = ['CONSISTENT', 'SUSPECTED_ANOMALY', 'CONFIRMED_INCONSISTENCY', 'INDETERMINATE'];
const CONFIG_FIELDS = [
  'priceBasis', 'volumeBasis', 'adjCloseSemantics', 'dividendsFieldSemantics',
  'priceTolerancePct', 'volumeSupportTolerancePct', 'sessionPriceTolerancePct',
  'sessionVolumeTolerancePct',
];

let failures = 0;
function check(name, ok, detail = '') {
  if (ok) {
    console.log(`PASS ${name}`);
  } else {
    failures += 1;
    console.log(`FAIL ${name}${detail ? ` — ${detail}` : ''}`);
  }
}

function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value !== null && typeof value === 'object') {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

function firstDiff(actual, expected, path) {
  if (canonical(actual) === canonical(expected)) return null;
  if (actual === null || expected === null || typeof actual !== 'object' || typeof expected !== 'object') {
    return `${path}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`;
  }
  if (Array.isArray(actual) !== Array.isArray(expected)) return `${path}: array/object mismatch`;
  const keys = new Set([...Object.keys(actual), ...Object.keys(expected)]);
  for (const key of keys) {
    const diff = firstDiff(actual[key], expected[key], `${path}.${key}`);
    if (diff) return diff;
  }
  return `${path}: values differ`;
}

const fixtureIds = ['AA-01', 'AA-02', 'AA-03', 'AA-04', 'AA-05', 'AA-06', 'AA-07', 'AA-08'];
for (const id of fixtureIds) {
  const dir = join(ROOT, 'tests', 'fixtures', id);
  let fixture;
  try {
    fixture = JSON.parse(readFileSync(join(dir, 'fixture.json'), 'utf8'));
  } catch (error) {
    check(`${id} fixture.json readable`, false, String(error));
    continue;
  }
  check(`${id} fixture.json id`, fixture.id === id, `id=${JSON.stringify(fixture.id)}`);
  const missingFields = CONFIG_FIELDS.filter((field) => !(field in (fixture.config ?? {})));
  check(`${id} fixture.json config complete`, missingFields.length === 0, `missing: ${missingFields.join(', ')}`);
  check(
    `${id} fixture.json expectedStatus in four states`,
    FOUR_STATES.includes(fixture.expectedStatus),
    `expectedStatus=${JSON.stringify(fixture.expectedStatus)}`,
  );
  check(
    `${id} fixture.json derivation present`,
    typeof fixture.derivation === 'string' && fixture.derivation.trim().length > 0,
  );

  let expected;
  try {
    expected = JSON.parse(readFileSync(join(dir, 'expected.json'), 'utf8'));
  } catch (error) {
    check(`${id} expected.json readable`, false, String(error));
    continue;
  }
  let oracleOut;
  try {
    const stdout = execFileSync('python3', [join(ROOT, 'oracle', 'reference_math.py'), dir], { encoding: 'utf8' });
    oracleOut = JSON.parse(stdout);
  } catch (error) {
    check(`${id} oracle run`, false, String(error));
    continue;
  }
  const diff = firstDiff(oracleOut, expected, id);
  check(`${id} expected.json == oracle (field for field)`, diff === null, diff ?? '');
}

// Frozen literals.
const typesSource = readFileSync(join(ROOT, 'src', 'core', 'types.ts'), 'utf8');
const auditSource = readFileSync(join(ROOT, 'src', 'core', 'audit.ts'), 'utf8');

check(
  "types.ts REPORT_SCHEMA_VERSION === 'actionaudit.report/v1'",
  typesSource.includes("export const REPORT_SCHEMA_VERSION = 'actionaudit.report/v1';"),
);
check(
  'audit.ts rawDataModified literal false',
  /rawDataModified:\s*false/.test(auditSource),
);
check(
  'types.ts rawDataModified: false type literal',
  typesSource.includes('rawDataModified: false;'),
);

const ratiosBlock = typesSource.match(/CANDIDATE_SPLIT_RATIOS[^=]*=\s*\[([\s\S]*?)\];/);
const ratioPairs = ratiosBlock
  ? [...ratiosBlock[1].matchAll(/\{\s*num:\s*(\d+)n,\s*den:\s*(\d+)n\s*\}/g)].map((m) => `${m[1]}/${m[2]}`)
  : [];
const expectedRatios = ['2/1', '3/1', '4/1', '5/1', '10/1', '20/1', '1/2', '1/3', '1/4', '1/5', '1/10', '1/20'];
check(
  'types.ts CANDIDATE_SPLIT_RATIOS = 2,3,4,5,10,20 + reciprocals',
  canonical([...ratioPairs].sort()) === canonical([...expectedRatios].sort()),
  `found: ${ratioPairs.join(', ') || '(none)'}`,
);

const limitChecks = [
  ['maxSymbols 20', /maxSymbols:\s*20\b/],
  ['maxPriceRows 100000', /maxPriceRows:\s*100_?000\b/],
  ['maxActionRows 10000', /maxActionRows:\s*10_?000\b/],
  ['maxIntradayRows 250000', /maxIntradayRows:\s*250_?000\b/],
  ['maxFileBytes 25 MiB', /maxFileBytes:\s*25\s*\*\s*1024\s*\*\s*1024\b/],
];
for (const [name, pattern] of limitChecks) {
  check(`types.ts LIMITS ${name}`, pattern.test(typesSource));
}

const toleranceChecks = [
  ['priceTolerancePct 8', /priceTolerancePct:\s*8\b/],
  ['volumeSupportTolerancePct 45', /volumeSupportTolerancePct:\s*45\b/],
  ['sessionPriceTolerancePct 0.1', /sessionPriceTolerancePct:\s*0\.1\b/],
  ['sessionVolumeTolerancePct 0.5', /sessionVolumeTolerancePct:\s*0\.5\b/],
];
for (const [name, pattern] of toleranceChecks) {
  check(`types.ts DEFAULT_AUDIT_CONFIG ${name}`, pattern.test(typesSource));
}

if (failures > 0) {
  console.log(`verify:fixtures FAILED (${failures} check(s))`);
  process.exit(1);
}
console.log('verify:fixtures OK (all checks passed)');
