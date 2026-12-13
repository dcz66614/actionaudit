// Fix-2 N-06/R-14 fail-closed code classification: every validation
// issue code emitted by src/io/csv.ts and src/core/validate.ts must be
// classified in exactly one grading set in src/core/evidence.ts, and
// every set member must still be emitted (no stale entries). Adding a
// new code without classifying it fails this test.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  CONFIRMED_VALIDATION_CODES,
  INDETERMINATE_VALIDATION_CODES,
  WARNING_VALIDATION_CODES,
  validationStatusForIssue,
} from '../../src/core/evidence';

// Uppercase literals that are not validation issue codes: severity
// names, and the dropped-row internal markers (DroppedRow.code values
// that never reach validation grading; round-2 R-14 note).
const NON_ISSUE_LITERALS = new Set(['ERROR', 'WARNING', 'PARSE_DROPPED', 'VALIDATION_DROPPED']);

function emittedIssueCodes(): Set<string> {
  const codes = new Set<string>();
  for (const path of ['src/io/csv.ts', 'src/core/validate.ts']) {
    const source = readFileSync(join(process.cwd(), path), 'utf8');
    for (const match of source.matchAll(/'([A-Z][A-Z0-9_]{2,})'/g)) {
      const literal = match[1]!;
      if (!NON_ISSUE_LITERALS.has(literal)) codes.add(literal);
    }
  }
  return codes;
}

describe('validation code classification (R-14, fix-2 N-06)', () => {
  it('classifies every emitted code in exactly one grading set', () => {
    const emitted = emittedIssueCodes();
    expect(emitted.size).toBeGreaterThan(20);
    for (const code of emitted) {
      const memberships = [
        CONFIRMED_VALIDATION_CODES.has(code),
        INDETERMINATE_VALIDATION_CODES.has(code),
        WARNING_VALIDATION_CODES.has(code),
      ].filter(Boolean).length;
      expect(memberships, `code ${code} must be classified exactly once`).toBe(1);
    }
  });

  it('has no stale set entries: every classified code is still emitted', () => {
    const emitted = emittedIssueCodes();
    for (const set of [CONFIRMED_VALIDATION_CODES, INDETERMINATE_VALIDATION_CODES, WARNING_VALIDATION_CODES]) {
      for (const code of set) {
        expect(emitted.has(code), `classified code ${code} is no longer emitted`).toBe(true);
      }
    }
  });

  it('grades parse failures INDETERMINATE and parsed contradictions CONFIRMED', () => {
    const grade = (code: string) =>
      validationStatusForIssue({ code, severity: 'ERROR', message: 'probe' });
    // Parse failures (N-06): unparseable values confirm nothing.
    for (const code of ['INVALID_NUMBER', 'INVALID_DATE', 'INVALID_TIMESTAMP', 'RAGGED_ROW', 'INVALID_CSV']) {
      expect(grade(code), code).toBe('INDETERMINATE');
    }
    // Parsed domain contradictions confirm.
    for (const code of [
      'INVALID_VOLUME', 'NON_POSITIVE_PRICE', 'INVALID_OHLC', 'DUPLICATE_SYMBOL_DATE',
      'INVALID_CASH_AMOUNT', 'INVALID_SPLIT_RATIO', 'CURRENCY_CONFLICT',
    ]) {
      expect(grade(code), code).toBe('CONFIRMED_INCONSISTENCY');
    }
    expect(validationStatusForIssue({ code: 'UNKNOWN_COLUMN', severity: 'WARNING', message: 'probe' }))
      .toBe('SUSPECTED_ANOMALY');
  });
});
