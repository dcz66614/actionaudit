// T013 regression set: migrated from evidence/review repro tests
// (independent review findings; assertions unchanged unless noted).
// C-01: closely spaced jump anchors merge into one hypothesis.
import { describe, expect, it } from 'vitest';
import { detectSplitHypotheses } from '../../src/core/split-audit';
import { DEFAULT_AUDIT_CONFIG, type AuditConfig } from '../../src/core/types';
import { parsePricesCsv } from '../../src/io/csv';

const CONFIG: AuditConfig = {
  ...DEFAULT_AUDIT_CONFIG,
  priceBasis: 'UNADJUSTED',
  volumeBasis: 'UNADJUSTED',
};

const PRICES = [
  'symbol,date,open,high,low,close,volume',
  'SYN,2026-03-02,100,100,100,100,1000000',
  'SYN,2026-03-03,100,100,100,100,1000000',
  'SYN,2026-03-04,100,100,100,100,1000000',
  'SYN,2026-03-05,100,100,100,100,1000000',
  'SYN,2026-03-06,100,100,100,100,1000000',
  'SYN,2026-03-09,70,70,70,70,1000000',
  'SYN,2026-03-10,50,50,50,50,1000000',
  'SYN,2026-03-11,50,50,50,50,1000000',
  'SYN,2026-03-12,50,50,50,50,1000000',
  'SYN,2026-03-13,50,50,50,50,1000000',
  'SYN,2026-03-16,50,50,50,50,1000000',
].join('\n');

describe('split-like hypothesis anchoring', () => {
  it('emits one hypothesis for one two-day split-like move', () => {
    const prices = parsePricesCsv(PRICES, 'prices.csv');
    const hypotheses = detectSplitHypotheses(prices.rows, [], CONFIG);
    for (const h of hypotheses) {
    }
    expect(hypotheses).toHaveLength(1);
  });

  it('emits one hypothesis for two consecutive halvings (100 -> 50 -> 25)', () => {
    const prices = parsePricesCsv([
      'symbol,date,open,high,low,close,volume',
      'SYN,2026-03-02,100,100,100,100,1000000',
      'SYN,2026-03-03,100,100,100,100,1000000',
      'SYN,2026-03-04,100,100,100,100,1000000',
      'SYN,2026-03-05,100,100,100,100,1000000',
      'SYN,2026-03-06,100,100,100,100,1000000',
      'SYN,2026-03-09,50,50,50,50,1000000',
      'SYN,2026-03-10,25,25,25,25,1000000',
      'SYN,2026-03-11,25,25,25,25,1000000',
      'SYN,2026-03-12,25,25,25,25,1000000',
      'SYN,2026-03-13,25,25,25,25,1000000',
      'SYN,2026-03-16,25,25,25,25,1000000',
    ].join('\n'), 'prices.csv');
    const hypotheses = detectSplitHypotheses(prices.rows, [], CONFIG);
    for (const h of hypotheses) {
    }
    expect(hypotheses).toHaveLength(1);
  });
});
