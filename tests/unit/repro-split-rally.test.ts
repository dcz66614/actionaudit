// T013 regression set: migrated from evidence/review repro tests
// (independent review findings; assertions unchanged unless noted).
// support/non-support and market movement is not a mathematical identity;
// §6.5: heuristic evidence must not be upgraded to CONFIRMED_INCONSISTENCY.
import { describe, expect, it } from 'vitest';
import { checkSplitEvents } from '../../src/core/split-audit';
import { DEFAULT_AUDIT_CONFIG, type AuditConfig } from '../../src/core/types';
import { parseActionsCsv, parsePricesCsv } from '../../src/io/csv';

const CONFIG: AuditConfig = {
  ...DEFAULT_AUDIT_CONFIG,
  priceBasis: 'UNADJUSTED',
  volumeBasis: 'UNADJUSTED',
};

function pricesCsv(postCloses: number[]): string {
  const pre = [2, 3, 4, 5, 6].map(
    (d) => `SYN,2026-03-0${d},100,100,100,100,1000000`,
  );
  const post = postCloses.map(
    (close, i) => `SYN,2026-03-${String(9 + i).padStart(2, '0')},${close},${close},${close},${close},2000000`,
  );
  return ['symbol,date,open,high,low,close,volume', ...pre, ...post].join('\n');
}

const ACTIONS = [
  'symbol,ex_date,action_type,split_num,split_den',
  'SYN,2026-03-09,stock_split,2,1',
].join('\n');

describe('recorded split with post-window rally', () => {
  it('control: flat post-split prices are CONSISTENT', () => {
    const prices = parsePricesCsv(pricesCsv([50, 50, 50, 50, 50]), 'prices.csv');
    const actions = parseActionsCsv(ACTIONS, 'actions.csv');
    const [check] = checkSplitEvents(prices.rows, actions.rows, CONFIG);
    expect(check?.conclusion).toBe('CONSISTENT');
  });

  it('rally inside the post window is not a confirmed inconsistency', () => {
    // Post closes 50,52,55,58,60 -> median 55; ratio 100/55 = 1.818,
    // residual vs 2 is 9.09% > 8% tolerance, purely from market movement.
    const prices = parsePricesCsv(pricesCsv([50, 52, 55, 58, 60]), 'prices.csv');
    const actions = parseActionsCsv(ACTIONS, 'actions.csv');
    const [check] = checkSplitEvents(prices.rows, actions.rows, CONFIG);
    expect(check?.volume.supported).toBe(true);
    expect(check?.conclusion).not.toBe('CONFIRMED_INCONSISTENCY');
  });
});
