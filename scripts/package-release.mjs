import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import {
  ROOT, RELEASE, ZIP, MANIFEST, FILE_LIST, GIT_METADATA, REVIEW, REVIEW_INDEX, LICENSE_DOC, TASKS,
  TASK_INDEX_SOURCE, SPEC_FILES, PACK_LIMIT, buildReview, buildZip, checkSpecs, dependencyNotices, evidenceCopies,
  fileList, isPack, isReviewOutput, manifest, packPath, read, readEntries, readOptional, releasePaths, sha256, taskRecords,
} from './release-lib.mjs';

const specRoot = '/home/hatch/workspace/verify/p048';

function write(path, bytes) {
  const destination = join(ROOT, path);
  mkdirSync(dirname(destination), { recursive: true });
  writeFileSync(destination, bytes);
}

function git(...args) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trimEnd();
}

function prepareRelease() {
  const specs = new Map(SPEC_FILES.map((name) => [name, readFileSync(join(specRoot, name))]));
  checkSpecs((name) => specs.get(name));
  for (const [name, bytes] of specs) write(`${RELEASE}/01_specification/${name}`, bytes);
  for (const [source, target] of evidenceCopies()) write(target, read(source));
  write(`${REVIEW}/REVIEW_REPORT_R14.md`, read('05_code_review/REVIEW_REPORT_R14.md'));

  const index = read(TASK_INDEX_SOURCE);
  for (const [path, record] of taskRecords(index.toString('utf8'))) write(path, record);
  write(`${TASKS}/TASK_INDEX.md`, index);

  const notices = dependencyNotices();
  write('THIRD_PARTY_NOTICES.md', notices);
  write(LICENSE_DOC, notices);
  write(GIT_METADATA, `Source commit: ${git('log', '-1', '--format=%H %s')}\n` +
    `Branch: ${git('branch', '--show-current') || '(detached HEAD)'}\n` +
    'The freeze commit is recorded in 06_release/FREEZE.md outside the source ZIP.\n');
}

function prepareReview() {
  const paths = releasePaths();
  const entries = new Map(paths
    .filter((path) => path !== FILE_LIST && !isReviewOutput(path))
    .map((path) => [path, read(path)]));

  // The list includes the review packs, and the packs include the list.
  // Start from zero so an earlier release never determines the result.
  const seen = new Set();
  let packCount = 0;
  for (;;) {
    assert(!seen.has(packCount), 'Source file list and review pack count did not converge');
    seen.add(packCount);
    const expectedPaths = [
      ...entries.keys(), FILE_LIST, REVIEW_INDEX, ...Array.from({ length: packCount }, (_, i) => packPath(i + 1)),
    ];
    entries.set(FILE_LIST, Buffer.from(fileList(new Set(expectedPaths))));
    const { index, packs } = buildReview(entries);
    if (packs.size !== packCount) {
      packCount = packs.size;
      continue;
    }

    for (const [path, content] of packs) {
      const bytes = Buffer.byteLength(content);
      assert(bytes <= PACK_LIMIT, `Review pack exceeds ${PACK_LIMIT} bytes: ${path} (${bytes} bytes)`);
    }
    for (const path of paths) {
      if (isPack(path) && !packs.has(path)) unlinkSync(join(ROOT, path));
    }
    write(FILE_LIST, entries.get(FILE_LIST));
    write(REVIEW_INDEX, index);
    entries.set(REVIEW_INDEX, Buffer.from(index));
    for (const [path, content] of packs) {
      write(path, content);
      entries.set(path, Buffer.from(content));
    }
    return { entries, packCount };
  }
}

try {
  releasePaths(); // Reject unsupported working-tree paths before writing generated files.
  for (const path of [ZIP, MANIFEST]) readOptional(path);
  prepareRelease();
  const { entries, packCount } = prepareReview();
  const first = buildZip(entries);
  const secondEntries = readEntries();
  const second = buildZip(secondEntries);
  if (!first.equals(second)) {
    const changed = [...new Set([...entries.keys(), ...secondEntries.keys()])].filter((path) =>
      !secondEntries.has(path) || !entries.get(path)?.equals(secondEntries.get(path)));
    throw new Error(`The two source ZIP builds differ${changed.length ? `: ${changed.join(', ')}` : ''}`);
  }

  write(ZIP, first);
  write(MANIFEST, manifest(entries));
  console.log(`Source ZIP SHA-256: ${sha256(first)}`);
  console.log(`ZIP bytes: ${first.length}`);
  console.log(`ZIP files: ${entries.size}`);
  console.log(`Run 1 SHA-256: ${sha256(first)}`);
  console.log(`Run 2 SHA-256: ${sha256(second)}`);
  console.log(`Review packs: ${packCount}`);
  console.log(`Manifest entries: ${entries.size}`);
} catch (error) {
  console.error(`FAIL package:release — ${error.message}`);
  process.exitCode = 1;
}
