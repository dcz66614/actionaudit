import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateRawSync } from 'node:zlib';

export const ROOT = fileURLToPath(new URL('../', import.meta.url));
export const RELEASE = 'release/P048-actionaudit';
export const SOURCE = `${RELEASE}/03_source`;
export const REVIEW = `${RELEASE}/05_code_review`;
export const NOTES = `${RELEASE}/06_release`;
export const ZIP = `${SOURCE}/source-release.zip`;
export const MANIFEST = `${SOURCE}/MANIFEST.sha256`;
export const FILE_LIST = `${SOURCE}/SOURCE_FILE_LIST.txt`;
export const GIT_METADATA = `${SOURCE}/GIT_METADATA.txt`;
export const REVIEW_INDEX = `${REVIEW}/REVIEW_INDEX.md`;
export const LICENSE_DOC = `${NOTES}/dependency-licenses.md`;
export const PACK_LIMIT = 120_000;
export const SPEC_HASHES = {
  'PROJECT_BOOK.md': 'ad95b0eca9d397f796a3364738970be3f8a38bd5a1e483b557ed21a14c575dc6',
  'IMPLEMENTATION_PLAN.md': '4bb5365282c3e955edd949ec85d09d23f41bccd6bd7ac219559da151df3c17b1',
};
export const SPEC_FILES = Object.keys(SPEC_HASHES).flatMap((name) => [name, name.replace(/\.md$/, '.docx')]);
export const CORE_FILES = [
  'src/core/split-audit.ts', 'src/core/distribution-audit.ts', 'src/core/session-audit.ts',
  'src/core/evidence.ts', 'src/core/validate.ts', 'src/worker/protocol.ts', 'src/io/export.ts', 'vite.config.ts',
];

const excludedRoots = new Set(['.git', 'node_modules', 'dist', 'test-results', 'playwright-report', 'handoff', 'push-extract']);
const excludedPaths = new Set([
  ZIP, MANIFEST, `${NOTES}/FREEZE.md`, `${RELEASE}/R1_BRIEF.md`, 'evidence/release/clean-copy',
]);
export const comparePaths = (a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b));
export const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
export const read = (path) => readFileSync(join(ROOT, path));
export const packPath = (number) => `${REVIEW}/REVIEW_PACK_${String(number).padStart(2, '0')}.md`;
export const isPack = (path) => path.startsWith(`${REVIEW}/`) && /^REVIEW_PACK_[^/]*\.md$/.test(path.slice(REVIEW.length + 1));
export const isReviewOutput = (path) => path === REVIEW_INDEX || isPack(path);

export function walk(dir = '', skip = () => false) {
  const files = [];
  for (const item of readdirSync(join(ROOT, dir), { withFileTypes: true, encoding: 'buffer' })) {
    const name = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(item.name);
    const path = dir ? `${dir}/${name}` : name;
    if (skip(path, dir, item)) continue;
    assert(!/[\r\n\\]/.test(name), `Path cannot be represented portably in release lists: ${path}`);
    if (item.isDirectory()) files.push(...walk(path, skip));
    else {
      assert(item.isFile(), `Expected a regular file: ${path}`);
      files.push(path);
    }
  }
  return files.sort(comparePaths);
}

export function releasePaths() {
  return walk('', (path, dir, item) => excludedPaths.has(path) ||
    (!dir && (excludedRoots.has(path) || (!item.isDirectory() && path.endsWith('.log')))));
}

export const readEntries = () => new Map(releasePaths().map((path) => [path, read(path)]));
export const fileList = (paths) => [...paths].sort(comparePaths).map((path) => `${path}\n`).join('');
export const manifest = (entries) => [...entries.keys()].sort(comparePaths)
  .map((path) => `${sha256(entries.get(path))}  ${path}\n`).join('');

export function readOptional(path) {
  const stat = lstatSync(join(ROOT, path), { throwIfNoEntry: false });
  if (stat === undefined) return undefined;
  assert(stat.isFile(), `Expected a regular file: ${path}`);
  return read(path);
}

const crc32Table = Array.from({ length: 256 }, (_, byte) => {
  let crc = byte;
  for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  return crc;
});

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = (crc >>> 8) ^ crc32Table[(crc ^ byte) & 0xff];
  return (crc ^ 0xffffffff) >>> 0;
}

export function buildZip(entries) {
  assert(entries.size < 0xffff, 'ZIP64 entry counts are unsupported');
  const local = [];
  const central = [];
  let offset = 0;
  let centralSize = 0;
  for (const path of [...entries.keys()].sort(comparePaths)) {
    const name = Buffer.from(path);
    const bytes = entries.get(path);
    const compressed = deflateRawSync(bytes, { level: 9 });
    assert(name.length <= 0xffff, `ZIP path is too long: ${path}`);
    assert(Math.max(bytes.length, compressed.length) < 0xffffffff, `ZIP64 entry is unsupported: ${path}`);

    const header = Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50, 0);
    header.writeUInt16LE(20, 4); // Version needed for deflate.
    header.writeUInt16LE(0x0800, 6); // UTF-8 paths.
    header.writeUInt16LE(8, 8); // Deflate.
    header.writeUInt16LE(0x21, 12); // DOS date 1980-01-01. Time is zero.
    header.writeUInt32LE(crc32(bytes), 14);
    header.writeUInt32LE(compressed.length, 18);
    header.writeUInt32LE(bytes.length, 22);
    header.writeUInt16LE(name.length, 26);
    local.push(header, name, compressed);

    const record = Buffer.alloc(46);
    record.writeUInt32LE(0x02014b50, 0);
    record.writeUInt16LE(0x0314, 4); // Unix host, ZIP version 2.0.
    header.copy(record, 6, 4, 30);
    record.writeUInt32LE(0o100644 * 0x10000, 38);
    record.writeUInt32LE(offset, 42);
    central.push(record, name);

    offset += header.length + name.length + compressed.length;
    centralSize += record.length + name.length;
    assert(offset + centralSize < 0xffffffff, 'ZIP64 archive sizes are unsupported');
  }

  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.size, 8);
  end.writeUInt16LE(entries.size, 10);
  end.writeUInt32LE(centralSize, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...local, ...central, end]);
}

const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
export function describeFile(bytes) {
  const hash = sha256(bytes);
  if (bytes.includes(0)) return { hash, bytes: bytes.length };
  let text;
  try {
    text = utf8.decode(bytes);
  } catch (error) {
    if (error.code !== 'ERR_ENCODING_INVALID_ENCODED_DATA') throw error;
    return { hash, bytes: bytes.length };
  }
  const endsInNewline = text.endsWith('\n');
  const lines = text ? text.split('\n') : [];
  if (endsInNewline) lines.pop();
  return { hash, bytes: bytes.length, lines, endsInNewline };
}

export const binaryNote = 'Binary file: original bytes are in source-release.zip at this path; SHA-256 above is the hash reference.';
export const linePrefix = (index, continuation = false) => `${String(index + 1).padStart(4, '0')}${continuation ? '+' : ''}| `;
export const reviewIndexHeader = '# Code review index\n\n| Path | Lines | Bytes | SHA-256 | Pack |\n| --- | ---: | ---: | --- | --- |\n';
export function reviewIndexRow(path, info, packs) {
  return `| ${path.replaceAll('|', '\\|')} | ${info.lines?.length ?? '—'} | ${info.bytes} | ${info.hash} | ${packs.map((pack) => basename(pack)).join(', ')} |\n`;
}

function reviewFrame(path, info, part, range, last = true) {
  const title = part ? `${path} (part ${part})` : path;
  const partLine = part ? `Part: ${part}, ${range}\n` : '';
  const eof = last && !info.endsInNewline ? 'EOF-NO-NEWLINE\n' : '';
  const fence = '````';
  return {
    head: `## ${title}\nSHA-256: ${info.hash}\nBytes: ${info.bytes}\nLines: ${info.lines.length}\n${partLine}\n${fence}text\n`,
    tail: `${fence}\n${eof}\n`,
  };
}

function splitLine(line, byteLimit) {
  const segments = [];
  let start = 0;
  let end = 0;
  let chars = 0;
  let bytes = 0;
  assert(byteLimit >= 4, 'Review segment has no room for a UTF-8 character');
  for (const char of line) {
    const charBytes = Buffer.byteLength(char);
    if (chars === 60_000 || bytes + charBytes > byteLimit) {
      segments.push(line.slice(start, end));
      start = end;
      chars = 0;
      bytes = 0;
    }
    end += char.length;
    chars++;
    bytes += charBytes;
  }
  segments.push(line.slice(start));
  return segments;
}

function reviewLines(path, info, content, wholeSize) {
  // The source byte count plus its line count bounds the number of parts.
  const widest = info.bytes + info.lines.length;
  const part = `${widest}/${widest}`;
  return content.flatMap((text, line) => {
    const entry = { line, text, bytes: Buffer.byteLength(text) };
    if (wholeSize <= PACK_LIMIT) return [entry];
    const last = line === content.length - 1;
    const frame = reviewFrame(path, info, part, `lines ${line + 1}-${line + 1}`, last);
    if (entry.bytes + Buffer.byteLength(frame.head + frame.tail) <= PACK_LIMIT) return [entry];

    const segmentFrame = reviewFrame(path, info, part, `line ${line + 1} segments ${widest}-${widest}`, last);
    const overhead = Buffer.byteLength(segmentFrame.head + segmentFrame.tail + linePrefix(line, true) + '\n');
    return splitLine(info.lines[line], PACK_LIMIT - overhead).map((value, i) => {
      const text = `${linePrefix(line, i > 0)}${value}\n`;
      return { line, segment: i + 1, text, bytes: Buffer.byteLength(text) };
    });
  });
}

function partFrame(path, info, content, start, end, part) {
  const first = content[start];
  const last = content[end - 1];
  const range = first.segment
    ? `line ${first.line + 1} segments ${first.segment}-${last.segment}`
    : `lines ${first.line + 1}-${last.line + 1}`;
  return reviewFrame(path, info, part, range, end === content.length);
}

function splitReview(path, info, content, remaining, wholeSize) {
  let total = 2;
  for (;;) {
    const ranges = [];
    let budget = remaining;
    let start = 0;
    while (start < content.length) {
      const part = `${ranges.length + 1}/${total}`;
      let end = start;
      let bytes = 0;
      const first = content[start];
      while (end < content.length) {
        const next = content[end];
        // A segment range describes just one original line.
        if (first.segment ? next.line !== first.line : next.segment) break;
        const { head, tail } = partFrame(path, info, content, start, end + 1, part);
        const nextBytes = bytes + next.bytes;
        if (nextBytes + Buffer.byteLength(head) + Buffer.byteLength(tail) > budget) break;
        bytes = nextBytes;
        end++;
      }
      if (end === start) {
        if (wholeSize <= PACK_LIMIT) return [];
        assert(budget < PACK_LIMIT, `Review line ${first.line + 1} cannot fit in a pack: ${path}`);
        budget = PACK_LIMIT;
        continue;
      }
      ranges.push({ start, end });
      start = end;
      budget = PACK_LIMIT;
    }

    // A wider total in the headers can change the split points.
    if (String(ranges.length).length === String(total).length) return ranges;
    total = ranges.length;
  }
}

export function buildReview(entries) {
  const packs = new Map();
  let index = reviewIndexHeader;
  let sections = [];
  let size = 0;
  function flush() {
    if (!sections.length) return;
    packs.set(packPath(packs.size + 1), sections.join(''));
    sections = [];
    size = 0;
  }

  function append(section) {
    const bytes = Buffer.byteLength(section);
    if (size + bytes > PACK_LIMIT) flush();
    const pack = packPath(packs.size + 1);
    assert(bytes <= PACK_LIMIT, `Review section exceeds byte limit in ${pack}`);
    sections.push(section);
    size += bytes;
    return pack;
  }

  for (const path of [...entries.keys()].sort(comparePaths)) {
    if (isReviewOutput(path)) continue;
    const info = describeFile(entries.get(path));
    if (!info.lines) {
      const pack = append(`## ${path}\nSHA-256: ${info.hash}\nBytes: ${info.bytes}\n${binaryNote}\n\n`);
      index += reviewIndexRow(path, info, [pack]);
      continue;
    }

    const lines = info.lines.map((line, index) => `${linePrefix(index)}${line}\n`);
    const { head, tail } = reviewFrame(path, info);
    const whole = head + lines.join('') + tail;
    const wholeSize = Buffer.byteLength(whole);
    const content = wholeSize > PACK_LIMIT - size ? reviewLines(path, info, lines, wholeSize) : [];
    const ranges = content.length > 1
      ? splitReview(path, info, content, PACK_LIMIT - size, wholeSize)
      : [];
    assert(ranges.length || wholeSize <= PACK_LIMIT, `Review section cannot fit on line boundaries: ${path}`);
    const filePacks = [];
    if (ranges.length) {
      for (const [i, { start, end }] of ranges.entries()) {
        if (i > 0) flush();
        const { head, tail } = partFrame(path, info, content, start, end, `${i + 1}/${ranges.length}`);
        filePacks.push(append(head + content.slice(start, end).map(({ text }) => text).join('') + tail));
      }
    } else {
      filePacks.push(append(whole));
    }
    index += reviewIndexRow(path, info, filePacks);
  }
  flush();
  return { index, packs };
}

export function dependencyNotices() {
  const { dependencies } = JSON.parse(read('package.json'));
  const { packages } = JSON.parse(read('package-lock.json'));
  const runtime = new Set();

  function visit(name, from = '') {
    let parent = from;
    let path = `${parent ? parent + '/' : ''}node_modules/${name}`;
    while (!Object.hasOwn(packages, path) && parent) {
      parent = parent.slice(0, Math.max(0, parent.lastIndexOf('/node_modules/')));
      path = `${parent ? parent + '/' : ''}node_modules/${name}`;
    }
    assert(Object.hasOwn(packages, path), `Runtime dependency missing from lock: ${name} from ${from || 'root'}`);
    if (runtime.has(path)) return;
    runtime.add(path);
    for (const child of Object.keys(packages[path].dependencies ?? {})) visit(child, path);
  }
  for (const name of Object.keys(dependencies)) visit(name);

  const licenses = new Set(['MIT', 'Apache-2.0', 'BSD-3-Clause', 'ISC', 'CC-BY-4.0']);
  const rows = Object.entries(packages).filter(([path]) => path !== '').map(([path, pkg]) => {
    const name = pkg.name ?? path.split('node_modules/').at(-1);
    assert(name && typeof pkg.version === 'string' && pkg.version.length > 0, `Missing dependency identity: ${path}`);
    assert(!/papaparse/i.test(path) && !/papaparse/i.test(name), `Removed dependency is still locked: ${path}`);
    assert(licenses.has(pkg.license), `Unapproved or missing license for ${path}: ${pkg.license}`);
    const dev = pkg.dev === true;
    assert.equal(dev, !runtime.has(path), `Lock dev flag disagrees with runtime reachability: ${path}`);
    if (!dev) assert.equal(pkg.license, 'MIT', `Runtime dependency must be MIT: ${path}`);
    if (pkg.license === 'CC-BY-4.0' || name === 'caniuse-lite') {
      assert(name === 'caniuse-lite' && dev && pkg.license === 'CC-BY-4.0', 'CC-BY-4.0 applies only to development caniuse-lite data');
    }
    return { name, path, version: pkg.version, license: pkg.license, dev };
  }).sort((a, b) => comparePaths(a.name, b.name) || comparePaths(a.path, b.path));
  const names = rows.filter(({ dev }) => !dev).map(({ name }) => name);
  assert.deepEqual(names, ['decimal.js', 'react', 'react-dom', 'scheduler']);
  assert.deepEqual(new Set(rows.map(({ license }) => license)), licenses);

  return '# Third-party dependency licenses\n\n' +
    'All runtime dependencies are MIT-licensed. The full lock contains only MIT, Apache-2.0, BSD-3-Clause, ISC, and CC-BY-4.0. CC-BY-4.0 applies to development-only caniuse-lite data. The lock contains no GNU General Public License family licenses, including the Affero and Lesser variants.\n\n' +
    'The table includes one row for every non-root package entry in the lockfile. Full license texts are available with installed packages in `node_modules`.\n\n' +
    '| Package | Version | License | Scope |\n| --- | --- | --- | --- |\n' +
    rows.map(({ name, version, license, dev }) => `| ${name} | ${version} | ${license} | ${dev ? 'dev' : 'runtime'} |\n`).join('');
}

export const TEST_EVIDENCE = `${RELEASE}/04_tests_and_evidence`;
export const TASKS = `${RELEASE}/02_tasks_and_handoffs`;
export const SCREENSHOTS = [
  'T010-01-import.png', 'T010-02-profile.png', 'T011-03-timeline.png',
  'T011-01-inspector.png', 'T012-06-exports.png',
];
export const TASK_INDEX_SOURCE = '00_control/TASK_INDEX.md';
export const T014_EVIDENCE = 'freeze release/P048-actionaudit (source-release.zip + MANIFEST + REVIEW_PACKs + verify:release); see BUILD_LOG T014 section';

export function taskRecords(index) {
  const rows = index.split(/\r?\n/).filter((line) => /^\|\s*T\d{3}\s*\|/.test(line));
  assert.equal(rows.length, 14, 'Expected 14 task rows in TASK_INDEX.md');
  return new Map(rows.map((row, i) => {
    assert(row.startsWith('|') && row.endsWith('|'), `Malformed task row: ${row}`);
    const cells = row.slice(1, -1).split(/(?<!\\)\|/).map((cell) => cell.trim());
    const [id, title, status, evidence] = cells;
    assert.equal(cells.length, 4, `Expected four task columns: ${row}`);
    assert.equal(id, `T${String(i + 1).padStart(3, '0')}`);
    assert(title && status && evidence, `Incomplete task row: ${row}`);
    if (id === 'T014') {
      assert.equal(status, 'DONE');
      assert.equal(evidence, T014_EVIDENCE);
    }
    const freeze = id === 'T014' ? ' (freeze)' : '';
    return [`${TASKS}/${id}.md`, `# ${id} — ${title}\n\nStatus: ${status}${freeze}\n\nEvidence: ${evidence}\n\n` +
      '| 任务 | 内容 | 状态 | 证据 |\n| --- | --- | --- | --- |\n' + row + '\n'];
  }));
}

export function evidenceCopies() {
  const select = (dir, target, filter = () => true) => {
    const paths = walk(dir).filter((path) => filter(path.slice(dir.length + 1)));
    assert(paths.length > 0, `No evidence matched in ${dir}`);
    return paths.map((path) => [path, `${TEST_EVIDENCE}/${target}/${path.slice(dir.length + 1)}`]);
  };
  return [
    ['evidence/environment/T001.md', `${TEST_EVIDENCE}/environment/T001.md`],
    ...select('evidence/test_logs', 'test_logs'),
    ...select('evidence/screenshots', 'screenshots', (path) => /^[^/]+\.png$/.test(path)),
    ...select('tests/fixtures', 'fixtures', (path) => /^AA-[^/]+\//.test(path)),
    ['evidence/test_logs/T012-network.txt', `${TEST_EVIDENCE}/privacy/T012-network.txt`],
    ...select('tests/privacy', 'privacy', (path) => /^[^/]+\.spec\.ts$/.test(path)),
  ];
}

export function checkSpecs(readSpec) {
  for (const [name, hash] of Object.entries(SPEC_HASHES)) {
    assert.equal(sha256(readSpec(name)), hash, `Frozen specification hash mismatch: ${name}`);
    const docx = readSpec(name.replace(/\.md$/, '.docx'));
    assert(docx.length > 2 && docx.subarray(0, 2).equals(Buffer.from('PK')), `Invalid DOCX signature: ${name}`);
  }
}
