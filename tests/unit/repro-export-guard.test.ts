// T013 regression set: migrated from evidence/review repro tests
// (independent review findings; assertions unchanged unless noted).
// Book §12: CSV export must safely handle formula-starting characters.
import { describe, expect, it } from 'vitest';
import { csvField } from '../../src/io/export';

describe('csv formula-lead guard', () => {
  it('guards a leading newline before a formula lead', () => {
    const out = csvField('\n=2+5');
    expect(out.startsWith("\"'") || out.startsWith("'")).toBe(true);
  });

  it('guards leading vertical-tab / form-feed before a formula lead', () => {
    for (const lead of ['\x0B', '\x0C']) {
      const out = csvField(`${lead}=2+5`);
      expect(out.startsWith("'") || out.startsWith("\"'")).toBe(true);
    }
  });

  it('control: known leads stay guarded', () => {
    expect(csvField('=2+5').startsWith("'")).toBe(true);
    expect(csvField('  =2+5').startsWith("'")).toBe(true);
    expect(csvField('\t=2+5')).toContain("'\t=2+5");
  });
});
