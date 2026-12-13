## scripts/verify-fixtures.mjs (part 2/2)
SHA-256: 5c16c438ab32b2d29017adba5271c19313f7d44b92178dace64097dbab1e6371
Bytes: 6345
Lines: 156
Part: 2/2, lines 155-156

````text
0155| }
0156| console.log('verify:fixtures OK (all checks passed)');
````

## scripts/verify-privacy.mjs
SHA-256: e87a6378eeb984c34d615a45ce249d8b7bea2936d254bfe35df01f8d15c8a461
Bytes: 2756
Lines: 74

````text
0001| // T012 privacy static gate: the product must never persist user data or
0002| // phone home. Scans src/, index.html, and the built dist/ bundle for
0003| // storage / telemetry literals. Any hit exits 1 with the offending lines.
0004| //
0005| // Test files are deliberately excluded (they name these APIs to assert
0006| // their absence at runtime). dist/ must exist — run `npm run build` first.
0007| import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
0008| import { join } from 'node:path';
0009| 
0010| const ROOT = process.cwd();
0011| // R-26: network-capable APIs are forbidden literals too — the product
0012| // must be incapable of phoning home, not merely observed not to.
0013| // Identifier needles match on word boundaries so unrelated identifiers
0014| // (React's internal `cacheSignal`) do not false-positive on `caches`.
0015| const NEEDLES = [
0016|   { label: 'localStorage', pattern: /\blocalStorage\b/i },
0017|   { label: 'sessionStorage', pattern: /\bsessionStorage\b/i },
0018|   { label: 'indexedDB', pattern: /\bindexedDB\b/i },
0019|   { label: 'sendBeacon', pattern: /\bsendBeacon\b/i },
0020|   { label: 'analytics', pattern: /\banalytics\b/i },
0021|   { label: 'fetch(', pattern: /\bfetch\s*\(/i },
0022|   { label: 'XMLHttpRequest', pattern: /\bXMLHttpRequest\b/i },
0023|   { label: 'WebSocket', pattern: /\bWebSocket\b/i },
0024|   { label: 'EventSource', pattern: /\bEventSource\b/i },
0025|   { label: 'document.cookie', pattern: /\bdocument\.cookie\b/i },
0026|   { label: 'caches', pattern: /\bcaches\b/i },
0027| ];
0028| 
0029| function walk(dir) {
0030|   const out = [];
0031|   for (const entry of readdirSync(dir)) {
0032|     const path = join(dir, entry);
0033|     if (statSync(path).isDirectory()) out.push(...walk(path));
0034|     else out.push(path);
0035|   }
0036|   return out;
0037| }
0038| 
0039| if (!existsSync(join(ROOT, 'dist'))) {
0040|   console.log('FAIL dist/ missing — run npm run build before the privacy gate');
0041|   process.exit(1);
0042| }
0043| 
0044| const files = [
0045|   ...walk(join(ROOT, 'src')),
0046|   join(ROOT, 'index.html'),
0047|   ...walk(join(ROOT, 'dist')),
0048| ].filter((path) => /\.(ts|tsx|js|mjs|css|html)$/.test(path));
0049| 
0050| let failures = 0;
0051| for (const { label, pattern } of NEEDLES) {
0052|   const hits = [];
0053|   for (const file of files) {
0054|     const lines = readFileSync(file, 'utf8').split('\n');
0055|     lines.forEach((line, index) => {
0056|       if (pattern.test(line)) {
0057|         hits.push(`${file.replace(`${ROOT}/`, '')}:${index + 1}: ${line.trim().slice(0, 160)}`);
0058|       }
0059|     });
0060|   }
0061|   if (hits.length === 0) {
0062|     console.log(`PASS no '${label}' in src/, index.html, dist/ (${files.length} files scanned)`);
0063|   } else {
0064|     failures += 1;
0065|     console.log(`FAIL '${label}' found:`);
0066|     for (const hit of hits) console.log(`  ${hit}`);
0067|   }
0068| }
0069| 
0070| if (failures > 0) {
0071|   console.log(`verify-privacy FAILED (${failures} needle(s) hit)`);
0072|   process.exit(1);
0073| }
0074| console.log('verify-privacy OK (no storage/telemetry literals)');
````

## scripts/verify-release.mjs
SHA-256: f50d329275b3d80bb3c006ac2ff36d186189f3c8e2451af1785a5f73822920cb
Bytes: 10734
Lines: 223

````text
0001| import assert from 'node:assert/strict';
0002| import {
0003|   RELEASE, SOURCE, ZIP, MANIFEST, FILE_LIST, GIT_METADATA, REVIEW, REVIEW_INDEX, NOTES, LICENSE_DOC,
0004|   TEST_EVIDENCE, CORE_FILES, TASKS, TASK_INDEX_SOURCE, SCREENSHOTS, PACK_LIMIT,
0005|   binaryNote, buildZip, checkSpecs, comparePaths, dependencyNotices, describeFile, evidenceCopies,
0006|   fileList, isPack, isReviewOutput, linePrefix, manifest, packPath, readEntries, readOptional,
0007|   reviewIndexHeader, reviewIndexRow, sha256, taskRecords,
0008| } from './release-lib.mjs';
0009| 
0010| let failures = 0;
0011| function check(name, verify) {
0012|   try {
0013|     const detail = verify();
0014|     console.log(`PASS ${name}${detail ? ` — ${detail}` : ''}`);
0015|   } catch (error) {
0016|     failures++;
0017|     console.log(`FAIL ${name} — ${error.message}`);
0018|   }
0019| }
0020| 
0021| let entries;
0022| let secondEntries;
0023| let rebuilt;
0024| let secondZip;
0025| function entry(path) {
0026|   assert(entries?.has(path), `Missing release entry: ${path}`);
0027|   return entries.get(path);
0028| }
0029| const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
0030| const asText = (path) => utf8.decode(entry(path));
0031| 
0032| function verifyReview() {
0033|   const paths = [...entries.keys()].filter((path) => !isReviewOutput(path)).sort(comparePaths);
0034|   const packs = [...entries.keys()].filter(isPack);
0035|   assert(packs.length > 0, 'Review packs are missing');
0036|   let index = reviewIndexHeader;
0037|   let nextFile = 0;
0038|   const reviewed = new Map();
0039| 
0040|   // Use numeric order, including when there are more than 99 packs.
0041|   for (let number = 1; number <= packs.length; number++) {
0042|     const pack = packPath(number);
0043|     assert(entry(pack).length <= PACK_LIMIT, `Review pack exceeds ${PACK_LIMIT} bytes: ${pack}`);
0044|     const lines = asText(pack).split('\n');
0045|     assert.equal(lines.pop(), '', `Pack must end with a newline: ${pack}`);
0046|     let nextLine = 0;
0047|     let sections = 0;
0048|     while (nextLine < lines.length) {
0049|       const path = paths[nextFile];
0050|       assert(path, `Unexpected extra review section in ${pack}`);
0051|       if (!reviewed.has(path)) reviewed.set(path, { info: describeFile(entry(path)), parts: [] });
0052|       const { info, parts } = reviewed.get(path);
0053|       const consume = (expected) => assert.equal(lines[nextLine++], expected, `Invalid section for ${path} in ${pack}`);
0054|       const title = `## ${path}`;
0055|       let part = 1;
0056|       let total = 1;
0057|       if (lines[nextLine] !== title) {
0058|         const suffix = lines[nextLine].startsWith(title) && /^ \(part ([1-9]\d*)\/([1-9]\d*)\)$/.exec(lines[nextLine].slice(title.length));
0059|         assert(suffix, `Invalid section header for ${path} in ${pack}`);
0060|         part = Number(suffix[1]);
0061|         total = Number(suffix[2]);
0062|         assert(info.lines && Number.isSafeInteger(total) && total >= 2 && part <= total,
0063|           `Invalid part number or total for ${path} in ${pack}`);
0064|       }
0065|       consume(total === 1 ? title : `${title} (part ${part}/${total})`);
0066|       consume(`SHA-256: ${info.hash}`);
0067|       consume(`Bytes: ${info.bytes}`);
0068|       let start = 1;
0069|       let end = info.lines?.length;
0070|       let segmentLine;
0071|       const content = [];
0072|       if (info.lines) {
0073|         consume(`Lines: ${info.lines.length}`);
0074|         if (total > 1) {
0075|           const range = /^Part: ([1-9]\d*)\/([1-9]\d*), (?:lines|line ([1-9]\d*) segments) ([1-9]\d*)-([1-9]\d*)$/
0076|             .exec(lines[nextLine]);
0077|           assert(range, `Invalid part range for ${path} in ${pack}`);
0078|           assert(Number(range[1]) === part && Number(range[2]) === total, `Part range header differs for ${path} in ${pack}`);
0079|           segmentLine = range[3] === undefined ? undefined : Number(range[3]);
0080|           start = Number(range[4]);
0081|           end = Number(range[5]);
0082|           const limit = segmentLine === undefined ? info.lines.length : info.lines[segmentLine - 1]?.length ?? 0;
0083|           assert(start <= end && end <= limit, `Out-of-bounds part range for ${path} in ${pack}`);
0084|           nextLine++;
0085|         }
0086|         consume('');
0087|         consume('````text');
0088|         for (let position = start; position <= end; position++) {
0089|           const source = lines[nextLine++];
0090|           const line = segmentLine ?? position;
0091|           const prefix = linePrefix(line - 1, segmentLine !== undefined && position > 1);
0092|           assert(source?.startsWith(prefix), `Invalid line ${line} for ${path} in ${pack}`);
0093|           const text = source.slice(prefix.length);
0094|           assert(segmentLine === undefined || text.length, `Empty segment ${position} for ${path} in ${pack}`);
0095|           content.push(text);
0096|         }
0097|         consume('````');
0098|         if (part === total && !info.endsInNewline) consume('EOF-NO-NEWLINE');
0099|       } else {
0100|         consume(binaryNote);
0101|       }
0102|       consume('');
0103|       parts.push({ part, total, number, start, end, segmentLine, content });
0104|       if (part === total) nextFile++;
0105|       sections++;
0106|     }
0107|     assert(sections > 0, `Empty review pack: ${pack}`);
0108|   }
0109| 
0110|   assert.equal(nextFile, paths.length, `Missing review section for ${paths[nextFile]}`);
0111|   for (const [path, { info, parts }] of reviewed) {
0112|     const sourceLines = [];
0113|     let segments = [];
0114|     for (const [i, section] of parts.entries()) {
0115|       assert(section.part === i + 1 && section.total === parts.length, `Incomplete or inconsistent parts for ${path}`);
0116|       assert.equal(section.number, parts[0].number + i, `Parts are out of order or span nonconsecutive packs for ${path}`);
0117|       if (!info.lines) continue;
0118|       const nextSourceLine = sourceLines.length + 1;
0119|       if (section.segmentLine === undefined) {
0120|         assert.equal(section.start, nextSourceLine, `Part line ranges are not contiguous for ${path}`);
0121|         for (const line of section.content) sourceLines.push(line);
0122|       } else {
0123|         assert.equal(section.segmentLine, nextSourceLine, `Segmented line is out of order for ${path}`);
0124|         assert.equal(section.start, segments.length + 1, `Part segment ranges are not contiguous for ${path}`);
0125|         for (const segment of section.content) segments.push(segment);
0126|         if (parts[i + 1]?.segmentLine !== section.segmentLine) {
0127|           assert(segments.length >= 2, `Expected multiple segments for line ${nextSourceLine} of ${path}`);
0128|           sourceLines.push(segments.join(''));
0129|           segments = [];
0130|         }
0131|       }
0132|     }
0133|     if (info.lines) {
0134|       assert.equal(sourceLines.length, info.lines.length, `Part line ranges do not cover ${path}`);
0135|       const reconstructed = sourceLines.join('\n') + (info.endsInNewline ? '\n' : '');
0136|       assert.equal(sha256(reconstructed), info.hash, `Reconstructed bytes differ for ${path}`);
0137|     }
0138|     index += reviewIndexRow(path, info, parts.map(({ number }) => packPath(number)));
0139|   }
0140|   assert.equal(asText(REVIEW_INDEX), index, 'REVIEW_INDEX.md differs from the reviewed entries');
0141|   for (const path of CORE_FILES) assert(reviewed.has(path), `Missing core review file: ${path}`);
0142|   return `${nextFile} entries in ${packs.length} packs`;
0143| }
0144| 
0145| check('two in-memory source ZIP rebuilds are byte-identical', () => {
0146|   entries = readEntries();
0147|   secondEntries = readEntries();
0148|   rebuilt = buildZip(entries);
0149|   secondZip = buildZip(secondEntries);
0150|   assert(rebuilt.equals(secondZip), 'Rebuilt ZIP bytes differ');
0151|   return sha256(rebuilt);
0152| });
0153| 
0154| check('source-release.zip matches the rebuild', () => {
0155|   assert(rebuilt && secondZip, 'ZIP rebuild did not complete');
0156|   const archive = readOptional(ZIP);
0157|   assert(rebuilt.equals(archive ?? secondZip), 'Source ZIP bytes differ');
0158|   return archive ? '' : 'clean copy, compared in-memory ZIPs';
0159| });
0160| 
0161| check('MANIFEST.sha256 matches every ZIP entry exactly', () => {
0162|   assert(entries && secondEntries, 'Entry lists are unavailable');
0163|   const stored = readOptional(MANIFEST);
0164|   assert(Buffer.from(manifest(entries)).equals(stored ?? Buffer.from(manifest(secondEntries))), 'Manifest differs from rebuilt entries');
0165|   return stored ? `${entries.size} entries` : `clean copy, compared ${entries.size} in-memory manifest entries`;
0166| });
0167| 
0168| check('SOURCE_FILE_LIST.txt matches the ZIP entry list', () => {
0169|   assert(entry(FILE_LIST).equals(Buffer.from(fileList(entries.keys()))), 'Source file list differs');
0170| });
0171| check('review index, packs, reconstructed bytes, and core files', verifyReview);
0172| check('frozen Markdown SHA-256 and DOCX signatures', () => {
0173|   checkSpecs((name) => entry(`${RELEASE}/01_specification/${name}`));
0174| });
0175| check('complete lockfile license tables and MIT runtime dependencies', () => {
0176|   const expected = Buffer.from(dependencyNotices());
0177|   for (const path of ['THIRD_PARTY_NOTICES.md', LICENSE_DOC]) {
0178|     assert(entry(path).equals(expected), `Stale or altered license document: ${path}`);
0179|   }
0180| });
0181| 
0182| check('Plan §9 repository files, README sections, and required screenshots', () => {
0183|   assert.match(asText('LICENSE'), /MIT License/);
0184|   const readme = asText('README.md');
0185|   for (const pattern of [
0186|     /^## .*run/im, /npm ci/, /^## .*four.state/im, /\bCONSISTENT\b/, /\bSUSPECTED_ANOMALY\b/,
0187|     /\bCONFIRMED_INCONSISTENCY\b/, /\bINDETERMINATE\b/, /^## .*privacy.*offline/im,
0188|   ]) {
0189|     assert.match(readme, pattern);
0190|   }
0191|   for (const name of SCREENSHOTS) assert(entry(`evidence/screenshots/${name}`).length > 0);
0192|   assert.equal(JSON.parse(asText('package.json')).scripts['verify:release'], 'node scripts/verify-release.mjs');
0193| });
0194| 
0195| check('Plan §9 release directories and files, task records, and evidence copies', () => {
0196|   for (const path of [
0197|     `${TEST_EVIDENCE}/privacy/README.md`, `${REVIEW}/REVIEW_REPORT.md`, `${NOTES}/release-notes.md`,
0198|     `${NOTES}/release-verification.md`, `${RELEASE}/07_references/REFERENCES.md`,
0199|   ]) {
0200|     assert(entry(path).length > 0, `Empty release document: ${path}`);
0201|   }
0202|   assert.match(asText(GIT_METADATA), /^Source commit: [a-f0-9]{40,64} .+\nBranch: .+\n.+FREEZE\.md outside the source ZIP\.\n$/);
0203|   assert(FILE_LIST.startsWith(`${SOURCE}/`) && entry(FILE_LIST).length > 0);
0204|   const index = entry(TASK_INDEX_SOURCE);
0205|   assert(entry(`${TASKS}/TASK_INDEX.md`).equals(index), 'Task index copy differs');
0206|   for (const [path, record] of taskRecords(asText(TASK_INDEX_SOURCE))) {
0207|     assert(entry(path).equals(Buffer.from(record)), `Task record differs from index: ${path}`);
0208|   }
0209|   for (const [source, target] of [
0210|     ...evidenceCopies(),
0211|     ['05_code_review/REVIEW_REPORT_R14.md', `${REVIEW}/REVIEW_REPORT_R14.md`],
0212|   ]) {
0213|     assert(entry(target).equals(entry(source)), `Evidence copy differs from ${source}: ${target}`);
0214|   }
0215| });
0216| 
0217| check('ZIP excludes dependencies, build output, and handoff paths', () => {
0218|   assert(entries, 'Entry list is unavailable');
0219|   for (const path of entries.keys()) assert(!/^(node_modules|dist|handoff)\//.test(path), `Excluded entry: ${path}`);
0220| });
0221| 
0222| console.log(failures ? `verify:release FAILED (${failures} check(s))` : 'verify:release OK (all checks passed)');
0223| process.exitCode = failures ? 1 : 0;
````

## src/core/.gitkeep
SHA-256: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
Bytes: 0
Lines: 0

````text
````
EOF-NO-NEWLINE

## src/core/audit.ts
SHA-256: bf4a6d84d13d5dd1ee96439009771e0c4c2ef2a46a3c47698d00150be130d346
Bytes: 9292
Lines: 237

````text
0001| import { checkDistributionEvents, DISTRIBUTION_MATCH_TOLERANCE_PCT } from './distribution-audit';
0002| import {
0003|   distributionFindingDrafts,
0004|   sessionFindingDrafts,
0005|   splitFindingDrafts,
0006|   validationFindingDrafts,
0007|   type FindingDraft,
0008| } from './evidence';
0009| import { checkSessions } from './session-audit';
0010| import { checkSplitEvents, detectSplitHypotheses, SPLIT_WINDOW_SIZE } from './split-audit';
0011| import {
0012|   REPORT_SCHEMA_VERSION,
0013|   type AuditConfig,
0014|   type AuditFinding,
0015|   type AuditInput,
0016|   type AuditReport,
0017|   type AuditSummary,
0018|   type FindingCategory,
0019|   type InputManifestEntry,
0020|   type ValidationIssue,
0021| } from './types';
0022| 
0023| // Keep in sync with package.json "version".
0024| export const APP_VERSION = '0.1.0';
0025| 
0026| export interface RunAuditOptions {
0027|   /** Report creation timestamp, injected by the caller; the core never reads a clock. */
0028|   createdAt: string;
0029|   appVersion?: string;
0030| }
0031| 
0032| const CATEGORY_ORDER: Record<FindingCategory, number> = {
0033|   SPLIT: 0,
0034|   DISTRIBUTION: 1,
0035|   SESSION: 2,
0036|   VALIDATION: 3,
0037| };
0038| 
0039| const ROLE_ORDER: Record<InputManifestEntry['role'], number> = {
0040|   prices: 0,
0041|   actions: 1,
0042|   intraday: 2,
0043| };
0044| 
0045| function compareText(a: string, b: string): number {
0046|   if (a < b) return -1;
0047|   return a === b ? 0 : 1;
0048| }
0049| 
0050| function firstRowRef(draft: FindingDraft): { file: string; row: number } {
0051|   return draft.supportingEvidence[0]?.rowRefs[0] ?? { file: '', row: 0 };
0052| }
0053| 
0054| /**
0055|  * Deterministic finding order: category (SPLIT, DISTRIBUTION, SESSION,
0056|  * VALIDATION), then symbol, event date, and the first supporting row
0057|  * reference; code and hypothesis break any remaining tie so identical
0058|  * inputs always serialize byte-identically.
0059|  */
0060| function compareDrafts(a: FindingDraft, b: FindingDraft): number {
0061|   const aRef = firstRowRef(a);
0062|   const bRef = firstRowRef(b);
0063|   return CATEGORY_ORDER[a.category] - CATEGORY_ORDER[b.category]
0064|     || compareText(a.symbol ?? '', b.symbol ?? '')
0065|     || compareText(a.eventDate ?? '', b.eventDate ?? '')
0066|     || compareText(aRef.file, bRef.file)
0067|     || aRef.row - bRef.row
0068|     || compareText(a.code ?? '', b.code ?? '')
0069|     || compareText(a.hypothesis, b.hypothesis);
0070| }
0071| 
0072| function findingId(index: number): string {
0073|   return `F-${String(index + 1).padStart(4, '0')}`;
0074| }
0075| 
0076| function summarize(findings: readonly AuditFinding[]): AuditSummary {
0077|   const summary: AuditSummary = {
0078|     CONFIRMED_INCONSISTENCY: 0,
0079|     SUSPECTED_ANOMALY: 0,
0080|     CONSISTENT: 0,
0081|     INDETERMINATE: 0,
0082|   };
0083|   for (const finding of findings) summary[finding.status] += 1;
0084|   return summary;
0085| }
0086| 
0087| function staticLimitations(): string[] {
0088|   return [
0089|     'Session labels are taken as given in the input and are never inferred.',
0090|     `Split windows use a ${SPLIT_WINDOW_SIZE}-trading-day median heuristic; volume is weak corroboration only and can never confirm a split.`,
0091|     `Distribution multiplier matching uses a fixed ${DISTRIBUTION_MATCH_TOLERANCE_PCT}% relative tolerance.`,
0092|     'Vendor basis declarations (price basis, volume basis, Adj Close semantics, and Dividends field semantics) are trusted as declared and are not independently verified.',
0093|     'No external data is fetched; the audit uses only the supplied files.',
0094|     'Raw input data is not modified; the report only describes the supplied rows.',
0095|   ];
0096| }
0097| 
0098| /**
0099|  * Fix-4 K-04: whole-file unavailability is stated as its own fact —
0100|  * the file identity, its rejection code, and that no usable rows
0101|  * could be read — separately from ordinary per-row parse or
0102|  * validation errors in usable files. A row-limit rejection also
0103|  * states the K-07 counting cap.
0104|  */
0105| function errorFileLimitations(
0106|   issues: readonly ValidationIssue[],
0107|   unavailableFiles: Partial<Record<InputManifestEntry['role'], string>>,
0108|   manifest: readonly InputManifestEntry[],
0109|   notProvidedFiles: Partial<Record<InputManifestEntry['role'], true>> = {},
0110| ): string[] {
0111|   const identityOf = (role: InputManifestEntry['role']): string => {
0112|     const entry = manifest.find((candidate) => candidate.role === role);
0113|     return entry !== undefined ? `${entry.role}:${entry.fileName}` : role;
0114|   };
0115|   const unavailableIdentities = new Set<string>();
0116|   const unavailableCodes = new Set<string>();
0117|   const limitations: string[] = [];
0118|   // Fix-5 L-05: an optional file that was not provided at all is
0119|   // its own fact, distinct from a provided-but-unavailable file
0120|   // and from a usable file with no applicable records.
0121|   for (const role of (Object.keys(notProvidedFiles) as InputManifestEntry['role'][])
0122|     .sort((a, b) => ROLE_ORDER[a] - ROLE_ORDER[b])) {
0123|     if (notProvidedFiles[role] !== true) continue;
0124|     limitations.push(role === 'actions'
0125|       ? 'No actions file was provided; corporate action records could not be consulted, '
0126|         + 'so split and distribution checks that depend on them cannot confirm records.'
0127|       : role === 'intraday'
0128|         ? 'No intraday file was provided; session checks could not be performed.'
0129|         : `No ${role} file was provided; checks depending on it could not be performed.`);
0130|   }
0131|   for (const role of (Object.keys(unavailableFiles) as InputManifestEntry['role'][])
0132|     .sort((a, b) => ROLE_ORDER[a] - ROLE_ORDER[b])) {
0133|     const code = unavailableFiles[role]!;
0134|     const identity = identityOf(role);
0135|     unavailableIdentities.add(identity);
0136|     unavailableCodes.add(code);
0137|     limitations.push(
0138|       `File ${identity} was unavailable (${code}); no usable rows could be read from it, `
0139|       + 'so checks depending on it are indeterminate.'
0140|       + (code === 'TOO_MANY_ROWS'
0141|         ? ' The manifest rowCount is capped at the row limit plus one (limit '
0142|           + 'rejection); the true encountered record count may be higher.'
0143|         : ''),
0144|     );
0145|   }
0146|   const files = new Set<string>();
0147|   let unnamed = false;
0148|   for (const issue of issues) {
0149|     if (issue.severity !== 'ERROR') continue;
0150|     if (issue.file !== undefined) {
0151|       if (!unavailableIdentities.has(issue.file)) files.add(issue.file);
0152|     } else if (!unavailableCodes.has(issue.code)) {
0153|       unnamed = true;
0154|     }
0155|   }
0156|   limitations.push(...[...files].sort(compareText).map((file) =>
0157|     `File ${file} had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.`,
0158|   ));
0159|   if (unnamed) {
0160|     limitations.push(
0161|       'At least one input had parse or validation errors without a named file; conclusions use only the rows that parsed successfully.',
0162|     );
0163|   }
0164|   return limitations;
0165| }
0166| 
0167| function sortedManifest(manifest: readonly InputManifestEntry[]): InputManifestEntry[] {
0168|   return [...manifest]
0169|     .map((entry) => ({ ...entry }))
0170|     .sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role] || compareText(a.fileName, b.fileName));
0171| }
0172| 
0173| /**
0174|  * Runs the full audit: split hypotheses and event checks, distribution
0175|  * checks, session checks, and caller-supplied validation issues are
0176|  * assembled into one four-state report (Book §6.5, §7.4). The summary is a
0177|  * plain per-status count; no aggregate score is computed. Unknown bases and
0178|  * missing evidence can only downgrade a conclusion, never upgrade one.
0179|  */
0180| export function runAudit(
0181|   input: AuditInput,
0182|   config: AuditConfig,
0183|   issues: readonly ValidationIssue[],
0184|   options: RunAuditOptions,
0185| ): AuditReport {
0186|   const unavailableFiles = input.unavailableFiles ?? {};
0187|   const notProvidedFiles = input.notProvidedFiles ?? {};
0188|   const splitHypotheses = detectSplitHypotheses(
0189|     input.prices, input.actions, config, input.droppedPrices ?? [], input.droppedActions ?? [],
0190|     unavailableFiles, notProvidedFiles,
0191|   );
0192|   const splitChecks = checkSplitEvents(
0193|     input.prices, input.actions, config, input.droppedPrices ?? [], input.droppedActions ?? [],
0194|     unavailableFiles,
0195|   );
0196|   const distributionChecks = checkDistributionEvents(
0197|     input.prices, input.actions, config, input.droppedActions ?? [], input.droppedPrices ?? [],
0198|     unavailableFiles,
0199|   );
0200|   const drafts: FindingDraft[] = [
0201|     ...splitFindingDrafts(splitHypotheses, splitChecks),
0202|     ...distributionFindingDrafts(distributionChecks),
0203|     ...sessionFindingDrafts(
0204|       checkSessions(
0205|         input.prices, input.intraday, config, input.droppedIntraday ?? [],
0206|         input.droppedPrices ?? [], unavailableFiles,
0207|       ),
0208|     ),
0209|     ...validationFindingDrafts(issues, input),
0210|   ];
0211| 
0212|   const findings: AuditFinding[] = [...drafts]
0213|     .sort(compareDrafts)
0214|     .map((draft, index) => ({ id: findingId(index), ...draft }));
0215|   const limitations = [...staticLimitations(), ...errorFileLimitations(issues, unavailableFiles, input.manifest, notProvidedFiles)];
0216|   if (splitHypotheses.some((check) => check.commonCurrencyBasisAssumed)
0217|     || splitChecks.some((check) => check.commonCurrencyBasisAssumed)
0218|     || distributionChecks.some((check) => check.commonCurrencyBasisAssumed)) {
0219|     limitations.push(
0220|       'Where no currency is declared for any of the compared amount or price rows, '
0221|       + 'the audit assumes a common currency basis for those rows; amounts, ratios, and conclusions '
0222|       + 'in findings that depend on that assumption rely on it.',
0223|     );
0224|   }
0225| 
0226|   return {
0227|     schemaVersion: REPORT_SCHEMA_VERSION,
0228|     appVersion: options.appVersion ?? APP_VERSION,
0229|     createdAt: options.createdAt,
0230|     inputManifest: sortedManifest(input.manifest),
0231|     config: { ...config },
0232|     summary: summarize(findings),
0233|     findings,
0234|     limitations,
0235|     rawDataModified: false,
0236|   };
0237| }
````

## src/core/decimal.ts
SHA-256: 1dc6804eb87592fca19c1bc8bb7be56f622c16f70ce367381ca5f411bb553d27
Bytes: 2184
Lines: 55

````text
0001| import Decimal from 'decimal.js';
0002| 
0003| Decimal.set({ precision: 28, rounding: Decimal.ROUND_HALF_EVEN });
0004| 
0005| export function decimalFromBigInt(value: bigint): Decimal {
0006|   return new Decimal(value.toString());
0007| }
0008| 
0009| export function decimalToString(value: Decimal): string {
0010|   // C-03: fixed notation expands extreme exponents without bound
0011|   // (1e999999 -> a million characters). Values whose adjusted exponent
0012|   // exceeds ±30 serialize in scientific notation instead; values inside
0013|   // the range (including every fixture) keep the exact fixed form the
0014|   // Python oracle produces.
0015|   if (!value.isFinite()) return value.toString();
0016|   if (value.e > 30 || value.e < -30) return value.toExponential();
0017|   return value.toSignificantDigits().toFixed();
0018| }
0019| 
0020| export function medianDecimal(values: readonly Decimal[]): Decimal | undefined {
0021|   const ordered = [...values].sort((a, b) => a.cmp(b));
0022|   const middle = Math.floor(ordered.length / 2);
0023|   const upper = ordered[middle];
0024|   if (upper === undefined || ordered.length % 2 === 1) return upper;
0025| 
0026|   return ordered[middle - 1]?.plus(upper).div(2);
0027| }
0028| 
0029| export function absoluteResidual(observed: Decimal, expected: Decimal): Decimal {
0030|   return observed.minus(expected).abs();
0031| }
0032| 
0033| export function relativeResidual(observed: Decimal, expected: Decimal): Decimal {
0034|   if (expected.isZero()) return new Decimal(observed.isZero() ? 0 : Infinity);
0035|   return absoluteResidual(observed, expected).div(expected.abs());
0036| }
0037| 
0038| export function withinRelativeTolerance(
0039|   observed: Decimal, expected: Decimal, tolerancePct: number,
0040| ): boolean {
0041|   return relativeResidual(observed, expected).lte(new Decimal(String(tolerancePct)).div(100));
0042| }
0043| 
0044| export function logResidual(observed: Decimal, candidate: Decimal): Decimal {
0045|   if (observed.lte(0) || candidate.lte(0)) return new Decimal(Infinity);
0046|   return absoluteResidual(observed.ln(), candidate.ln());
0047| }
0048| 
0049| export function ratioOrUndefined(numerator: Decimal, denominator: Decimal): Decimal | undefined {
0050|   return denominator.isZero() ? undefined : numerator.div(denominator);
0051| }
0052| 
0053| export function sumDecimals(values: readonly Decimal[]): Decimal {
0054|   return values.reduce((sum, value) => sum.plus(value), new Decimal(0));
0055| }
````

## src/core/distribution-audit.ts
SHA-256: 75f19b8ab3999c2135969afe7324c4185682776cfc20f4848eff08a7401fb539
Bytes: 70156
Lines: 1466

````text
0001| import Decimal from 'decimal.js';
0002| import {
0003|   absoluteResidual, decimalToString, ratioOrUndefined, sumDecimals, withinRelativeTolerance,
0004| } from './decimal';
0005| import { downgradeForDroppedRows } from './split-audit';
0006| import {
0007|   affectingCertainty, droppedCoverageText, droppedRowIdentity, droppedSymbolExcluded,
0008|   type AffectingDroppedRow,
0009|   type AuditConfig, type AuditStatus, type CorporateAction, type DroppedRow,
0010|   type EvidenceItem, type PriceRow, type RowRef,
0011| } from './types';
0012| 
0013| // Book §6.3: F = AdjClose/Close, m_observed = F_prev/F_ex, and each
0014| // distribution interpretation predicts m = 1 - D/P_prev. The adjustment scope
0015| // comes from adjCloseSemantics: under TOTAL_RETURN_ADJUSTED the expected
0016| // multiplier counts the total distribution once. cash_dividend records
0017| // transcribe the source Dividends field, and dividendsFieldSemantics declare
0018| // what that field contains: under INCLUDES_CAPITAL_GAINS the ordinary amount
0019| // is derived as cash_dividend total minus capital-gain total (R-06; a
0020| // negative result contradicts the declaration and stays INDETERMINATE);
0021| // under ORDINARY_ONLY the field total is the ordinary amount. Interpretations
0022| // are built from the derived amounts (TOTAL = ordinary + capital gain,
0023| // DOUBLE_COUNT = ordinary + 2 x capital gain). Unknown semantics never
0024| // produce CONSISTENT, and a double-counted or unadjusted capital gain never
0025| // passes.
0026| 
0027| export type DistributionInterpretationKind =
0028|   | 'ORDINARY_ONLY'
0029|   | 'TOTAL'
0030|   | 'DOUBLE_COUNT'
0031|   | 'UNKNOWN_COUNTED';
0032| 
0033| /**
0034|  * Multiplier matching tolerance (percent, relative). Distribution multipliers
0035|  * are ratios of quoted prices, so they use a tight tolerance; the 8% split
0036|  * window heuristic would bless multipliers that are wrong by several percent
0037|  * of the share price.
0038|  */
0039| export const DISTRIBUTION_MATCH_TOLERANCE_PCT = 0.1;
0040| 
0041| export interface DistributionInterpretation {
0042|   kind: DistributionInterpretationKind;
0043|   /** Summed D when the pricing basis is comparable, its categories are complete for every event, and the declared theory is valid. */
0044|   distributionAmount?: Decimal;
0045|   theoreticalMultiplier?: Decimal;
0046|   residual?: Decimal;
0047|   matches: boolean;
0048|   cumulativeTheoreticalMultiplier?: Decimal;
0049| }
0050| 
0051| export interface DistributionCheck {
0052|   symbol: string;
0053|   exDate: string;
0054|   actionRefs: RowRef[];
0055|   prevRowRef?: RowRef;
0056|   exRowRef?: RowRef;
0057|   prevClose?: Decimal;
0058|   fPrev?: Decimal;
0059|   fEx?: Decimal;
0060|   mObserved?: Decimal;
0061|   /** mObserved with in-interval split factors stripped (R-02); equals mObserved when no split falls in the interval. */
0062|   mDistribution?: Decimal;
0063|   /** Product of split ratios stripped from mObserved, when any split fell in the interval. */
0064|   splitFactorProduct?: Decimal;
0065|   splitActionRefs: RowRef[];
0066|   /** Ex-dates sharing this check's observation interval (R-03); includes exDate. */
0067|   intervalExDates: string[];
0068|   /** Action rows dropped before the audit that bear on this check (R-05). */
0069|   droppedActionRefs: RowRef[];
0070|   /** Price rows dropped inside this check's observation interval (fix-2 N-15). */
0071|   droppedPriceRefs: RowRef[];
0072|   /**
0073|    * True when this ex-date has no usable cash distribution record
0074|    * (synthetic group: every candidate record was dropped, fix-4
0075|    * K-03). The amount fields then hold zero placeholders that must
0076|    * never be presented as observed amounts.
0077|    */
0078|   amountsUnknown: boolean;
0079|   cashCapGainDroppedUnknown: boolean;
0080|   rocDroppedUnknown: boolean;
0081|   amountsDroppedUnknown: boolean;
0082|   ordinaryComputable: boolean;
0083|   ordinaryUncomputableReason?: string;
0084|   currencyBasisProven: boolean;
0085|   commonCurrencyBasisAssumed: boolean;
0086|   categoryPresentations: {
0087|     cashDividend: string;
0088|     capitalGain: string;
0089|     returnOfCapital: string;
0090|     unknown: string;
0091|   };
0092|   /** Usable-record sum for the source Dividends field. Present via categoryPresentations. */
0093|   cashDividendAmount: Decimal;
0094|   /** Ordinary amount derived under the declared field semantics (R-06). Zero when ordinaryComputable is false. */
0095|   ordinaryAmount: Decimal;
0096|   /** Usable-record sums. Present via categoryPresentations. */
0097|   capitalGainAmount: Decimal;
0098|   returnOfCapitalAmount: Decimal;
0099|   unknownAmount: Decimal;
0100|   hasUnknownDistribution: boolean;
0101|   interpretations: DistributionInterpretation[];
0102|   cumulativeObservedMultiplier?: Decimal;
0103|   conclusion: AuditStatus;
0104|   code?: string;
0105|   conditionalNote?: string;
0106|   supportingEvidence: EvidenceItem[];
0107|   counterEvidence: EvidenceItem[];
0108|   alternatives: string[];
0109|   missingEvidence: string[];
0110| }
0111| 
0112| const CASH_ACTION_TYPES = new Set([
0113|   'cash_dividend',
0114|   'capital_gain_distribution',
0115|   'return_of_capital',
0116|   'unknown_cash_distribution',
0117| ]);
0118| 
0119| const INTERPRETATION_LABELS: Record<DistributionInterpretationKind, string> = {
0120|   ORDINARY_ONLY: 'ordinary cash dividends only',
0121|   TOTAL: 'ordinary dividends plus capital-gain distributions counted once',
0122|   DOUBLE_COUNT: 'capital-gain distributions counted twice',
0123|   UNKNOWN_COUNTED: 'ordinary, capital-gain, and unknown distributions counted once',
0124| };
0125| 
0126| function compareText(a: string, b: string): number {
0127|   if (a < b) return -1;
0128|   return a === b ? 0 : 1;
0129| }
0130| 
0131| function rowRef(row: PriceRow | CorporateAction): RowRef {
0132|   return { file: row.sourceFile, row: row.sourceRow };
0133| }
0134| 
0135| interface DistributionGroup {
0136|   symbol: string;
0137|   exDate: string;
0138|   actions: CorporateAction[];
0139| }
0140| 
0141| function groupCashActions(actions: readonly CorporateAction[]): DistributionGroup[] {
0142|   const groups = new Map<string, DistributionGroup>();
0143|   for (const action of actions) {
0144|     if (!CASH_ACTION_TYPES.has(action.actionType)) continue;
0145|     const key = `${action.symbol}\u0000${action.exDate}`;
0146|     const group = groups.get(key) ?? { symbol: action.symbol, exDate: action.exDate, actions: [] };
0147|     group.actions.push(action);
0148|     groups.set(key, group);
0149|   }
0150|   return [...groups.values()].sort((a, b) =>
0151|     compareText(a.symbol, b.symbol) || compareText(a.exDate, b.exDate));
0152| }
0153| 
0154| function participatesInCurrencyBasis(row: CorporateAction | PriceRow): boolean {
0155|   return !('cashAmount' in row && row.cashAmount?.isZero());
0156| }
0157| 
0158| function currencyBasis<T extends CorporateAction | PriceRow>(rows: readonly T[], universeUndeclared: boolean) {
0159|   const declared = new Set<string>();
0160|   const undeclared: T[] = [];
0161|   for (const row of rows) {
0162|     if (!participatesInCurrencyBasis(row)) continue;
0163|     if (row.currency === undefined) undeclared.push(row);
0164|     else declared.add(row.currency);
0165|   }
0166|   return { declared, undeclared, comparable: declared.size <= 1 && (universeUndeclared || undeclared.length === 0) };
0167| }
0168| 
0169| export function distributionCompletenessText(commonCurrencyBasisAssumed: boolean): string {
0170|   return commonCurrencyBasisAssumed
0171|     ? 'The distribution inputs and semantics declarations are complete apart from currency declarations: '
0172|       + 'no currency is declared for the compared rows, so this check assumes a common currency basis.'
0173|     : 'The distribution inputs and semantics declarations are complete.';
0174| }
0175| 
0176| function rowIdentities(rows: readonly (CorporateAction | PriceRow)[]): string {
0177|   return rows.map((row) => `${row.sourceFile}:${row.sourceRow}`).join(', ');
0178| }
0179| 
0180| function declaredCurrencyRows(rows: readonly (CorporateAction | PriceRow)[]): string {
0181|   return rows.filter((row) => row.currency !== undefined && participatesInCurrencyBasis(row))
0182|     .map((row) => `${row.sourceFile}:${row.sourceRow} (${row.currency})`).join(', ');
0183| }
0184| 
0185| function currencyBreakdown(rows: readonly (CorporateAction & { cashAmount: Decimal })[]): string {
0186|   const sums = new Map<string, Decimal>();
0187|   const undeclared: string[] = [];
0188|   for (const row of rows) {
0189|     if (row.currency === undefined) {
0190|       undeclared.push(`undeclared ${decimalToString(row.cashAmount)}`);
0191|     } else {
0192|       sums.set(row.currency, (sums.get(row.currency) ?? new Decimal(0)).plus(row.cashAmount));
0193|     }
0194|   }
0195|   const declared = [...sums.keys()].sort(compareText)
0196|     .map((currency) => `${currency} ${decimalToString(sums.get(currency)!)}`);
0197|   return [...declared, ...undeclared].join(' + ');
0198| }
0199| 
0200| interface EventAmounts {
0201|   ordinary: Decimal;
0202|   capitalGain: Decimal;
0203|   unknown: Decimal;
0204| }
0205| 
0206| function kindAmount(kind: DistributionInterpretationKind, amounts: EventAmounts): Decimal {
0207|   switch (kind) {
0208|     case 'ORDINARY_ONLY':
0209|       return amounts.ordinary;
0210|     case 'TOTAL':
0211|       return amounts.ordinary.plus(amounts.capitalGain);
0212|     case 'DOUBLE_COUNT':
0213|       return amounts.ordinary.plus(amounts.capitalGain.mul(2));
0214|     case 'UNKNOWN_COUNTED':
0215|       return amounts.ordinary.plus(amounts.capitalGain).plus(amounts.unknown);
0216|   }
0217| }
0218| 
0219| const INTERPRETATION_KINDS: DistributionInterpretationKind[] = [
0220|   'ORDINARY_ONLY', 'TOTAL', 'DOUBLE_COUNT', 'UNKNOWN_COUNTED',
0221| ];
0222| 
0223| /**
0224|  * Builds the four interpretations for one observation interval. When
0225|  * several ex-dates share the interval (R-03), each interpretation's
0226|  * theoretical multiplier is the product of the per-event multipliers
0227|  * (1 - D_kind_i / P_prev); the single observed multiplier is compared
0228|  * once, jointly. distributionAmount reports the summed D across events.
0229|  */
0230| function buildInterpretations(
0231|   events: readonly EventAmounts[],
0232|   prevClose: Decimal | undefined,
0233|   mObserved: Decimal | undefined,
0234|   computableKinds: ReadonlySet<DistributionInterpretationKind>,
0235|   theoryComputable: boolean,
0236| ): DistributionInterpretation[] {
0237|   const interpretations = INTERPRETATION_KINDS.map((kind) => {
0238|     const interpretation: DistributionInterpretation = {
0239|       kind,
0240|       matches: false,
0241|     };
0242|     if (!computableKinds.has(kind)) return interpretation;
0243|     interpretation.distributionAmount = sumDecimals(events.map((event) => kindAmount(kind, event)));
0244|     // Fix-2 N-07: a missing amount (or another theory-breaking input)
0245|     // leaves the theoretical multiplier undefined so the cumulative
0246|     // theoretical chain breaks instead of continuing as if the unknown
0247|     // amount were 0.
0248|     if (theoryComputable && prevClose !== undefined && !prevClose.isZero()) {
0249|       let product = new Decimal(1);
0250|       for (const event of events) {
0251|         product = product.mul(new Decimal(1).minus(kindAmount(kind, event).div(prevClose)));
0252|       }
0253|       interpretation.theoreticalMultiplier = product;
0254|     }
0255|     if (mObserved !== undefined && interpretation.theoreticalMultiplier !== undefined) {
0256|       interpretation.residual = absoluteResidual(mObserved, interpretation.theoreticalMultiplier);
0257|     }
0258|     return interpretation;
0259|   });
0260| 
0261|   // Matching is pure tolerance: an interpretation whose relative residual is
0262|   // within the distribution tolerance is supported by the observation. Rival
0263|   // interpretations may match at once when a capital gain is tiny; the
0264|   // conclusion logic, not the match flag, decides which supported
0265|   // interpretation governs the verdict (TOTAL matching always wins).
0266|   for (const interpretation of interpretations) {
0267|     const { theoreticalMultiplier } = interpretation;
0268|     if (mObserved === undefined || theoreticalMultiplier === undefined) continue;
0269|     interpretation.matches = withinRelativeTolerance(
0270|       mObserved, theoreticalMultiplier, DISTRIBUTION_MATCH_TOLERANCE_PCT,
0271|     );
0272|   }
0273|   return interpretations;
0274| }
0275| 
0276| function isValidSplit(action: CorporateAction): boolean {
0277|   const { actionType, splitNum, splitDen } = action;
0278|   if (splitNum === undefined || splitDen === undefined || splitNum <= 0n || splitDen <= 0n) return false;
0279|   return (actionType === 'stock_split' && splitNum > splitDen)
0280|     || (actionType === 'reverse_split' && splitNum < splitDen);
0281| }
0282| 
0283| function matchingKinds(interpretations: readonly DistributionInterpretation[]): string {
0284|   const kinds = interpretations.filter((item) => item.matches).map((item) => item.kind);
0285|   return kinds.length > 0 ? kinds.join(', ') : 'none';
0286| }
0287| 
0288| interface ConclusionOutcome {
0289|   conclusion: AuditStatus;
0290|   code?: string;
0291|   conditionalNote?: string;
0292| }
0293| 
0294| function distributionConclusion(
0295|   computable: boolean,
0296|   hasUnknownDistribution: boolean,
0297|   returnOfCapitalAmount: Decimal,
0298|   capitalGainAmount: Decimal,
0299|   interpretations: readonly DistributionInterpretation[],
0300|   config: AuditConfig,
0301|   provenNegativeDates: readonly string[],
0302| ): ConclusionOutcome {
0303|   const byKind = (kind: DistributionInterpretationKind) =>
0304|     interpretations.find((item) => item.kind === kind)!;
0305| 
0306|   if (!computable) return { conclusion: 'INDETERMINATE' };
0307| 
0308|   if (provenNegativeDates.length > 0) {
0309|     const dateLabel = provenNegativeDates.length === 1 ? 'ex-date' : 'ex-dates';
0310|     return {
0311|       conclusion: 'INDETERMINATE',
0312|       conditionalNote:
0313|         'Under the INCLUDES_CAPITAL_GAINS declaration the cash_dividend total is smaller than '
0314|         + `the capital-gain total for ${dateLabel} ${provenNegativeDates.join(', ')}, yielding `
0315|         + 'a negative derived ordinary amount. The records contradict the declared field '
0316|         + 'semantics and the distribution cannot be judged.',
0317|     };
0318|   }
0319| 
0320|   if (config.adjCloseSemantics === 'UNKNOWN') {
0321|     return {
0322|       conclusion: 'INDETERMINATE',
0323|       conditionalNote:
0324|         `Matching interpretations: ${matchingKinds(interpretations)}. `
0325|         + 'The Adj Close semantics are undeclared, so no interpretation can be '
0326|         + 'judged consistent or inconsistent.',
0327|     };
0328|   }
0329|   if (config.adjCloseSemantics === 'PROVIDER_DEFINED') {
0330|     return {
0331|       conclusion: 'INDETERMINATE',
0332|       conditionalNote:
0333|         `Matching interpretations under a total-return assumption: ${matchingKinds(interpretations)}. `
0334|         + 'Provider-defined Adj Close semantics prevent a firm conclusion.',
0335|     };
0336|   }
0337|   if (hasUnknownDistribution) {
0338|     return {
0339|       conclusion: 'INDETERMINATE',
0340|       conditionalNote:
0341|         'An unknown cash distribution is present; it is never relabelled as an '
0342|         + 'ordinary dividend, so the adjustment cannot be judged.',
0343|     };
0344|   }
0345|   if (returnOfCapitalAmount.gt(0)) {
0346|     return {
0347|       conclusion: 'INDETERMINATE',
0348|       conditionalNote:
0349|         'A return of capital is present; its adjustment treatment is '
0350|         + 'provider-dependent and it is not equated with an ordinary dividend.',
0351|     };
0352|   }
0353|   if (config.dividendsFieldSemantics === 'UNKNOWN') {
0354|     return {
0355|       conclusion: 'INDETERMINATE',
0356|       conditionalNote:
0357|         `Matching interpretations: ${matchingKinds(interpretations)}. `
0358|         + 'The Dividends field semantics are undeclared, so the matching '
0359|         + 'interpretation cannot be selected as the verdict.',
0360|     };
0361|   }
0362|   // TOTAL_RETURN_ADJUSTED with declared field semantics (Book §6.3): the
0363|   // expected multiplier always counts the total distribution once, whichever
0364|   // way the Dividends field is declared. Field semantics only choose the
0365|   // mechanism explanation attached to a failure code.
0366|   if (byKind('TOTAL').matches) {
0367|     // R-09: D/P_prev presumes amounts and P_prev share a price basis; an
0368|     // undeclared price basis keeps the match conditional.
0369|     if (config.priceBasis === 'UNKNOWN') {
0370|       return {
0371|         conclusion: 'INDETERMINATE',
0372|         conditionalNote:
0373|           'The observed multiplier matches the total-distribution expectation, but the price '
0374|           + 'basis is undeclared, so whether the distribution amounts and P_prev share a basis '
0375|           + 'cannot be verified.',
0376|       };
0377|     }
0378|     return { conclusion: 'CONSISTENT' };
0379|   }
0380|   // Fix-2 N-04: confirming an inconsistency requires a declared price
0381|   // basis (Book §6.5) — D/P_prev is meaningless if amounts and P_prev
0382|   // may sit on different bases. Under an UNKNOWN basis every would-be
0383|   // confirmation downgrades to SUSPECTED_ANOMALY, mirroring the session
0384|   // R-08 rule; the mechanism code and conditional evidence are kept.
0385|   const confirm = (code?: string): ConclusionOutcome =>
0386|     config.priceBasis === 'UNKNOWN'
0387|       ? {
0388|         conclusion: 'SUSPECTED_ANOMALY',
0389|         code,
0390|         conditionalNote:
0391|           'The observed multiplier deviates from the total-distribution expectation, but the '
0392|           + 'price basis is undeclared, so whether the distribution amounts and P_prev share a '
0393|           + 'basis cannot be verified and the deviation cannot be confirmed.',
0394|       }
0395|       : { conclusion: 'CONFIRMED_INCONSISTENCY', code };
0396|   if (byKind('DOUBLE_COUNT').matches) {
0397|     return confirm('CAPITAL_GAIN_DOUBLE_COUNT');
0398|   }
0399|   if (byKind('ORDINARY_ONLY').matches && capitalGainAmount.gt(0)) {
0400|     return confirm('CAPITAL_GAIN_NOT_ADJUSTED');
0401|   }
0402|   return confirm();
0403| }
0404| 
0405| interface IntervalCluster {
0406|   groups: DistributionGroup[];
0407|   prevRow?: PriceRow;
0408|   exRow?: PriceRow;
0409| }
0410| 
0411| /**
0412|  * Fix-3 ruling 5 wording for interval coverage, per-row by fix-4
0413|  * K-05: certain attribution "falls in the interval"; coverage
0414|  * resting on an unreliable field "may fall in the interval
0415|  * (attribution unknown)"; a mixed set states both, each tied to
0416|  * its rows.
0417|  */
0418| function intervalCoverageText(dropped: readonly AffectingDroppedRow[], noun: string): string {
0419|   const count = dropped.length;
0420|   const certain = dropped.filter((row) => row.certain).length;
0421|   const mixed = certain > 0 && certain < count;
0422|   const certainCount = mixed ? certain : count;
0423|   const coverage = droppedCoverageText(
0424|     dropped,
0425|     `${mixed ? `${certainCount} ` : ''}${certainCount === 1 ? 'falls' : 'fall'} in the interval`,
0426|     `${mixed ? `${count - certain} ` : ''}may fall in the interval (attribution unknown)`,
0427|   );
0428|   const subject = `${count} dropped ${noun}${count === 1 ? '' : 's'}`;
0429|   return `${subject}${mixed ? ` (${coverage})` : ` ${coverage} and`} ${count === 1 ? 'was' : 'were'} dropped`;
0430| }
0431| 
0432| function droppedRowsByDate(rows: readonly AffectingDroppedRow[]): [string, AffectingDroppedRow[]][] {
0433|   const byDate = new Map<string, AffectingDroppedRow[]>();
0434|   for (const row of rows) {
0435|     const date = row.entry.exDate!; // The caller supplies reliably dated action rows.
0436|     const datedRows = byDate.get(date) ?? [];
0437|     datedRows.push(row);
0438|     byDate.set(date, datedRows);
0439|   }
0440|   return [...byDate.entries()].sort(([a], [b]) => compareText(a, b));
0441| }
0442| 
0443| function droppedIdentities(rows: readonly AffectingDroppedRow[]): string {
0444|   return rows.map(({ entry }) => droppedRowIdentity(entry)).join(', ');
0445| }
0446| 
0447| function buildCheck(
0448|   group: DistributionGroup,
0449|   cluster: IntervalCluster,
0450|   splitActions: readonly CorporateAction[],
0451|   droppedAffecting: readonly AffectingDroppedRow[],
0452|   droppedSplitsAffecting: readonly AffectingDroppedRow[],
0453|   droppedPossibleSplits: readonly AffectingDroppedRow[],
0454|   droppedPricesAffecting: readonly AffectingDroppedRow[],
0455|   config: AuditConfig,
0456|   pricesUnavailableCode?: string,
0457| ): DistributionCheck {
0458|   const dropped = droppedAffecting.map(({ entry }) => entry);
0459|   const droppedSplits = droppedSplitsAffecting.map(({ entry }) => entry);
0460|   const droppedPrices = droppedPricesAffecting.map(({ entry }) => entry);
0461|   const { symbol, exDate, actions } = group;
0462|   // Fix-2 N-03: a synthetic group whose cash rows were all dropped has
0463|   // no surviving action rows; its evidence cites the dropped rows
0464|   // instead of an empty reference list.
0465|   const droppedCashRefs = dropped.map((entry) => ({ file: entry.file, row: entry.row }));
0466|   const actionRefs = actions.length > 0 ? actions.map(rowRef) : droppedCashRefs;
0467|   const { prevRow, exRow } = cluster;
0468|   const intervalExDates = cluster.groups.map((entry) => entry.exDate);
0469|   const joint = cluster.groups.length > 1;
0470| 
0471|   // R-06 semantic merge: cash_dividend records transcribe the source
0472|   // Dividends field. Under INCLUDES_CAPITAL_GAINS that field already
0473|   // contains the capital gains, so the ordinary amount is derived by
0474|   // subtracting them (a negative result means the records contradict the
0475|   // declaration). Under ORDINARY_ONLY (and UNKNOWN, where interpretations
0476|   // are presented without a verdict) the field total is the ordinary amount.
0477|   const includesCapitalGains = config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS';
0478| 
0479|   const isReliableCash = (entry: DroppedRow): boolean =>
0480|     entry.reliableActionType && entry.actionType !== undefined
0481|     && CASH_ACTION_TYPES.has(entry.actionType);
0482|   // Fix-6 J-02/J-03: evidence inherits the amount computation's
0483|   // constraints at the ex-date it describes. A reliable date rules
0484|   // out other dates even when the row's symbol or type is unknown.
0485|   const classifyDroppedCash = (date: string) => {
0486|     const isOtherDate = (entry: DroppedRow): boolean => entry.reliableDate && entry.exDate !== date;
0487|     const certainCashDropped = droppedAffecting.filter(({ entry, certain }) =>
0488|       certain && isReliableCash(entry) && entry.exDate === date);
0489|     const otherDateProvenCash = droppedAffecting.filter(({ entry }) =>
0490|       isReliableCash(entry) && isOtherDate(entry));
0491|     const attributionUnknownCash = droppedAffecting.filter(({ entry, certain }) =>
0492|       isReliableCash(entry) && !(certain && entry.exDate === date) && !isOtherDate(entry));
0493|     const unknownTypeThisDate = droppedAffecting.filter(({ entry }) =>
0494|       !entry.reliableActionType && entry.reliableDate && entry.exDate === date);
0495|     const unknownTypeOtherDate = droppedAffecting.filter(({ entry }) =>
0496|       !entry.reliableActionType && isOtherDate(entry));
0497|     const unknownTypeUnattributed = droppedAffecting.filter(({ entry }) =>
0498|       !entry.reliableActionType && !entry.reliableDate);
0499|     return {
0500|       certainCashDropped, otherDateProvenCash, attributionUnknownCash,
0501|       unknownTypeThisDate, unknownTypeOtherDate, unknownTypeUnattributed,
0502|     };
0503|   };
0504|   const currentDroppedCash = classifyDroppedCash(exDate);
0505| 
0506|   // Interval-level aggregates: ex-dates sharing one (prevRow, exRow)
0507|   // observation interval are judged jointly (R-03), so the conclusion
0508|   // inputs come from the whole cluster, not this ex-date alone.
0509|   const clusterActions = cluster.groups.flatMap((entry) => entry.actions);
0510|   // Missing amounts, zero amounts, and absent categories add no currency participant.
0511|   const clusterAmountRows = clusterActions.filter(
0512|     (action) => action.cashAmount !== undefined && participatesInCurrencyBasis(action),
0513|   );
0514|   const priceRows = [prevRow, exRow].filter((row) => row !== undefined);
0515|   const universe = [...clusterAmountRows, ...priceRows];
0516|   const universeUndeclared = universe.every((row) => row.currency === undefined);
0517|   const { declared: currencies, comparable: priceComparisonProven } = currencyBasis(universe, universeUndeclared);
0518|   const currencyConflict = currencies.size > 1;
0519|   const conflictingRows = currencyConflict ? declaredCurrencyRows(universe) : undefined;
0520|   const clusterEvents = cluster.groups.map((entry) => {
0521|     const possibleDropped = droppedAffecting.filter(({ entry: row, certain }) =>
0522|       (certain && row.exDate === entry.exDate) || !(row.reliableDate && row.exDate !== entry.exDate));
0523|     const category = (actionType: string) => {
0524|       const droppedUnknown = possibleDropped.some(({ entry: row }) =>
0525|         !row.reliableActionType || row.actionType === actionType);
0526|       const rows = entry.actions.filter((action) => action.actionType === actionType);
0527|       const amountRows = rows.filter(
0528|         (action): action is CorporateAction & { cashAmount: Decimal } => action.cashAmount !== undefined,
0529|       );
0530|       const missingAmountRows = rows.filter((action) => action.cashAmount === undefined);
0531|       const basis = currencyBasis(amountRows, universeUndeclared);
0532|       const amount = sumDecimals(amountRows.map((action) => action.cashAmount));
0533|       return { droppedUnknown, amountRows, missingAmountRows, basis, amount };
0534|     };
0535|     const cashCoverage = category('cash_dividend');
0536|     const capGainCoverage = category('capital_gain_distribution');
0537|     const rocCoverage = category('return_of_capital');
0538|     const unknownCoverage = category('unknown_cash_distribution');
0539|     const complete = (coverage: ReturnType<typeof category>) =>
0540|       !coverage.droppedUnknown && coverage.missingAmountRows.length === 0;
0541|     const cashCapGainComplete = complete(cashCoverage) && complete(capGainCoverage);
0542|     const cashCapGainDroppedUnknown = cashCoverage.droppedUnknown || capGainCoverage.droppedUnknown;
0543|     const subtractionBasis = currencyBasis(
0544|       [...cashCoverage.amountRows, ...capGainCoverage.amountRows], universeUndeclared,
0545|     );
0546|     const subtractionComparable = subtractionBasis.comparable;
0547|     const ordinaryBasis = includesCapitalGains ? subtractionBasis : cashCoverage.basis;
0548|     const missingOrdinaryRows = includesCapitalGains
0549|       ? [...cashCoverage.missingAmountRows, ...capGainCoverage.missingAmountRows]
0550|       : cashCoverage.missingAmountRows;
0551|     const ordinaryComputable = ordinaryBasis.comparable && missingOrdinaryRows.length === 0;
0552|     const ordinary = ordinaryComputable
0553|       ? includesCapitalGains ? cashCoverage.amount.minus(capGainCoverage.amount) : cashCoverage.amount
0554|       : new Decimal(0);
0555|     return {
0556|       exDate: entry.exDate,
0557|       cashCoverage, capGainCoverage, rocCoverage, unknownCoverage,
0558|       unknownRows: [...unknownCoverage.amountRows, ...unknownCoverage.missingAmountRows],
0559|       cashComplete: complete(cashCoverage),
0560|       capGainComplete: complete(capGainCoverage),
0561|       cashCapGainComplete,
0562|       unknownComplete: complete(unknownCoverage),
0563|       cashDroppedUnknown: cashCoverage.droppedUnknown,
0564|       capGainDroppedUnknown: capGainCoverage.droppedUnknown,
0565|       cashCapGainDroppedUnknown,
0566|       rocDroppedUnknown: rocCoverage.droppedUnknown,
0567|       amountsDroppedUnknown: cashCapGainDroppedUnknown || rocCoverage.droppedUnknown || unknownCoverage.droppedUnknown,
0568|       amountsComplete: cashCapGainComplete && complete(rocCoverage) && complete(unknownCoverage),
0569|       subtractionComparable,
0570|       ordinaryBasis,
0571|       ordinaryComputable,
0572|       missingOrdinaryRows,
0573|       ordinary,
0574|       capitalGain: capGainCoverage.amount,
0575|       unknown: unknownCoverage.amount,
0576|     };
0577|   });
0578|   const provenNegativeDates = includesCapitalGains
0579|     ? clusterEvents.filter((event) => event.cashCapGainComplete && event.subtractionComparable && event.ordinary.lt(0))
0580|       .map((event) => event.exDate)
0581|     : [];
0582|   const currentEvent = clusterEvents.find((event) => event.exDate === exDate)!;
0583|   const hasUnknownDistribution = currentEvent.unknownRows.length > 0;
0584|   const {
0585|     cashCoverage, capGainCoverage, rocCoverage, unknownCoverage,
0586|     ordinaryBasis, ordinaryComputable, missingOrdinaryRows,
0587|   } = currentEvent;
0588|   const presentCategory = ({ amountRows, amount, basis, missingAmountRows }: typeof cashCoverage) => {
0589|     const subtotal = basis.comparable ? decimalToString(amount) : currencyBreakdown(amountRows);
0590|     if (missingAmountRows.length === 0) return subtotal;
0591|     return amountRows.length === 0 ? 'unknown' : `unknown (usable subtotal ${subtotal})`;
0592|   };
0593|   const categoryPresentations = {
0594|     cashDividend: presentCategory(cashCoverage),
0595|     capitalGain: presentCategory(capGainCoverage),
0596|     returnOfCapital: presentCategory(rocCoverage),
0597|     unknown: presentCategory(unknownCoverage),
0598|   };
0599|   const cashDividendAmount = cashCoverage.amount;
0600|   const capitalGainAmount = capGainCoverage.amount;
0601|   const returnOfCapitalAmount = rocCoverage.amount;
0602|   const unknownAmount = unknownCoverage.amount;
0603|   const ordinaryCurrencyConflict = ordinaryBasis.declared.size > 1;
0604|   const ordinaryAmountRows = includesCapitalGains
0605|     ? [...cashCoverage.amountRows, ...capGainCoverage.amountRows]
0606|     : cashCoverage.amountRows;
0607|   const undeclaredOrdinaryRows = rowIdentities(ordinaryBasis.undeclared);
0608|   const ordinaryUncomputableReason = ordinaryComputable ? undefined
0609|     : missingOrdinaryRows.length > 0 ? `not computable (missing amount for ${rowIdentities(missingOrdinaryRows)})`
0610|       : ordinaryCurrencyConflict ? `not computable (conflicting currencies: ${declaredCurrencyRows(ordinaryAmountRows)})`
0611|         : `not computable (currency not declared for ${undeclaredOrdinaryRows})`;
0612|   const ordinaryAmount = currentEvent.ordinary;
0613|   const currentGroupProvenNegative = provenNegativeDates.includes(exDate);
0614|   const clusterHasUnknown = clusterEvents.some((event) => event.unknownRows.length > 0);
0615|   const clusterReturnOfCapital = sumDecimals(clusterEvents.map((event) => event.rocCoverage.amount));
0616|   const clusterCapitalGain = sumDecimals(clusterEvents.map((event) => event.capitalGain));
0617|   const missingAmount = clusterActions.some((action) => action.cashAmount === undefined)
0618|     || dropped.length > 0;
0619| 
0620|   const prevClose = prevRow?.close;
0621|   let fPrev: Decimal | undefined;
0622|   let fEx: Decimal | undefined;
0623|   let mObserved: Decimal | undefined;
0624|   if (prevRow?.adjClose !== undefined && prevClose !== undefined) {
0625|     fPrev = ratioOrUndefined(prevRow.adjClose, prevClose);
0626|   }
0627|   if (exRow?.adjClose !== undefined) {
0628|     fEx = ratioOrUndefined(exRow.adjClose, exRow.close);
0629|   }
0630|   if (fPrev !== undefined && fEx !== undefined) {
0631|     mObserved = ratioOrUndefined(fPrev, fEx);
0632|   }
0633| 
0634|   // R-02: splits whose ex-date falls in (prevDate, exRowDate] contribute
0635|   // their factor 1/r to m_observed; strip it back out (m_dist = m_obs × Πr)
0636|   // so the distribution comparison sees only the distribution factor. D is
0637|   // per share on the P_prev basis (Book §6.3), matching the stripped value.
0638|   const intervalSplits = prevRow !== undefined && exRow !== undefined
0639|     ? splitActions.filter((action) =>
0640|       action.symbol === symbol
0641|       && isValidSplit(action)
0642|       && action.exDate > prevRow.date
0643|       && action.exDate <= exRow.date)
0644|     : [];
0645|   let splitFactorProduct: Decimal | undefined;
0646|   let mDistribution = mObserved;
0647|   if (intervalSplits.length > 0 && mObserved !== undefined) {
0648|     splitFactorProduct = intervalSplits.reduce(
0649|       (product, action) => product.mul(
0650|         new Decimal(action.splitNum!.toString()).div(new Decimal(action.splitDen!.toString())),
0651|       ),
0652|       new Decimal(1),
0653|     );
0654|     mDistribution = mObserved.mul(splitFactorProduct);
0655|   }
0656|   const splitActionRefs = intervalSplits.map(rowRef);
0657|   const droppedSplitRefs = droppedSplits.map((entry) => ({ file: entry.file, row: entry.row }));
0658|   const droppedActionRefs = [...droppedCashRefs, ...droppedSplitRefs];
0659|   const droppedPriceRefs = droppedPrices.map((entry) => ({ file: entry.file, row: entry.row }));
0660| 
0661|   // Fix-2 N-13: a split record dropped inside the interval leaves the
0662|   // split factor unknown, so the observed multiplier cannot be stripped
0663|   // and the distribution cannot be judged.
0664|   const splitFactorUnknown = droppedSplits.length > 0 || droppedPossibleSplits.length > 0;
0665|   if (splitFactorUnknown) mDistribution = undefined;
0666| 
0667|   // An incomplete group's amounts already make missingAmount true for
0668|   // the whole interval, even when its usable records suggest a negative.
0669|   const theoryBroken = missingAmount || !priceComparisonProven || provenNegativeDates.length > 0;
0670|   const computable = mDistribution !== undefined && priceComparisonProven && !missingAmount && !splitFactorUnknown;
0671|   const computableKinds = new Set<DistributionInterpretationKind>();
0672|   if (provenNegativeDates.length === 0) {
0673|     const cashRows = clusterEvents.flatMap((event) => event.cashCoverage.amountRows);
0674|     const totalRows = [...cashRows, ...clusterEvents.flatMap((event) => event.capGainCoverage.amountRows)];
0675|     const unknownCountedRows = [...totalRows, ...clusterEvents.flatMap((event) => event.unknownCoverage.amountRows)];
0676|     const cashComplete = clusterEvents.every((event) => event.cashComplete);
0677|     const cashCapGainComplete = clusterEvents.every((event) => event.cashCapGainComplete);
0678|     if ((includesCapitalGains ? cashCapGainComplete : cashComplete)
0679|       && currencyBasis(includesCapitalGains ? totalRows : cashRows, universeUndeclared).comparable) {
0680|       computableKinds.add('ORDINARY_ONLY');
0681|     }
0682|     if (cashCapGainComplete && currencyBasis(totalRows, universeUndeclared).comparable) {
0683|       computableKinds.add('TOTAL');
0684|       computableKinds.add('DOUBLE_COUNT');
0685|     }
0686|     if (cashCapGainComplete && clusterEvents.every((event) => event.unknownComplete)
0687|       && currencyBasis(unknownCountedRows, universeUndeclared).comparable) {
0688|       computableKinds.add('UNKNOWN_COUNTED');
0689|     }
0690|   }
0691|   const interpretations = buildInterpretations(clusterEvents, prevClose, mDistribution, computableKinds, !theoryBroken);
0692|   const presentsJointEventAmount = (event: (typeof clusterEvents)[number]) =>
0693|     !provenNegativeDates.includes(event.exDate) && event.cashCapGainComplete && event.subtractionComparable;
0694|   const commonCurrencyBasisAssumed = universeUndeclared && (
0695|     interpretations.some((item) => item.distributionAmount !== undefined || item.theoreticalMultiplier !== undefined)
0696|     || provenNegativeDates.length > 0
0697|     || [cashCoverage, capGainCoverage, rocCoverage, unknownCoverage].some(
0698|       ({ basis, amountRows }) => basis.comparable && amountRows.length >= 2,
0699|     )
0700|     || (includesCapitalGains && ordinaryComputable
0701|       && cashCoverage.amountRows.length > 0 && capGainCoverage.amountRows.length > 0)
0702|     || (joint && prevClose !== undefined && !prevClose.isZero() && clusterEvents.some(presentsJointEventAmount))
0703|   );
0704|   const outcome = distributionConclusion(
0705|     computable, clusterHasUnknown, clusterReturnOfCapital, clusterCapitalGain,
0706|     interpretations, config, provenNegativeDates,
0707|   );
0708|   const { code, conditionalNote } = outcome;
0709|   // Fix-2 N-15: dropped price rows inside the interval downgrade the
0710|   // conclusion (CONSISTENT -> INDETERMINATE, CONFIRMED -> SUSPECTED).
0711|   const conclusion = droppedPrices.length > 0
0712|     ? downgradeForDroppedRows(outcome.conclusion)
0713|     : outcome.conclusion;
0714| 
0715|   const priceRefs: RowRef[] = [];
0716|   if (prevRow !== undefined) priceRefs.push(rowRef(prevRow));
0717|   if (exRow !== undefined) priceRefs.push(rowRef(exRow));
0718|   const evidenceRefs = priceRefs.length > 0 ? priceRefs : actionRefs;
0719| 
0720|   // Fix-6 J-01/J-05: report the same date-scoped subsets the amount
0721|   // computation uses. Reliable dates exclude event-date candidacy
0722|   // even when the symbol or type is unknown.
0723|   const {
0724|     certainCashDropped, attributionUnknownCash, otherDateProvenCash,
0725|     unknownTypeThisDate, unknownTypeOtherDate, unknownTypeUnattributed,
0726|   } = currentDroppedCash;
0727|   const amountsUnknown = actions.length === 0;
0728|   const hasCertainCash = certainCashDropped.length > 0;
0729|   const unknownTypeCandidates = new Set([...unknownTypeThisDate, ...unknownTypeUnattributed]);
0730|   const syntheticClauses: string[] = [];
0731|   const droppedMissingClauses: string[] = [];
0732|   if (hasCertainCash) {
0733|     droppedMissingClauses.push(`the dropped cash amounts for ${exDate} are unknown`);
0734|   }
0735|   if (attributionUnknownCash.length > 0) {
0736|     const single = attributionUnknownCash.length === 1;
0737|     const record = single ? 'record' : 'records';
0738|     const belongs = single ? 'it belongs' : 'they belong';
0739|     syntheticClauses.push(hasCertainCash
0740|       ? `${single ? 'An additional' : 'Additional'} dropped cash-type ${record} `
0741|         + `with attribution unknown (${droppedIdentities(attributionUnknownCash)}) `
0742|         + `may also involve ${exDate}; `
0743|         + `whether ${belongs} to this symbol and date cannot be proven`
0744|       : `${single ? 'a dropped cash-type record' : 'dropped cash-type records'} with unreliable attribution `
0745|         + `${single ? 'exists' : 'exist'} (${droppedIdentities(attributionUnknownCash)}), `
0746|         + `but whether ${belongs} to this symbol and date cannot be proven`);
0747|     droppedMissingClauses.push(
0748|       `whether the cash-type ${single ? 'row' : 'rows'} with attribution unknown `
0749|       + `${single ? 'belongs' : 'belong'} to this symbol and date is unknown`,
0750|     );
0751|   }
0752|   const article = hasCertainCash ? 'A' : 'a';
0753|   const droppedSubject = hasCertainCash ? 'Dropped' : 'dropped';
0754|   for (const [date, rows] of droppedRowsByDate(otherDateProvenCash)) {
0755|     const certainRows = rows.filter(({ certain }) => certain);
0756|     const uncertainRows = rows.filter(({ certain }) => !certain);
0757|     if (certainRows.length > 0) {
0758|       const single = certainRows.length === 1;
0759|       syntheticClauses.push(
0760|         `${single ? `${article} dropped cash record` : `${droppedSubject} cash records`} `
0761|         + `dated ${date} (${droppedIdentities(certainRows)}) `
0762|         + `${single ? 'is' : 'are'} proven to belong to another ex-date of the joint interval`
0763|         + (hasCertainCash ? ` and ${single ? 'is not a record' : 'are not records'} for ${exDate}` : ''),
0764|       );
0765|       droppedMissingClauses.push(
0766|         single
0767|           ? `the dropped cash record dated ${date} belongs to another ex-date of the interval and its amount is unknown`
0768|           : `the dropped cash records dated ${date} belong to another ex-date of the interval and their amounts are unknown`,
0769|       );
0770|     }
0771|     if (uncertainRows.length > 0) {
0772|       const single = uncertainRows.length === 1;
0773|       syntheticClauses.push(
0774|         `${single ? `${article} dropped cash-type record` : `${droppedSubject} cash-type records`} `
0775|         + `reliably dated ${date} (${droppedIdentities(uncertainRows)}) `
0776|         + `${single ? 'is not a record' : 'are not records'} for ${exDate}, `
0777|         + `although whether ${single ? 'it belongs' : 'they belong'} to this symbol cannot be proven`,
0778|       );
0779|       droppedMissingClauses.push(
0780|         single
0781|           ? `whether the dropped cash-type record reliably dated ${date} belongs to this symbol is unknown, `
0782|             + `and records reliably dated ${date} are not records for ${exDate}`
0783|           : `the dropped cash-type records reliably dated ${date} are not records for ${exDate}, `
0784|             + 'and whether they belong to this symbol is unknown',
0785|       );
0786|     }
0787|   }
0788|   if (unknownTypeCandidates.size > 0) {
0789|     const identities = droppedIdentities(droppedAffecting.filter((row) => unknownTypeCandidates.has(row)));
0790|     const single = unknownTypeCandidates.size === 1;
0791|     syntheticClauses.push(
0792|       `${hasCertainCash ? (single ? 'An additional' : 'Additional') : 'the'} `
0793|       + `dropped ${single ? 'row' : 'rows'} with unknown type`
0794|       + ` (${identities}) may ${hasCertainCash ? 'also ' : ''}involve a cash distribution`,
0795|     );
0796|     droppedMissingClauses.push(
0797|       `whether the unknown-type ${single ? 'row' : 'rows'} (${identities}) `
0798|       + `${single ? 'involves' : 'involve'} a cash distribution for ${exDate} is unknown`,
0799|     );
0800|   }
0801|   for (const [date, rows] of droppedRowsByDate(unknownTypeOtherDate)) {
0802|     const single = rows.length === 1;
0803|     const typeAndDate = single ? 'has unknown type and is not a record' : 'have unknown type and are not records';
0804|     syntheticClauses.push(
0805|       `${single ? `${article} dropped row` : `${droppedSubject} rows`} `
0806|       + `reliably dated ${date} (${droppedIdentities(rows)}) ${typeAndDate} for ${exDate}`,
0807|     );
0808|     droppedMissingClauses.push(
0809|       `the dropped ${single ? 'row' : 'rows'} reliably dated ${date} ${typeAndDate} for ${exDate}`,
0810|     );
0811|   }
0812|   // A synthetic group always has at least one this-date candidate:
0813|   // certain dropped cash or a dropped row of unknown type at this date.
0814|   const syntheticExplanation = hasCertainCash
0815|     ? `Every cash distribution record for ${exDate} was dropped during parsing or validation; `
0816|       + 'the references cite the dropped records, whose amounts are unknown.'
0817|       + (syntheticClauses.length > 0 ? ` ${syntheticClauses.join('. ')}. All amounts are unknown.` : '')
0818|     : `No usable cash distribution record is available for ${exDate}; `
0819|       + `${syntheticClauses.join('; ')}, so whether a cash distribution record exists cannot be determined for ${exDate} `
0820|       + 'and any amount is unknown.';
0821|   const ordinaryExplanation = ordinaryComputable
0822|     ? 'The ordinary amount is derived by subtracting the capital-gain total.'
0823|     : missingOrdinaryRows.length > 0
0824|       ? 'The ordinary amount cannot be derived by subtraction while an input total is unknown.'
0825|       : ordinaryCurrencyConflict
0826|         ? 'The cash and capital-gain amounts are stated in conflicting currencies, '
0827|           + 'so the ordinary amount cannot be derived by subtraction.'
0828|         : `Currency is not declared for ${undeclaredOrdinaryRows}. A common pricing basis cannot be proven, `
0829|           + 'so the ordinary amount cannot be derived by subtraction.';
0830|   const missingAmountExplanation = (coverage: typeof cashCoverage, total: string) => {
0831|     const rows = coverage.missingAmountRows;
0832|     if (rows.length === 0) return '';
0833|     const subject = rows.length === 1
0834|       ? `A usable ${rows[0]!.actionType} record (${rowIdentities(rows)}) is missing its cash amount`
0835|       : `Usable ${rows[0]!.actionType} records (${rowIdentities(rows)}) are missing their cash amounts`;
0836|     return ` ${subject}, so the ${total} is unknown.`;
0837|   };
0838|   const supportingEvidence: EvidenceItem[] = [{
0839|     formulaId: 'DIST.ACTION_RECORD',
0840|     observed: amountsUnknown
0841|       ? 'amounts unknown (no usable cash distribution record)'
0842|       : `cashDividend=${categoryPresentations.cashDividend}, `
0843|         + `ordinary=${ordinaryUncomputableReason ?? decimalToString(ordinaryAmount)}, `
0844|         + `capitalGain=${categoryPresentations.capitalGain}, `
0845|         + `returnOfCapital=${categoryPresentations.returnOfCapital}, `
0846|         + `unknown=${categoryPresentations.unknown}`
0847|         + (currentEvent.amountsDroppedUnknown ? ' (usable records only; dropped rows may add unknown amounts)' : ''),
0848|     rowRefs: actionRefs,
0849|     explanation: amountsUnknown
0850|       ? syntheticExplanation
0851|       : `Cash distribution records declare distributions on ${exDate}; same-day records are merged.`
0852|         + (includesCapitalGains
0853|           ? ' The cash_dividend records transcribe a Dividends field that already includes capital gains. '
0854|             + ordinaryExplanation
0855|           : '')
0856|         + missingAmountExplanation(cashCoverage, 'cash total')
0857|         + missingAmountExplanation(capGainCoverage, 'capital-gain total')
0858|         + missingAmountExplanation(rocCoverage, 'return-of-capital total')
0859|         + missingAmountExplanation(unknownCoverage, 'unknown cash distribution total')
0860|         + (currentEvent.amountsDroppedUnknown
0861|           ? ' The amounts sum only the usable records; dropped rows may add unknown amounts.'
0862|           : ''),
0863|   }];
0864|   // Each adjustment factor divides two prices from the same row. The
0865|   // observed and split-stripped multipliers are ratios of dimensionless factors.
0866|   if (mObserved !== undefined && fPrev !== undefined && fEx !== undefined) {
0867|     supportingEvidence.push({
0868|       formulaId: 'DIST.ADJ_FACTOR',
0869|       observed: decimalToString(mObserved),
0870|       rowRefs: evidenceRefs,
0871|       explanation:
0872|         `F_prev = AdjClose/Close = ${decimalToString(fPrev)} and F_ex = ${decimalToString(fEx)}, `
0873|         + 'so m_observed = F_prev/F_ex.',
0874|     });
0875|   }
0876|   if (splitFactorProduct !== undefined && mObserved !== undefined && mDistribution !== undefined) {
0877|     supportingEvidence.push({
0878|       formulaId: 'DIST.SPLIT_FACTOR_STRIPPED',
0879|       observed: decimalToString(mDistribution),
0880|       expected: decimalToString(mObserved),
0881|       rowRefs: [...splitActionRefs, ...evidenceRefs],
0882|       explanation:
0883|         `Split(s) in the observation interval contribute a factor of 1/${decimalToString(splitFactorProduct)} `
0884|         + `to m_observed; stripping it gives m_dist = m_observed × ${decimalToString(splitFactorProduct)} `
0885|         + `= ${decimalToString(mDistribution)}`
0886|         + (!theoryBroken ? ', which is compared with the distribution multipliers.' : '.'),
0887|     });
0888|   } else if (splitFactorProduct !== undefined && mObserved !== undefined && droppedPossibleSplits.length > 0) {
0889|     supportingEvidence.push({
0890|       formulaId: 'DIST.SPLIT_FACTOR_STRIPPED',
0891|       observed: 'unknown',
0892|       expected: decimalToString(mObserved),
0893|       rowRefs: [...splitActionRefs, ...evidenceRefs, ...droppedSplitRefs,
0894|         ...droppedPossibleSplits.map(({ entry }) => ({ file: entry.file, row: entry.row }))],
0895|       explanation:
0896|         `The known split factor product ${decimalToString(splitFactorProduct)} is not provably complete because `
0897|         + `dropped ${droppedPossibleSplits.length === 1 ? 'row' : 'rows'} with unknown type `
0898|         + `(${droppedIdentities(droppedPossibleSplits)}) may be further split records, so the stripped multiplier is unknown.`,
0899|     });
0900|   }
0901|   if (joint && prevClose !== undefined && !prevClose.isZero()) {
0902|     const perEvent = clusterEvents.map((event) => {
0903|       if (!presentsJointEventAmount(event)) {
0904|         return `${event.exDate}: D=unknown, multiplier=unknown`;
0905|       }
0906|       const total = kindAmount('TOTAL', event);
0907|       const multiplier = priceComparisonProven ? decimalToString(new Decimal(1).minus(total.div(prevClose))) : 'unknown';
0908|       return `${event.exDate}: D=${decimalToString(total)}, multiplier=${multiplier}`;
0909|     });
0910|     const unknownEventAmounts = clusterEvents.some((event) => !event.cashCapGainComplete);
0911|     // theoryBroken covers missing amounts (including categories outside D),
0912|     // an unproven currency basis, and negated theories.
0913|     const jointComparable = !theoryBroken && mDistribution !== undefined;
0914|     const jointLimitations = [
0915|       unknownEventAmounts
0916|         ? 'The joint comparison cannot be completed because the marked ex-date amounts are unknown.'
0917|         : 'The joint comparison cannot be completed.',
0918|     ];
0919|     if (!unknownEventAmounts && missingAmount) {
0920|       jointLimitations.push(clusterEvents.some((event) => !event.amountsComplete)
0921|         ? 'Other distribution amounts are unknown.'
0922|         : 'Dropped distribution records leave the interval incomplete.');
0923|     }
0924|     if (conflictingRows !== undefined) {
0925|       jointLimitations.push('Conflicting currencies prevent comparing amounts with prices.');
0926|       jointLimitations.push(`The conflicting rows are ${conflictingRows}.`);
0927|     } else if (!priceComparisonProven) {
0928|       jointLimitations.push('Undeclared currencies prevent proving a common pricing basis for amounts and prices.');
0929|     }
0930|     if (provenNegativeDates.length > 0) {
0931|       const dateLabel = provenNegativeDates.length === 1 ? 'ex-date' : 'ex-dates';
0932|       jointLimitations.push(
0933|         `The INCLUDES_CAPITAL_GAINS theory is negated for ${dateLabel} ${provenNegativeDates.join(', ')} `
0934|         + 'because the records contradict the declared semantics.',
0935|       );
0936|     }
0937|     if (mDistribution === undefined) {
0938|       jointLimitations.push('The observed distribution multiplier is unavailable.');
0939|     }
0940|     supportingEvidence.push({
0941|       formulaId: 'DIST.INTERVAL_JOINT',
0942|       observed: perEvent.join('; '),
0943|       rowRefs: [...clusterActions.map(rowRef), ...priceRefs, ...droppedCashRefs],
0944|       explanation:
0945|         `Ex-dates ${intervalExDates.join(', ')} share one observation interval, so their `
0946|         + (jointComparable
0947|           ? 'multipliers are multiplied together and compared once with the single observed '
0948|             + 'multiplier; the interval is never counted twice.'
0949|           : 'multipliers would be combined into a single product for one comparison. '
0950|             + jointLimitations.join(' '))
0951|         + (clusterEvents.some((event) => event.cashCapGainDroppedUnknown)
0952|           ? ' The references include dropped records that may add amounts.'
0953|           : ''),
0954|     });
0955|   }
0956|   // Match and mismatch evidence require a theoretical multiplier, which
0957|   // already requires a proven amount-to-price basis.
0958|   for (const interpretation of interpretations) {
0959|     if (!interpretation.matches || interpretation.theoreticalMultiplier === undefined
0960|       || interpretation.distributionAmount === undefined) continue;
0961|     supportingEvidence.push({
0962|       formulaId: 'DIST.MULTIPLIER_MATCH',
0963|       observed: decimalToString(mDistribution!),
0964|       expected: decimalToString(interpretation.theoreticalMultiplier),
0965|       rowRefs: evidenceRefs,
0966|       explanation:
0967|         `The observed multiplier matches the ${INTERPRETATION_LABELS[interpretation.kind]} `
0968|         + (joint
0969|           ? `interpretation (product of per-event 1 - D_i/P_prev multipliers; combined D = ${decimalToString(interpretation.distributionAmount)}).`
0970|           : `interpretation (1 - D/P_prev with D = ${decimalToString(interpretation.distributionAmount)}).`),
0971|     });
0972|   }
0973|   if (rocCoverage.amountRows.some((action) => action.cashAmount.gt(0))) {
0974|     supportingEvidence.push({
0975|       formulaId: 'DIST.RETURN_OF_CAPITAL',
0976|       observed: categoryPresentations.returnOfCapital,
0977|       rowRefs: actionRefs,
0978|       explanation:
0979|         'The return of capital is reported separately and is not counted as an '
0980|         + 'ordinary dividend in any multiplier interpretation.'
0981|         + (currentEvent.rocDroppedUnknown
0982|           ? ' The amount sums only the usable records; dropped rows may add unknown amounts.'
0983|           : ''),
0984|     });
0985|   }
0986| 
0987|   const counterEvidence: EvidenceItem[] = [];
0988|   // A contradiction depends on complete, comparable subtraction participants
0989|   // for this event, even when those amounts cannot be compared with prices.
0990|   if (currentGroupProvenNegative) {
0991|     counterEvidence.push({
0992|       formulaId: 'DIST.FIELD_SEMANTICS_CONTRADICTION',
0993|       observed:
0994|         `cashDividend=${decimalToString(cashDividendAmount)}, `
0995|         + `capitalGain=${decimalToString(capitalGainAmount)}, `
0996|         + `derivedOrdinary=${decimalToString(ordinaryAmount)}`,
0997|       rowRefs: actionRefs,
0998|       explanation:
0999|         'The Dividends field is declared to include capital gains, yet the cash_dividend total '
1000|         + `is smaller than the capital-gain total for ex-date ${exDate}. Subtracting would make `
1001|         + 'the ordinary amount negative, so the records contradict the declared semantics.',
1002|     });
1003|   }
1004|   if (dropped.length > 0) {
1005|     counterEvidence.push({
1006|       formulaId: 'DIST.DROPPED_ACTION',
1007|       observed: dropped.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
1008|       rowRefs: droppedCashRefs,
1009|       explanation:
1010|         `${intervalCoverageText(droppedAffecting, 'action row')} during parsing or validation, `
1011|         + 'so the total distribution amount '
1012|         + 'across the observation interval is unknown and the interval comparison cannot be completed.',
1013|     });
1014|   }
1015|   if (droppedSplits.length > 0) {
1016|     counterEvidence.push({
1017|       formulaId: 'DIST.DROPPED_SPLIT_ACTION',
1018|       observed: droppedSplits.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
1019|       rowRefs: droppedSplitRefs,
1020|       explanation:
1021|         `${intervalCoverageText(droppedSplitsAffecting, 'split record')} during parsing or validation, `
1022|         + 'so the split factor in the observed '
1023|         + 'multiplier is unknown and cannot be stripped.',
1024|     });
1025|   }
1026|   if (droppedPrices.length > 0) {
1027|     counterEvidence.push({
1028|       formulaId: 'DIST.DROPPED_PRICE_ROW',
1029|       observed: droppedPrices.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
1030|       rowRefs: droppedPriceRefs,
1031|       explanation:
1032|         `${intervalCoverageText(droppedPricesAffecting, 'price row')} during parsing or validation, `
1033|         + 'so the interval endpoints and '
1034|         + 'factors rest on incomplete input.',
1035|     });
1036|   }
1037|   for (const interpretation of interpretations) {
1038|     if (interpretation.matches || interpretation.theoreticalMultiplier === undefined) continue;
1039|     if (mDistribution === undefined) continue;
1040|     counterEvidence.push({
1041|       formulaId: 'DIST.MULTIPLIER_MISMATCH',
1042|       observed: decimalToString(mDistribution),
1043|       expected: decimalToString(interpretation.theoreticalMultiplier),
1044|       rowRefs: evidenceRefs,
1045|       explanation:
1046|         `The observed multiplier does not match the ${INTERPRETATION_LABELS[interpretation.kind]} `
1047|         + `interpretation (residual ${decimalToString(interpretation.residual ?? new Decimal(0))}).`,
1048|     });
1049|   }
1050|   if (code === 'CAPITAL_GAIN_DOUBLE_COUNT') {
1051|     counterEvidence.push({
1052|       formulaId: 'DIST.DOUBLE_COUNT',
1053|       observed: decimalToString(mDistribution!),
1054|       expected: decimalToString(
1055|         interpretations.find((item) => item.kind === 'TOTAL')!.theoreticalMultiplier!,
1056|       ),
1057|       rowRefs: evidenceRefs,
1058|       explanation: config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS'
1059|         ? 'The observed multiplier matches the double-count interpretation: the '
1060|           + 'Dividends field already includes the capital-gain distribution, and '
1061|           + 'the separately listed capital gain appears to have been added again, '
1062|           + 'counting it twice.'
1063|         : 'The observed multiplier matches the double-count interpretation: the '
1064|           + 'capital-gain distribution appears to be counted twice in the '
1065|           + 'adjustment.',
1066|     });
1067|   }
1068|   if (code === 'CAPITAL_GAIN_NOT_ADJUSTED') {
1069|     counterEvidence.push({
1070|       formulaId: 'DIST.CAPITAL_GAIN_NOT_ADJUSTED',
1071|       observed: decimalToString(mDistribution!),
1072|       expected: decimalToString(
1073|         interpretations.find((item) => item.kind === 'TOTAL')!.theoreticalMultiplier!,
1074|       ),
1075|       rowRefs: evidenceRefs,
1076|       explanation: config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS'
1077|         ? 'The observed multiplier matches the ordinary-only interpretation even '
1078|           + 'though the Dividends field includes capital gains: the capital-gain '
1079|           + 'distribution is not reflected in the adjustment factor.'
1080|         : 'The observed multiplier matches the ordinary-only interpretation: the '
1081|           + 'adjustment reflects the ordinary dividend only, so the capital-gain '
1082|           + 'distribution is not reflected in the adjustment factor.',
1083|     });
1084|   }
1085|   if (counterEvidence.length === 0) {
1086|     counterEvidence.push({
1087|       formulaId: 'DIST.COUNTER_EVIDENCE_SCAN',
1088|       observed: 'none',
1089|       rowRefs: actionRefs,
1090|       explanation: 'The available multiplier comparisons yielded no counter-evidence.',
1091|     });
1092|   }
1093| 
1094|   const missingEvidence: string[] = [];
1095|   if (prevRow === undefined) {
1096|     missingEvidence.push('No price row before the ex-date provides the previous close P_prev.');
1097|   }
1098|   if (exRow === undefined) {
1099|     missingEvidence.push('No price row on or after the ex-date provides the ex-date adjustment factor.');
1100|   }
1101|   if (pricesUnavailableCode !== undefined) {
1102|     missingEvidence.push(
1103|       `The prices file is unavailable (${pricesUnavailableCode}); `
1104|       + 'no usable price rows could be read for the observation interval.',
1105|     );
1106|   }
1107|   if (prevRow !== undefined && prevRow.adjClose === undefined) {
1108|     missingEvidence.push('The previous row has no Adj Close value.');
1109|   }
1110|   if (exRow !== undefined && exRow.adjClose === undefined) {
1111|     missingEvidence.push('The ex-date row has no Adj Close value.');
1112|   }
1113|   if (clusterActions.some((action) => action.cashAmount === undefined)) {
1114|     missingEvidence.push('A cash distribution record is missing its cash amount.');
1115|   }
1116|   if (dropped.length > 0) {
1117|     missingEvidence.push(
1118|       `${intervalCoverageText(droppedAffecting, 'action row')} before the audit `
1119|       + `(${dropped.map((entry) => entry.code).join(', ')}); `
1120|       + `${droppedMissingClauses.join('; ')}.`,
1121|     );
1122|   }
1123|   if (droppedSplits.length > 0) {
1124|     missingEvidence.push(
1125|       `${intervalCoverageText(droppedSplitsAffecting, 'split record')} before the audit `
1126|       + `(${droppedSplits.map((entry) => entry.code).join(', ')}); `
1127|       + 'the split factor is unknown.',
1128|     );
1129|   }
1130|   if (droppedPossibleSplits.length > 0) {
1131|     missingEvidence.push(
1132|       `The split factor is unknown: dropped ${droppedPossibleSplits.length === 1 ? 'row' : 'rows'} with unknown type `
1133|       + `(${droppedIdentities(droppedPossibleSplits)}) may be split records in the interval.`,
1134|     );
1135|   }
1136|   if (droppedPrices.length > 0) {
1137|     missingEvidence.push(
1138|       `${intervalCoverageText(droppedPricesAffecting, 'price row')} before the audit `
1139|       + `(${droppedPrices.map((entry) => entry.code).join(', ')}); `
1140|       + 'the interval input is incomplete.',
1141|     );
1142|   }
1143|   if (conflictingRows !== undefined) {
1144|     missingEvidence.push(
1145|       `Conflicting currencies prevent comparing amounts with prices: ${conflictingRows}.`,
1146|     );
1147|   }
1148|   if (!priceComparisonProven) {
1149|     const undeclaredAmounts = clusterAmountRows.filter((row) => row.currency === undefined);
1150|     const undeclaredPrices = priceRows.filter((row) => row.currency === undefined);
1151|     const undeclaredRows = [
1152|       ...(undeclaredAmounts.length > 0
1153|         ? [`amount ${undeclaredAmounts.length === 1 ? 'row' : 'rows'} ${rowIdentities(undeclaredAmounts)}`] : []),
1154|       // The byte-identical R9 control pins the existing label for two undeclared prices.
1155|       ...(undeclaredPrices.length > 0
1156|         ? [`price ${undeclaredPrices.length === 1 ? 'row' : 'row(s)'} ${rowIdentities(undeclaredPrices)}`] : []),
1157|     ];
1158|     if (undeclaredRows.length > 0) {
1159|       missingEvidence.push(
1160|         `Currency is not declared for ${undeclaredRows.join(' and ')}, `
1161|         + 'so a common pricing basis for the amounts and prices cannot be proven.',
1162|       );
1163|     }
1164|   }
1165|   if (config.adjCloseSemantics === 'UNKNOWN') {
1166|     missingEvidence.push('The Adj Close semantics are undeclared.');
1167|   }
1168|   if (config.dividendsFieldSemantics === 'UNKNOWN') {
1169|     missingEvidence.push('The Dividends field semantics are undeclared.');
1170|   }
1171|   if (config.priceBasis === 'UNKNOWN') {
1172|     missingEvidence.push(
1173|       'The price basis is undeclared, so whether the distribution amounts and P_prev share a '
1174|       + 'basis cannot be verified.',
1175|     );
1176|   }
1177|   if (currentGroupProvenNegative) {
1178|     missingEvidence.push(
1179|       'Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total '
1180|       + 'at least the capital-gain total), or a corrected field-semantics declaration.',
1181|     );
1182|   }
1183|   if (includesCapitalGains && !currentEvent.cashCapGainComplete) {
1184|     const { cashComplete, capGainComplete, cashDroppedUnknown, capGainDroppedUnknown } = currentEvent;
1185|     const bothUnknown = !cashComplete && !capGainComplete;
1186|     const unknownTotals = bothUnknown ? 'the cash and capital-gain totals'
1187|       : !cashComplete ? 'the cash total' : 'the capital-gain total';
1188|     const droppedTotals = cashDroppedUnknown && capGainDroppedUnknown ? 'the cash and capital-gain totals'
1189|       : cashDroppedUnknown ? 'the cash total' : 'the capital-gain total';
1190|     const mixedCauses = bothUnknown && cashDroppedUnknown !== capGainDroppedUnknown;
1191|     const cause = mixedCauses
1192|       ? `. Dropped rows may add to ${droppedTotals}. The ${cashDroppedUnknown ? 'capital-gain' : 'cash'} total `
1193|         + 'is unknown because a usable record is missing its cash amount.'
1194|       : currentEvent.cashCapGainDroppedUnknown
1195|         ? ` because dropped rows may add to ${droppedTotals}.`
1196|         : ' because a usable record is missing its cash amount.';
1197|     missingEvidence.push(
1198|       `Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date ${exDate} `
1199|       + `since ${unknownTotals} ${bothUnknown ? 'are' : 'is'} unknown${cause}`,
1200|     );
1201|   }
1202|   if (hasUnknownDistribution) {
1203|     missingEvidence.push('The type of the unknown cash distribution is undeclared.');
1204|   }
1205|   for (const event of clusterEvents) {
1206|     if (event.exDate === exDate || event.unknownRows.length === 0) continue;
1207|     missingEvidence.push(
1208|       `An unknown cash distribution on ex-date ${event.exDate} (${rowIdentities(event.unknownRows)}) `
1209|       + 'shares this observation interval; its type is undeclared, so the joint conclusion for this finding cannot be completed.',
1210|     );
1211|   }
1212|   if (missingEvidence.length === 0) {
1213|     missingEvidence.push(distributionCompletenessText(commonCurrencyBasisAssumed));
1214|   }
1215| 
1216|   return {
1217|     symbol,
1218|     exDate,
1219|     actionRefs,
1220|     prevRowRef: prevRow !== undefined ? rowRef(prevRow) : undefined,
1221|     exRowRef: exRow !== undefined ? rowRef(exRow) : undefined,
1222|     prevClose,
1223|     fPrev,
1224|     fEx,
1225|     mObserved,
1226|     mDistribution,
1227|     splitFactorProduct,
1228|     splitActionRefs,
1229|     intervalExDates,
1230|     droppedActionRefs,
1231|     droppedPriceRefs,
1232|     amountsUnknown,
1233|     cashCapGainDroppedUnknown: currentEvent.cashCapGainDroppedUnknown,
1234|     rocDroppedUnknown: currentEvent.rocDroppedUnknown,
1235|     amountsDroppedUnknown: currentEvent.amountsDroppedUnknown,
1236|     ordinaryComputable,
1237|     ordinaryUncomputableReason,
1238|     currencyBasisProven: priceComparisonProven,
1239|     commonCurrencyBasisAssumed,
1240|     categoryPresentations,
1241|     cashDividendAmount,
1242|     ordinaryAmount,
1243|     capitalGainAmount,
1244|     returnOfCapitalAmount,
1245|     unknownAmount,
1246|     hasUnknownDistribution,
1247|     interpretations,
1248|     conclusion,
1249|     code,
1250|     conditionalNote,
1251|     supportingEvidence,
1252|     counterEvidence,
1253|     alternatives: [
1254|       'The provider Adj Close semantics may differ from the declared semantics.',
1255|       'A distribution may be misclassified in the source records.',
1256|       'Close and Adj Close may come from different data vintages.',
1257|       'The ex-date may be misaligned with the price rows.',
1258|     ],
1259|     missingEvidence,
1260|   };
1261| }
1262| 
1263| const SPLIT_ACTION_TYPES = new Set(['stock_split', 'reverse_split']);
1264| 
1265| export function checkDistributionEvents(
1266|   prices: readonly PriceRow[],
1267|   actions: readonly CorporateAction[],
1268|   config: AuditConfig,
1269|   droppedActions: readonly DroppedRow[] = [],
1270|   droppedPrices: readonly DroppedRow[] = [],
1271|   unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
1272| ): DistributionCheck[] {
1273|   const pricesBySymbol = new Map<string, PriceRow[]>();
1274|   for (const row of prices) {
1275|     const rows = pricesBySymbol.get(row.symbol) ?? [];
1276|     rows.push(row);
1277|     pricesBySymbol.set(row.symbol, rows);
1278|   }
1279|   for (const rows of pricesBySymbol.values()) {
1280|     rows.sort((a, b) => compareText(a.date, b.date) || a.sourceRow - b.sourceRow);
1281|   }
1282| 
1283|   const groups = groupCashActions(actions);
1284| 
1285|   // R-05 + fix-2 (N-01/N-13/N-14), scoped by the fix-3 per-field
1286|   // reliability contract: dropped action rows must reach every
1287|   // distribution check they could bear on. Reliably split-typed rows
1288|   // bear on the interval containing their ex-date (N-13); every other
1289|   // dropped action row (cash-typed, unrecognized type, or unreliable
1290|   // type — possibly cash, N-14) is cash-possible. A cash-possible row
1291|   // with reliable symbol+exDate is attributed to that ex-date and
1292|   // creates a synthetic group when no surviving cash row shares it.
1293|   // Scoping uses reliable fields only (fix-3 ruling 5): a reliable
1294|   // date bounds propagation to intervals covering that date even when
1295|   // the symbol is unreliable (M-05), a reliable symbol bounds it to
1296|   // that symbol's checks when the date is unreliable, and a row with
1297|   // neither reliable reaches every check.
1298|   const isReliableSplit = (entry: DroppedRow): boolean =>
1299|     entry.reliableActionType && entry.actionType !== undefined
1300|     && SPLIT_ACTION_TYPES.has(entry.actionType);
1301|   const cashDropped = droppedActions.filter((entry) => !isReliableSplit(entry));
1302|   const splitDropped = droppedActions.filter(isReliableSplit);
1303|   const possibleSplitsDropped = droppedActions.filter((entry) => entry.role === 'actions' && !entry.reliableActionType);
1304|   const droppedByKey = new Map<string, DroppedRow[]>();
1305|   const unattributable: DroppedRow[] = [];
1306|   for (const entry of cashDropped) {
1307|     if (entry.reliableSymbol && entry.symbol !== undefined
1308|       && entry.reliableDate && entry.exDate !== undefined) {
1309|       const key = `${entry.symbol}\u0000${entry.exDate}`;
1310|       const list = droppedByKey.get(key) ?? [];
1311|       list.push(entry);
1312|       droppedByKey.set(key, list);
1313|       if (!groups.some((group) => group.symbol === entry.symbol && group.exDate === entry.exDate)) {
1314|         groups.push({ symbol: entry.symbol, exDate: entry.exDate, actions: [] });
1315|       }
1316|     } else {
1317|       unattributable.push(entry);
1318|     }
1319|   }
1320|   groups.sort((a, b) => compareText(a.symbol, b.symbol) || compareText(a.exDate, b.exDate));
1321| 
1322|   /** Whether ex-date `date` maps into the cluster's (prevRow, exRow] interval. */
1323|   const cashDateInInterval = (cluster: IntervalCluster, date: string): boolean =>
1324|     (cluster.prevRow === undefined || date > cluster.prevRow.date)
1325|     && (cluster.exRow === undefined || date <= cluster.exRow.date);
1326| 
1327|   // Fix-2 N-01: members of one observation interval share one observed
1328|   // multiplier, so they share the dropped-row facts of the whole
1329|   // interval: the cluster's cash-dropped set is the union over its
1330|   // ex-dates (certain attribution) plus unattributable rows scoped by
1331|   // whichever fields are reliable, passed to every member check.
1332|   const clusterCashDropped = (cluster: IntervalCluster): AffectingDroppedRow[] => {
1333|     const symbol = cluster.groups[0]!.symbol;
1334|     const union: AffectingDroppedRow[] = [];
1335|     const seen = new Set<string>();
1336|     const add = (entry: DroppedRow, certain: boolean) => {
1337|       const key = `${entry.file}\u0000${entry.row}`;
1338|       if (seen.has(key)) return;
1339|       seen.add(key);
1340|       union.push({ entry, certain });
1341|     };
1342|     for (const group of cluster.groups) {
1343|       for (const entry of droppedByKey.get(`${group.symbol}\u0000${group.exDate}`) ?? []) {
1344|         add(entry, true);
1345|       }
1346|     }
1347|     for (const entry of unattributable) {
1348|       if (droppedSymbolExcluded(entry, symbol)) continue;
1349|       if (entry.reliableDate && entry.exDate !== undefined
1350|         && !cashDateInInterval(cluster, entry.exDate)) continue;
1351|       add(entry, false);
1352|     }
1353|     return union;
1354|   };
1355|   // Fix-2 N-13: a dropped split record whose ex-date falls in
1356|   // (prevDate, exRowDate] leaves the interval's split factor unknown.
1357|   const clusterSplitDropped = (cluster: IntervalCluster, candidates: readonly DroppedRow[]): AffectingDroppedRow[] => {
1358|     const symbol = cluster.groups[0]!.symbol;
1359|     const affecting: AffectingDroppedRow[] = [];
1360|     for (const entry of candidates) {
1361|       if (droppedSymbolExcluded(entry, symbol)) continue;
1362|       const inScope = entry.reliableDate && entry.exDate !== undefined
1363|         ? cashDateInInterval(cluster, entry.exDate)
1364|         : undefined;
1365|       if (inScope === false) continue;
1366|       affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
1367|     }
1368|     return affecting;
1369|   };
1370|   // Fix-2 N-15: a dropped price row dated within [prevDate, exRowDate]
1371|   // could have been an interval endpoint (or displaced one), so the
1372|   // interval input is incomplete.
1373|   const clusterPriceDropped = (cluster: IntervalCluster): AffectingDroppedRow[] => {
1374|     const symbol = cluster.groups[0]!.symbol;
1375|     const affecting: AffectingDroppedRow[] = [];
1376|     for (const entry of droppedPrices) {
1377|       if (droppedSymbolExcluded(entry, symbol)) continue;
1378|       const inScope = entry.reliableDate && entry.date !== undefined
1379|         ? (cluster.prevRow === undefined || entry.date >= cluster.prevRow.date)
1380|           && (cluster.exRow === undefined || entry.date <= cluster.exRow.date)
1381|         : undefined;
1382|       if (inScope === false) continue;
1383|       affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
1384|     }
1385|     return affecting;
1386|   };
1387| 
1388|   // R-03: cluster ex-dates by observation interval (prevRow, exRow). The
1389|   // interval identity is the pair of price rows the ex-date maps to.
1390|   const clusters = new Map<string, IntervalCluster>();
1391|   const clusterOf = new Map<DistributionGroup, IntervalCluster>();
1392|   for (const group of groups) {
1393|     const rows = pricesBySymbol.get(group.symbol) ?? [];
1394|     const prevRow = [...rows].reverse().find((row) => row.date < group.exDate);
1395|     const exRow = rows.find((row) => row.date >= group.exDate);
1396|     const rowKey = (row: PriceRow | undefined) =>
1397|       row === undefined ? 'none' : `${row.sourceFile}\u0000${row.sourceRow}`;
1398|     const key = `${group.symbol}\u0000${rowKey(prevRow)}\u0000${rowKey(exRow)}`;
1399|     const cluster = clusters.get(key) ?? { groups: [], prevRow, exRow };
1400|     cluster.groups.push(group);
1401|     clusters.set(key, cluster);
1402|     clusterOf.set(group, cluster);
1403|   }
1404| 
1405|   const checks = groups.map((group) => {
1406|     const cluster = clusterOf.get(group)!;
1407|     return buildCheck(
1408|       group, cluster, actions,
1409|       clusterCashDropped(cluster), clusterSplitDropped(cluster, splitDropped),
1410|       clusterSplitDropped(cluster, possibleSplitsDropped), clusterPriceDropped(cluster),
1411|       config, unavailableFiles.prices,
1412|     );
1413|   });
1414| 
1415|   // Multi-interval accumulation per symbol, in ex-date order. Each
1416|   // observation interval multiplies the chain exactly once (R-03), and a
1417|   // broken chain stays broken: once a link is uncomputable the cumulative
1418|   // value remains undefined instead of restarting from 1 (R-16).
1419|   const checksByGroup = new Map<DistributionGroup, DistributionCheck>();
1420|   groups.forEach((group, index) => checksByGroup.set(group, checks[index]!));
1421|   const orderedClusters = [...clusters.values()].sort((a, b) =>
1422|     compareText(a.groups[0]!.symbol, b.groups[0]!.symbol)
1423|     || compareText(a.groups[0]!.exDate, b.groups[0]!.exDate));
1424|   const cumulativeBySymbol = new Map<string, {
1425|     started: boolean;
1426|     observed?: Decimal;
1427|     theoretical: Map<DistributionInterpretationKind, Decimal | undefined>;
1428|   }>();
1429|   for (const cluster of orderedClusters) {
1430|     const symbol = cluster.groups[0]!.symbol;
1431|     const state = cumulativeBySymbol.get(symbol) ?? {
1432|       started: false,
1433|       observed: undefined,
1434|       theoretical: new Map(),
1435|     };
1436|     const representative = checksByGroup.get(cluster.groups[0]!)!;
1437|     // Fix-3 M-09: an interval whose endpoints may have been displaced
1438|     // by dropped price rows breaks the cumulative chains (theoretical
1439|     // and observed), exactly like an uncomputable link (R-16): the
1440|     // interval's own multipliers still judge its conclusion (with the
1441|     // dropped-row downgrade), but no cumulative value may silently
1442|     // carry through contested endpoints.
1443|     const chainBroken = representative.droppedPriceRefs.length > 0;
1444|     const observedBase = state.started ? state.observed : new Decimal(1);
1445|     state.observed = !chainBroken && observedBase !== undefined && representative.mDistribution !== undefined
1446|       ? observedBase.mul(representative.mDistribution)
1447|       : undefined;
1448|     for (const interpretation of representative.interpretations) {
1449|       const previous = state.started ? state.theoretical.get(interpretation.kind) : new Decimal(1);
1450|       const cumulative = !chainBroken && previous !== undefined && interpretation.theoreticalMultiplier !== undefined
1451|         ? previous.mul(interpretation.theoreticalMultiplier)
1452|         : undefined;
1453|       state.theoretical.set(interpretation.kind, cumulative);
1454|     }
1455|     state.started = true;
1456|     cumulativeBySymbol.set(symbol, state);
1457|     for (const group of cluster.groups) {
1458|       const check = checksByGroup.get(group)!;
1459|       check.cumulativeObservedMultiplier = state.observed;
1460|       for (const interpretation of check.interpretations) {
1461|         interpretation.cumulativeTheoreticalMultiplier = state.theoretical.get(interpretation.kind);
1462|       }
1463|     }
1464|   }
1465|   return checks;
1466| }
````

## src/core/evidence.ts (part 1/2)
SHA-256: aac1a3f2a5f34289ae6fdbeb578e091f7462c52c6bb0b216d98a673bd1fa889c
Bytes: 25753
Lines: 595
Part: 1/2, lines 1-213

````text
0001| import { decimalToString } from './decimal';
0002| import { distributionCompletenessText, type DistributionCheck } from './distribution-audit';
0003| import type { SessionCheck } from './session-audit';
0004| import { droppedPriceGapText, splitWindowCompletenessText, type SplitEventCheck, type SplitHypothesis } from './split-audit';
0005| import type {
0006|   AuditFinding,
0007|   AuditInput,
0008|   AuditStatus,
0009|   EvidenceItem,
0010|   FindingCategory,
0011|   RowRef,
0012|   Severity,
0013|   ValidationIssue,
0014| } from './types';
0015| 
0016| // Book §5 FR-10 / §7.2: every finding states supporting evidence,
0017| // counter-evidence, alternative explanations, and missing evidence, each
0018| // evidence item anchored to real source rows. This module only converts the
0019| // frozen T005–T008 check results into findings; it never upgrades a status
0020| // (Book §6.5) and never invents a row reference or a hash. Finding ids are
0021| // assigned by audit.ts after the deterministic sort.
0022| 
0023| export type FindingDraft = Omit<AuditFinding, 'id'>;
0024| 
0025| /** Finding code for a split-like jump with no corporate action record. */
0026| export const SPLIT_LIKE_JUMP_NO_RECORD = 'SPLIT_LIKE_JUMP_NO_RECORD';
0027| /** Finding code for a recorded split whose observed factor contradicts the record. */
0028| export const SPLIT_FACTOR_MISMATCH = 'SPLIT_FACTOR_MISMATCH';
0029| 
0030| /**
0031|  * Severity follows the four-state conclusion (Book §6.5): a confirmed
0032|  * inconsistency is HIGH, a suspected anomaly MEDIUM, an indeterminate result
0033|  * LOW, and a consistent result INFO. Validation WARNINGs are the one
0034|  * exception: they stay LOW because a warning alone does not assert an
0035|  * anomaly in the audited values.
0036|  */
0037| export function severityForStatus(status: AuditStatus, category?: FindingCategory): Severity {
0038|   if (category === 'VALIDATION' && status === 'SUSPECTED_ANOMALY') return 'LOW';
0039|   switch (status) {
0040|     case 'CONFIRMED_INCONSISTENCY':
0041|       return 'HIGH';
0042|     case 'SUSPECTED_ANOMALY':
0043|       return 'MEDIUM';
0044|     case 'INDETERMINATE':
0045|       return 'LOW';
0046|     case 'CONSISTENT':
0047|       return 'INFO';
0048|   }
0049| }
0050| 
0051| function copyEvidence(items: readonly EvidenceItem[]): EvidenceItem[] {
0052|   return items.map((item) => ({ ...item, rowRefs: item.rowRefs.map((ref) => ({ ...ref })) }));
0053| }
0054| 
0055| /**
0056|  * Guarantees the frozen report shape without fabricating evidence: items
0057|  * missing row references inherit the finding's own anchor refs (taken from
0058|  * the underlying check), and an empty array gains an explicit scan entry.
0059|  */
0060| function ensureEvidence(
0061|   items: readonly EvidenceItem[],
0062|   fallbackRefs: readonly RowRef[],
0063|   scanFormulaId: string,
0064|   scanExplanation: string,
0065| ): EvidenceItem[] {
0066|   const copied = copyEvidence(items).map((item) =>
0067|     item.rowRefs.length > 0 ? item : { ...item, rowRefs: fallbackRefs.map((ref) => ({ ...ref })) },
0068|   );
0069|   if (copied.length === 0) {
0070|     copied.push({
0071|       formulaId: scanFormulaId,
0072|       observed: 'none',
0073|       rowRefs: fallbackRefs.map((ref) => ({ ...ref })),
0074|       explanation: scanExplanation,
0075|     });
0076|   }
0077|   return copied;
0078| }
0079| 
0080| function ensureStrings(items: readonly string[], fallback: string): string[] {
0081|   return items.length > 0 ? [...items] : [fallback];
0082| }
0083| 
0084| function refKey(ref: RowRef): string {
0085|   return `${ref.file}\u0000${ref.row}`;
0086| }
0087| 
0088| const UNPROVEN_SPLIT_CURRENCY_TEXT =
0089|   'the window price currency basis is unproven, so the window price ratios cannot be judged.';
0090| 
0091| function splitRecordHypothesisText(hypothesis: SplitHypothesis): string {
0092|   const { candidate, eventDate, firstObservedDate, gapDroppedPrices } = hypothesis;
0093|   const ratioLabel = hypothesis.measurementGapDroppedPrices?.length ? 'surviving-row ratio' : 'single-day ratio';
0094|   let observed = '';
0095|   if (firstObservedDate !== eventDate) {
0096|     observed = gapDroppedPrices?.length
0097|       ? `, first observed in the surviving price rows on trading day ${firstObservedDate}; `
0098|         + droppedPriceGapText(gapDroppedPrices)
0099|       : `, first observed on trading day ${firstObservedDate}`;
0100|   }
0101|   return (
0102|     `${hypothesis.symbol} declares a ${candidate.num}:${candidate.den} split ex-date `
0103|     + `${eventDate}${observed}; `
0104|     + (hypothesis.priceCurrencyBasisProven
0105|       ? `the window-median close ratio is ${decimalToString(hypothesis.priceRatio)} `
0106|         + `(${ratioLabel} ${decimalToString(hypothesis.singleDayRatio)})`
0107|         + ` (window ${hypothesis.windowStartDate} to ${hypothesis.windowEndDate})`
0108|         + (hypothesis.priceRatio.isZero()
0109|           ? ', but the pre-split median close is 0 and is not a usable price observation, '
0110|             + 'so the window-median ratio cannot be judged as a split factor.'
0111|           : '.')
0112|       : UNPROVEN_SPLIT_CURRENCY_TEXT)
0113|   );
0114| }
0115| 
0116| function splitCheckHypothesisText(check: SplitEventCheck): string {
0117|   const { factor } = check;
0118|   const declaration = `${check.symbol} declares a ${factor.num}:${factor.den} split ex-date ${check.exDate}; `;
0119|   if (!check.priceCurrencyBasisProven) return declaration + UNPROVEN_SPLIT_CURRENCY_TEXT;
0120| 
0121|   const observed = check.price.observedRatio !== undefined
0122|     ? decimalToString(check.price.observedRatio)
0123|     : 'unavailable';
0124|   const expected = check.preMedianClose?.isZero()
0125|     ? ', and no expected post-split median close can be judged because the pre-split median close is 0 and is not a usable price observation'
0126|     : check.expectedPostClose !== undefined
0127|       ? `, expected post-split median close ${decimalToString(check.expectedPostClose)}`
0128|       : '';
0129|   const window = check.windowStartDate !== undefined && check.windowEndDate !== undefined
0130|     ? ` (window ${check.windowStartDate} to ${check.windowEndDate})`
0131|     : '';
0132|   return declaration + `the window-median close ratio is ${observed}${expected}${window}.`;
0133| }
0134| 
0135| function splitNoRecordHypothesisText(hypothesis: SplitHypothesis): string {
0136|   const { candidate, eventDate, firstObservedDate, gapDroppedPrices, legs, priceRatio } = hypothesis;
0137|   const volume = hypothesis.volumeRatio !== undefined
0138|     ? `, window-median volume ratio ${decimalToString(hypothesis.volumeRatio)}`
0139|     : '';
0140|   // Fix-4 K-02 record-existence tiers (fix-5 L-05 adds
0141|   // 'not-provided'): the absent tier and the off-date-only
0142|   // unknown variant both rule out an event-date split record.
0143|   const recordNote = hypothesis.recordExistence === 'dropped'
0144|     ? 'with a split action record that was provided but dropped before the audit and cannot be used.'
0145|     : hypothesis.recordExistence === 'unknown'
0146|       ? hypothesis.unknownOffDateOnly
0147|         ? 'with no split action record for the event date. The dropped rows with unresolved symbol attribution '
0148|           + `are reliably dated ${hypothesis.offDateUnknownDates?.join(', ')}. `
0149|           + 'Whether they belong to this symbol cannot be determined.'
0150|         : 'with no usable split action record; whether one exists cannot be determined '
0151|           + '(dropped rows with unknown attribution may include one).'
0152|       : hypothesis.recordExistence === 'not-provided'
0153|         ? 'with no usable split action record; no actions file was provided, so whether '
0154|           + 'one exists cannot be determined.'
0155|         : hypothesis.actionsUnavailableCode !== undefined
0156|           ? `with no usable split action record (the actions file is unavailable: ${hypothesis.actionsUnavailableCode}).`
0157|           : 'with no split action record.';
0158|   // Fix-9 F-01: when a certain price row dropped inside the anchor
0159|   // gap dates the event earlier than the first surviving post-jump
0160|   // row, say so; the move is first observed on firstObservedDate.
0161|   let observedNote = '';
0162|   if (firstObservedDate !== eventDate) {
0163|     observedNote = ` The move is first observed on trading day ${firstObservedDate}; `
0164|       + 'the audit dropped price data dated in between, '
0165|       + 'so the first day of the move cannot be proven.';
0166|   } else if (gapDroppedPrices?.length) {
0167|     const gapText = droppedPriceGapText(
0168|       gapDroppedPrices, `between the previous surviving row and ${eventDate}`,
0169|     );
0170|     observedNote = ` ${gapText.charAt(0).toUpperCase()}${gapText.slice(1)}, so the first day of the move cannot be proven.`;
0171|   }
0172|   if (!hypothesis.priceCurrencyBasisProven) {
0173|     return `For ${hypothesis.symbol} on ${hypothesis.eventDate}, the close ratio across the window cannot be judged `
0174|       + `as split-like because the price currency basis is unproven. The event is reported ${recordNote}${observedNote}`;
0175|   }
0176|   let move: string;
0177|   if (legs.length === 1) {
0178|     const leg = legs[0]!;
0179|     const description = leg.splitLike ? 'split-like ratio' : 'close ratio';
0180|     move = `by a ${description} of ${decimalToString(leg.ratio)} on ${leg.date}, `
0181|       + `a window-median ratio of ${decimalToString(priceRatio)}`;
0182|   } else {
0183|     const legMoves = legs.map(({ date, ratio, splitLike }, index) => {
0184|       const description = splitLike ? 'split-like ratio' : 'close ratio';
0185|       const further = index === 0 ? '' : 'further ';
0186|       return `by a ${further}${description} of ${decimalToString(ratio)} on ${date}`;
0187|     });
0188|     const separator = legMoves.length === 2 ? ' and ' : ', and ';
0189|     move = legMoves.slice(0, -1).join(', ') + separator + legMoves[legMoves.length - 1]
0190|       + `, a combined window ratio of ${decimalToString(priceRatio)}`;
0191|   }
0192|   return `${hypothesis.symbol} close moved ${move} `
0193|     + `(window ${hypothesis.windowStartDate} to ${hypothesis.windowEndDate}; `
0194|     + `candidate ${candidate.num}:${candidate.den}${volume}) `
0195|     + recordNote + observedNote;
0196| }
0197| 
0198| function splitCode(status: AuditStatus): string | undefined {
0199|   return status === 'CONFIRMED_INCONSISTENCY' ? SPLIT_FACTOR_MISMATCH : undefined;
0200| }
0201| 
0202| /**
0203|  * Assembles SPLIT findings with the coordinator's deduplication rule:
0204|  * a hypothesis anchored on an action record carries that record's T005
0205|  * conclusion (the matching event check is not repeated), event checks with
0206|  * no anchoring hypothesis stand alone, and record-less hypotheses are
0207|  * capped by their T006 conclusion.
0208|  */
0209| export function splitFindingDrafts(
0210|   hypotheses: readonly SplitHypothesis[],
0211|   checks: readonly SplitEventCheck[],
0212| ): FindingDraft[] {
0213|   const drafts: FindingDraft[] = [];
````

