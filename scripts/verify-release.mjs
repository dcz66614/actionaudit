import assert from 'node:assert/strict';
import {
  RELEASE, SOURCE, ZIP, MANIFEST, FILE_LIST, GIT_METADATA, REVIEW, REVIEW_INDEX, NOTES, LICENSE_DOC,
  TEST_EVIDENCE, CORE_FILES, TASKS, TASK_INDEX_SOURCE, SCREENSHOTS, PACK_LIMIT,
  binaryNote, buildZip, checkSpecs, comparePaths, dependencyNotices, describeFile, evidenceCopies,
  fileList, isPack, isReviewOutput, linePrefix, manifest, packPath, readEntries, readOptional,
  reviewIndexHeader, reviewIndexRow, sha256, taskRecords,
} from './release-lib.mjs';

let failures = 0;
function check(name, verify) {
  try {
    const detail = verify();
    console.log(`PASS ${name}${detail ? ` — ${detail}` : ''}`);
  } catch (error) {
    failures++;
    console.log(`FAIL ${name} — ${error.message}`);
  }
}

let entries;
let secondEntries;
let rebuilt;
let secondZip;
function entry(path) {
  assert(entries?.has(path), `Missing release entry: ${path}`);
  return entries.get(path);
}
const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
const asText = (path) => utf8.decode(entry(path));

function verifyReview() {
  const paths = [...entries.keys()].filter((path) => !isReviewOutput(path)).sort(comparePaths);
  const packs = [...entries.keys()].filter(isPack);
  assert(packs.length > 0, 'Review packs are missing');
  let index = reviewIndexHeader;
  let nextFile = 0;
  const reviewed = new Map();

  // Use numeric order, including when there are more than 99 packs.
  for (let number = 1; number <= packs.length; number++) {
    const pack = packPath(number);
    assert(entry(pack).length <= PACK_LIMIT, `Review pack exceeds ${PACK_LIMIT} bytes: ${pack}`);
    const lines = asText(pack).split('\n');
    assert.equal(lines.pop(), '', `Pack must end with a newline: ${pack}`);
    let nextLine = 0;
    let sections = 0;
    while (nextLine < lines.length) {
      const path = paths[nextFile];
      assert(path, `Unexpected extra review section in ${pack}`);
      if (!reviewed.has(path)) reviewed.set(path, { info: describeFile(entry(path)), parts: [] });
      const { info, parts } = reviewed.get(path);
      const consume = (expected) => assert.equal(lines[nextLine++], expected, `Invalid section for ${path} in ${pack}`);
      const title = `## ${path}`;
      let part = 1;
      let total = 1;
      if (lines[nextLine] !== title) {
        const suffix = lines[nextLine].startsWith(title) && /^ \(part ([1-9]\d*)\/([1-9]\d*)\)$/.exec(lines[nextLine].slice(title.length));
        assert(suffix, `Invalid section header for ${path} in ${pack}`);
        part = Number(suffix[1]);
        total = Number(suffix[2]);
        assert(info.lines && Number.isSafeInteger(total) && total >= 2 && part <= total,
          `Invalid part number or total for ${path} in ${pack}`);
      }
      consume(total === 1 ? title : `${title} (part ${part}/${total})`);
      consume(`SHA-256: ${info.hash}`);
      consume(`Bytes: ${info.bytes}`);
      let start = 1;
      let end = info.lines?.length;
      let segmentLine;
      const content = [];
      if (info.lines) {
        consume(`Lines: ${info.lines.length}`);
        if (total > 1) {
          const range = /^Part: ([1-9]\d*)\/([1-9]\d*), (?:lines|line ([1-9]\d*) segments) ([1-9]\d*)-([1-9]\d*)$/
            .exec(lines[nextLine]);
          assert(range, `Invalid part range for ${path} in ${pack}`);
          assert(Number(range[1]) === part && Number(range[2]) === total, `Part range header differs for ${path} in ${pack}`);
          segmentLine = range[3] === undefined ? undefined : Number(range[3]);
          start = Number(range[4]);
          end = Number(range[5]);
          const limit = segmentLine === undefined ? info.lines.length : info.lines[segmentLine - 1]?.length ?? 0;
          assert(start <= end && end <= limit, `Out-of-bounds part range for ${path} in ${pack}`);
          nextLine++;
        }
        consume('');
        consume('````text');
        for (let position = start; position <= end; position++) {
          const source = lines[nextLine++];
          const line = segmentLine ?? position;
          const prefix = linePrefix(line - 1, segmentLine !== undefined && position > 1);
          assert(source?.startsWith(prefix), `Invalid line ${line} for ${path} in ${pack}`);
          const text = source.slice(prefix.length);
          assert(segmentLine === undefined || text.length, `Empty segment ${position} for ${path} in ${pack}`);
          content.push(text);
        }
        consume('````');
        if (part === total && !info.endsInNewline) consume('EOF-NO-NEWLINE');
      } else {
        consume(binaryNote);
      }
      consume('');
      parts.push({ part, total, number, start, end, segmentLine, content });
      if (part === total) nextFile++;
      sections++;
    }
    assert(sections > 0, `Empty review pack: ${pack}`);
  }

  assert.equal(nextFile, paths.length, `Missing review section for ${paths[nextFile]}`);
  for (const [path, { info, parts }] of reviewed) {
    const sourceLines = [];
    let segments = [];
    for (const [i, section] of parts.entries()) {
      assert(section.part === i + 1 && section.total === parts.length, `Incomplete or inconsistent parts for ${path}`);
      assert.equal(section.number, parts[0].number + i, `Parts are out of order or span nonconsecutive packs for ${path}`);
      if (!info.lines) continue;
      const nextSourceLine = sourceLines.length + 1;
      if (section.segmentLine === undefined) {
        assert.equal(section.start, nextSourceLine, `Part line ranges are not contiguous for ${path}`);
        for (const line of section.content) sourceLines.push(line);
      } else {
        assert.equal(section.segmentLine, nextSourceLine, `Segmented line is out of order for ${path}`);
        assert.equal(section.start, segments.length + 1, `Part segment ranges are not contiguous for ${path}`);
        for (const segment of section.content) segments.push(segment);
        if (parts[i + 1]?.segmentLine !== section.segmentLine) {
          assert(segments.length >= 2, `Expected multiple segments for line ${nextSourceLine} of ${path}`);
          sourceLines.push(segments.join(''));
          segments = [];
        }
      }
    }
    if (info.lines) {
      assert.equal(sourceLines.length, info.lines.length, `Part line ranges do not cover ${path}`);
      const reconstructed = sourceLines.join('\n') + (info.endsInNewline ? '\n' : '');
      assert.equal(sha256(reconstructed), info.hash, `Reconstructed bytes differ for ${path}`);
    }
    index += reviewIndexRow(path, info, parts.map(({ number }) => packPath(number)));
  }
  assert.equal(asText(REVIEW_INDEX), index, 'REVIEW_INDEX.md differs from the reviewed entries');
  for (const path of CORE_FILES) assert(reviewed.has(path), `Missing core review file: ${path}`);
  return `${nextFile} entries in ${packs.length} packs`;
}

check('two in-memory source ZIP rebuilds are byte-identical', () => {
  entries = readEntries();
  secondEntries = readEntries();
  rebuilt = buildZip(entries);
  secondZip = buildZip(secondEntries);
  assert(rebuilt.equals(secondZip), 'Rebuilt ZIP bytes differ');
  return sha256(rebuilt);
});

check('source-release.zip matches the rebuild', () => {
  assert(rebuilt && secondZip, 'ZIP rebuild did not complete');
  const archive = readOptional(ZIP);
  assert(rebuilt.equals(archive ?? secondZip), 'Source ZIP bytes differ');
  return archive ? '' : 'clean copy, compared in-memory ZIPs';
});

check('MANIFEST.sha256 matches every ZIP entry exactly', () => {
  assert(entries && secondEntries, 'Entry lists are unavailable');
  const stored = readOptional(MANIFEST);
  assert(Buffer.from(manifest(entries)).equals(stored ?? Buffer.from(manifest(secondEntries))), 'Manifest differs from rebuilt entries');
  return stored ? `${entries.size} entries` : `clean copy, compared ${entries.size} in-memory manifest entries`;
});

check('SOURCE_FILE_LIST.txt matches the ZIP entry list', () => {
  assert(entry(FILE_LIST).equals(Buffer.from(fileList(entries.keys()))), 'Source file list differs');
});
check('review index, packs, reconstructed bytes, and core files', verifyReview);
check('frozen Markdown SHA-256 and DOCX signatures', () => {
  checkSpecs((name) => entry(`${RELEASE}/01_specification/${name}`));
});
check('complete lockfile license tables and MIT runtime dependencies', () => {
  const expected = Buffer.from(dependencyNotices());
  for (const path of ['THIRD_PARTY_NOTICES.md', LICENSE_DOC]) {
    assert(entry(path).equals(expected), `Stale or altered license document: ${path}`);
  }
});

check('Plan §9 repository files, README sections, and required screenshots', () => {
  assert.match(asText('LICENSE'), /MIT License/);
  const readme = asText('README.md');
  for (const pattern of [
    /^## .*run/im, /npm ci/, /^## .*four.state/im, /\bCONSISTENT\b/, /\bSUSPECTED_ANOMALY\b/,
    /\bCONFIRMED_INCONSISTENCY\b/, /\bINDETERMINATE\b/, /^## .*privacy.*offline/im,
  ]) {
    assert.match(readme, pattern);
  }
  for (const name of SCREENSHOTS) assert(entry(`evidence/screenshots/${name}`).length > 0);
  assert.equal(JSON.parse(asText('package.json')).scripts['verify:release'], 'node scripts/verify-release.mjs');
});

check('Plan §9 release directories and files, task records, and evidence copies', () => {
  for (const path of [
    `${TEST_EVIDENCE}/privacy/README.md`, `${REVIEW}/REVIEW_REPORT.md`, `${NOTES}/release-notes.md`,
    `${NOTES}/release-verification.md`, `${RELEASE}/07_references/REFERENCES.md`,
  ]) {
    assert(entry(path).length > 0, `Empty release document: ${path}`);
  }
  assert.match(asText(GIT_METADATA), /^Source commit: [a-f0-9]{40,64} .+\nBranch: .+\n.+FREEZE\.md outside the source ZIP\.\n$/);
  assert(FILE_LIST.startsWith(`${SOURCE}/`) && entry(FILE_LIST).length > 0);
  const index = entry(TASK_INDEX_SOURCE);
  assert(entry(`${TASKS}/TASK_INDEX.md`).equals(index), 'Task index copy differs');
  for (const [path, record] of taskRecords(asText(TASK_INDEX_SOURCE))) {
    assert(entry(path).equals(Buffer.from(record)), `Task record differs from index: ${path}`);
  }
  for (const [source, target] of [
    ...evidenceCopies(),
    ['05_code_review/REVIEW_REPORT_R14.md', `${REVIEW}/REVIEW_REPORT_R14.md`],
  ]) {
    assert(entry(target).equals(entry(source)), `Evidence copy differs from ${source}: ${target}`);
  }
});

check('ZIP excludes dependencies, build output, and handoff paths', () => {
  assert(entries, 'Entry list is unavailable');
  for (const path of entries.keys()) assert(!/^(node_modules|dist|handoff)\//.test(path), `Excluded entry: ${path}`);
});

console.log(failures ? `verify:release FAILED (${failures} check(s))` : 'verify:release OK (all checks passed)');
process.exitCode = failures ? 1 : 0;
