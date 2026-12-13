// T013 regression set: migrated from evidence/review repro tests
// (independent review findings; assertions unchanged unless noted).
// Book §6.3: multipliers for different dates accumulate in date order, so a
// provider factor reflecting the combined 2+3=5 must not be judged
// inconsistent against each distribution in isolation.
import { describe, expect, it } from 'vitest';
import { checkDistributionEvents } from '../../src/core/distribution-audit';
import { DEFAULT_AUDIT_CONFIG, type AuditConfig } from '../../src/core/types';
import { parseActionsCsv, parsePricesCsv } from '../../src/io/csv';

const CONFIG: AuditConfig = {
  ...DEFAULT_AUDIT_CONFIG,
  priceBasis: 'UNADJUSTED',
  volumeBasis: 'UNADJUSTED',
  adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
  dividendsFieldSemantics: 'ORDINARY_ONLY',
};

// Fri 2026-03-06: F = 95/100 = 0.95. Mon 2026-03-09: F = 1.
// m_observed = 0.95 = 1 - (2+3)/100: the combined weekend distributions.
const PRICES = [
  'symbol,date,open,high,low,close,adj_close,volume',
  'SYN,2026-03-05,100,100,100,100,95,1000',
  'SYN,2026-03-06,100,100,100,100,95,1000',
  'SYN,2026-03-09,100,100,100,100,100,1000',
  'SYN,2026-03-10,100,100,100,100,100,1000',
].join('\n');

const ACTIONS = [
  'symbol,ex_date,action_type,cash_amount',
  'SYN,2026-03-07,cash_dividend,2',
  'SYN,2026-03-08,cash_dividend,3',
].join('\n');

describe('distribution weekend overlap', () => {
  it('does not confirm inconsistency when the factor reflects both weekend distributions', () => {
    const prices = parsePricesCsv(PRICES, 'prices.csv');
    const actions = parseActionsCsv(ACTIONS, 'actions.csv');
    expect(prices.issues.filter((i) => i.severity === 'ERROR')).toEqual([]);
    expect(actions.issues.filter((i) => i.severity === 'ERROR')).toEqual([]);
    const checks = checkDistributionEvents(prices.rows, actions.rows, CONFIG);
    expect(checks).toHaveLength(2);
    for (const check of checks) {
      // Spec-correct outcome: the combined multiplier matches, so neither
      // check may be CONFIRMED_INCONSISTENCY (Book §11 clean-negative gate).
      expect(check.conclusion).not.toBe('CONFIRMED_INCONSISTENCY');
    }
  });
});
