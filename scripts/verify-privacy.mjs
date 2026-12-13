// T012 privacy static gate: the product must never persist user data or
// phone home. Scans src/, index.html, and the built dist/ bundle for
// storage / telemetry literals. Any hit exits 1 with the offending lines.
//
// Test files are deliberately excluded (they name these APIs to assert
// their absence at runtime). dist/ must exist — run `npm run build` first.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
// R-26: network-capable APIs are forbidden literals too — the product
// must be incapable of phoning home, not merely observed not to.
// Identifier needles match on word boundaries so unrelated identifiers
// (React's internal `cacheSignal`) do not false-positive on `caches`.
const NEEDLES = [
  { label: 'localStorage', pattern: /\blocalStorage\b/i },
  { label: 'sessionStorage', pattern: /\bsessionStorage\b/i },
  { label: 'indexedDB', pattern: /\bindexedDB\b/i },
  { label: 'sendBeacon', pattern: /\bsendBeacon\b/i },
  { label: 'analytics', pattern: /\banalytics\b/i },
  { label: 'fetch(', pattern: /\bfetch\s*\(/i },
  { label: 'XMLHttpRequest', pattern: /\bXMLHttpRequest\b/i },
  { label: 'WebSocket', pattern: /\bWebSocket\b/i },
  { label: 'EventSource', pattern: /\bEventSource\b/i },
  { label: 'document.cookie', pattern: /\bdocument\.cookie\b/i },
  { label: 'caches', pattern: /\bcaches\b/i },
];

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) out.push(...walk(path));
    else out.push(path);
  }
  return out;
}

if (!existsSync(join(ROOT, 'dist'))) {
  console.log('FAIL dist/ missing — run npm run build before the privacy gate');
  process.exit(1);
}

const files = [
  ...walk(join(ROOT, 'src')),
  join(ROOT, 'index.html'),
  ...walk(join(ROOT, 'dist')),
].filter((path) => /\.(ts|tsx|js|mjs|css|html)$/.test(path));

let failures = 0;
for (const { label, pattern } of NEEDLES) {
  const hits = [];
  for (const file of files) {
    const lines = readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, index) => {
      if (pattern.test(line)) {
        hits.push(`${file.replace(`${ROOT}/`, '')}:${index + 1}: ${line.trim().slice(0, 160)}`);
      }
    });
  }
  if (hits.length === 0) {
    console.log(`PASS no '${label}' in src/, index.html, dist/ (${files.length} files scanned)`);
  } else {
    failures += 1;
    console.log(`FAIL '${label}' found:`);
    for (const hit of hits) console.log(`  ${hit}`);
  }
}

if (failures > 0) {
  console.log(`verify-privacy FAILED (${failures} needle(s) hit)`);
  process.exit(1);
}
console.log('verify-privacy OK (no storage/telemetry literals)');
