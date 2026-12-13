import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decimalToString } from '../../src/core/decimal';
import { checkDistributionEvents } from '../../src/core/distribution-audit';
import { checkSessions } from '../../src/core/session-audit';
import { cumulativeSplitFactors, detectSplitHypotheses, splitFactor } from '../../src/core/split-audit';
import {
  AUDIT_STATUSES, DEFAULT_AUDIT_CONFIG, type AuditConfig,
} from '../../src/core/types';
import { parseActionsCsv, parseIntradayBytes, parsePricesBytes, parsePricesCsv } from '../../src/io/csv';

const FIXTURE_IDS = ['AA-01', 'AA-02', 'AA-03', 'AA-04', 'AA-05', 'AA-06', 'AA-07', 'AA-08'];
const ORACLE = join(process.cwd(), 'oracle', 'reference_math.py');

function runOracle(fixtureId: string): unknown {
  const dir = join(process.cwd(), 'tests', 'fixtures', fixtureId);
  const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
  return JSON.parse(stdout);
}

describe('independent Python oracle parity (T003)', () => {
  it('ships exactly the eight frozen fixtures with hand-written expectations', () => {
    for (const id of FIXTURE_IDS) {
      const dir = join(process.cwd(), 'tests', 'fixtures', id);
      expect(existsSync(join(dir, 'prices.csv')), `${id} prices.csv`).toBe(true);
      expect(existsSync(join(dir, 'fixture.json')), `${id} fixture.json`).toBe(true);
      expect(existsSync(join(dir, 'expected.json')), `${id} expected.json`).toBe(true);
      const fixture = JSON.parse(readFileSync(join(dir, 'fixture.json'), 'utf8')) as {
        expectedStatus: string;
        derivation: string;
      };
      expect(AUDIT_STATUSES).toContain(fixture.expectedStatus);
      expect(fixture.derivation.length).toBeGreaterThan(40);
    }
  });

  for (const id of FIXTURE_IDS) {
    it(`${id}: oracle output equals the hand-derived expected values`, () => {
      const expected = JSON.parse(
        readFileSync(join(process.cwd(), 'tests', 'fixtures', id, 'expected.json'), 'utf8'),
      ) as unknown;
      expect(runOracle(id)).toEqual(expected);
    });
  }

  it('is deterministic: repeated oracle runs are byte-identical', () => {
    const dir = join(process.cwd(), 'tests', 'fixtures', 'AA-05');
    const first = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
    const second = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
    expect(second).toBe(first);
  });

  // Book §6.4: session Open/Close are the first/last bars in timestamp order,
  // so the oracle must sort intraday bars by timestamp before aggregating.
  function runOracleOnIntraday(intradayCsv: string): { sessions: unknown } {
    const sourceDir = join(process.cwd(), 'tests', 'fixtures', 'AA-07');
    const dir = mkdtempSync(join(tmpdir(), 'actionaudit-aa07-'));
    try {
      copyFileSync(join(sourceDir, 'prices.csv'), join(dir, 'prices.csv'));
      copyFileSync(join(sourceDir, 'actions.csv'), join(dir, 'actions.csv'));
      writeFileSync(join(dir, 'intraday.csv'), intradayCsv);
      const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
      return JSON.parse(stdout) as { sessions: unknown };
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }

  function aa07ExpectedSessions(): unknown {
    const expected = JSON.parse(
      readFileSync(join(process.cwd(), 'tests', 'fixtures', 'AA-07', 'expected.json'), 'utf8'),
    ) as { sessions: unknown };
    return expected.sessions;
  }

  it('aggregates AA-07 sessions by timestamp order when intraday rows are shuffled', () => {
    const lines = readFileSync(
      join(process.cwd(), 'tests', 'fixtures', 'AA-07', 'intraday.csv'),
      'utf8',
    ).trim().split('\n');
    const header = lines[0] ?? '';
    // Reverse file order: post, regular 15:30, regular 09:30, pre. File-order
    // aggregation would take the post bar's open and the pre bar's close.
    const shuffled = [header, ...lines.slice(1).reverse()].join('\n') + '\n';
    expect(runOracleOnIntraday(shuffled).sessions).toEqual(aa07ExpectedSessions());
  });

  it('orders bars by actual instant across differing UTC offsets', () => {
    const lines = readFileSync(
      join(process.cwd(), 'tests', 'fixtures', 'AA-07', 'intraday.csv'),
      'utf8',
    ).trim().split('\n');
    const header = lines[0] ?? '';
    // Rewrite the pre bar 08:00-04:00 (12:00Z) as 10:00-02:00 (also 12:00Z).
    // String order would place 09:30 before 10:00 and open allSessions at the
    // regular bar; instant order keeps the pre bar first.
    const rows = lines.slice(1).map((row) =>
      row.replace('2026-03-10T08:00:00-04:00', '2026-03-10T10:00:00-02:00'),
    );
    const shuffled = [header, ...rows.reverse()].join('\n') + '\n';
    expect(runOracleOnIntraday(shuffled).sessions).toEqual(aa07ExpectedSessions());
  });

  it('keeps file order for bars sharing the same instant', () => {
    const header = 'symbol,session_date,timestamp,session,open,high,low,close,volume';
    const barA = 'SYNTH,2026-03-10,2026-03-10T09:30:00-04:00,regular,100,102,99,101,100000';
    const barB = 'SYNTH,2026-03-10,2026-03-10T09:30:00-04:00,regular,101,103,100,102,50000';
    const forward = runOracleOnIntraday(`${header}\n${barA}\n${barB}\n`) as {
      sessions: { regularOnly: { open: string; close: string } }[];
    };
    expect(forward.sessions[0]?.regularOnly.open).toBe('100');
    expect(forward.sessions[0]?.regularOnly.close).toBe('102');
    const reversed = runOracleOnIntraday(`${header}\n${barB}\n${barA}\n`) as {
      sessions: { regularOnly: { open: string; close: string } }[];
    };
    expect(reversed.sessions[0]?.regularOnly.open).toBe('101');
    expect(reversed.sessions[0]?.regularOnly.close).toBe('101');
  });

  it('orders sub-millisecond bars by instant in TS and oracle alike (R-10)', () => {
    const header = 'symbol,session_date,timestamp,session,open,high,low,close,volume';
    // The .0002 bar precedes the .0001 bar in file order; millisecond
    // truncation would tie them and open the session at 101.
    const late = 'SYNTH,2026-03-10,2026-03-10T09:30:00.0002-04:00,regular,101,103,100,102,50000';
    const early = 'SYNTH,2026-03-10,2026-03-10T09:30:00.0001-04:00,regular,100,102,99,101,100000';
    const intradayCsv = `${header}\n${late}\n${early}\n`;
    const oracle = runOracleOnIntraday(intradayCsv) as {
      sessions: { regularOnly: { open: string; close: string } }[];
    };
    expect(oracle.sessions[0]?.regularOnly.open).toBe('100');
    expect(oracle.sessions[0]?.regularOnly.close).toBe('102');

    const pricesCsv = 'symbol,date,open,high,low,close,adj_close,volume,currency\n'
      + 'SYNTH,2026-03-10,100,103,99,102,102,150000,USD\n';
    const prices = parsePricesBytes(new TextEncoder().encode(pricesCsv), 'prices.csv');
    const intraday = parseIntradayBytes(new TextEncoder().encode(intradayCsv), 'intraday.csv');
    const checks = checkSessions(prices.rows, intraday.rows, {
      ...DEFAULT_AUDIT_CONFIG, priceBasis: 'UNADJUSTED', volumeBasis: 'UNADJUSTED',
    });
    expect(checks).toHaveLength(1);
    expect(decimalToString(checks[0]!.regularOnly!.open)).toBe(oracle.sessions[0]?.regularOnly.open);
    expect(decimalToString(checks[0]!.regularOnly!.close)).toBe(oracle.sessions[0]?.regularOnly.close);
    expect(checks[0]!.conclusion).toBe('CONSISTENT');
  });

  // Fix-2 N-09: four combination-boundary parity assertions. Each runs
  // the oracle fresh on synthetic CSVs and compares against the TS
  // core's own computation (never a TS-side recomputation of the
  // oracle's formula standing in for it).
  function runOracleOnCsvs(files: Record<string, string>): Record<string, any> {
    const dir = mkdtempSync(join(tmpdir(), 'actionaudit-oracle-'));
    try {
      for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
      const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
      return JSON.parse(stdout) as Record<string, any>;
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }

  const PARITY_CONFIG: AuditConfig = {
    ...DEFAULT_AUDIT_CONFIG,
    priceBasis: 'UNADJUSTED',
    volumeBasis: 'UNADJUSTED',
    adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
    dividendsFieldSemantics: 'ORDINARY_ONLY',
  };
  const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
  const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';

  it('N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle', () => {
    const pricesCsv = [PRICE_HEADER,
      'X,2026-03-09,100,100,100,100,100,1',
      'X,2026-03-10,100,100,100,100,100,1',
      'X,2026-03-11,50,50,50,50,50,2',
      'X,2026-03-12,25,25,25,25,25,4',
      'X,2026-03-13,25,25,25,25,25,4',
      'X,2026-03-16,25,25,25,25,25,4',
    ].join('\n');
    const oracle = runOracleOnCsvs({ 'prices.csv': pricesCsv, 'actions.csv': `${ACTION_HEADER}\n` });
    expect(oracle.jump?.candidateRatio).toBe('4');
    expect(oracle.jump?.windowPriceRatio).toBe('4');

    const prices = parsePricesCsv(pricesCsv, 'prices.csv');
    const hypotheses = detectSplitHypotheses(prices.rows, [], PARITY_CONFIG);
    expect(hypotheses).toHaveLength(1);
    expect(decimalToString(hypotheses[0]!.candidate.ratio)).toBe(oracle.jump.candidateRatio);
    expect(decimalToString(hypotheses[0]!.priceRatio)).toBe(oracle.jump.windowPriceRatio);
    expect(hypotheses[0]!.singleDayRatios).toHaveLength(2);
  });

  it('N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS', () => {
    const pricesCsv = [PRICE_HEADER,
      'X,2026-03-10,100,100,100,100,95.8,1',
      'X,2026-03-11,100,100,100,100,100,1',
    ].join('\n');
    const actionsCsv = [ACTION_HEADER,
      'X,2026-03-11,cash_dividend,4.20,,',
      'X,2026-03-11,capital_gain_distribution,3.00,,',
    ].join('\n');
    const oracle = runOracleOnCsvs({
      'prices.csv': pricesCsv,
      'actions.csv': actionsCsv,
      'fixture.json': JSON.stringify({
        config: { dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS', priceTolerancePct: 8 },
      }),
    });
    expect(oracle.distributions[0]?.ordinaryAmount).toBe('1.2');
    expect(oracle.distributions[0]?.mTotal).toBe('0.958');

    const prices = parsePricesCsv(pricesCsv, 'prices.csv');
    const actions = parseActionsCsv(actionsCsv, 'actions.csv');
    const checks = checkDistributionEvents(prices.rows, actions.rows, {
      ...PARITY_CONFIG, dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
    });
    expect(decimalToString(checks[0]!.ordinaryAmount)).toBe(oracle.distributions[0].ordinaryAmount);
    const total = checks[0]!.interpretations.find((i) => i.kind === 'TOTAL');
    expect(decimalToString(total!.theoreticalMultiplier!)).toBe(oracle.distributions[0].mTotal);
    expect(checks[0]!.conclusion).toBe('CONSISTENT');
  });

  it('N-09 missing-amount chain break and AdjClose-independent theory chain agree', () => {
    const pricesCsv = [PRICE_HEADER,
      'X,2026-03-09,100,100,100,100,98,1',
      'X,2026-03-10,100,100,100,100,100,1',
      'X,2026-03-11,100,100,100,100,,1',
      'X,2026-03-12,100,100,100,100,100,1',
      'X,2026-03-13,100,100,100,100,100,1',
    ].join('\n');
    const actionsCsv = [ACTION_HEADER,
      'X,2026-03-10,cash_dividend,2,,',
      'X,2026-03-11,cash_dividend,,,',
      'X,2026-03-12,cash_dividend,3,,',
    ].join('\n');
    const oracle = runOracleOnCsvs({ 'prices.csv': pricesCsv, 'actions.csv': actionsCsv });
    // Interval 2 (ex 03-11): amount missing and Adj Close missing.
    // Theory chain breaks (missing amount); observed chain breaks
    // (missing Adj Close). Interval 3 stays broken on both.
    expect(oracle.distributions[1]?.cumulativeTheoreticalTotal).toBeNull();
    expect(oracle.distributions[1]?.cumulativeObserved).toBeNull();
    expect(oracle.distributions[2]?.cumulativeTheoreticalTotal).toBeNull();

    const prices = parsePricesCsv(pricesCsv, 'prices.csv');
    const actions = parseActionsCsv(actionsCsv, 'actions.csv');
    const checks = checkDistributionEvents(prices.rows, actions.rows, PARITY_CONFIG);
    const third = checks.find((c) => c.exDate === '2026-03-12');
    expect(third?.interpretations.find((i) => i.kind === 'TOTAL')?.cumulativeTheoreticalMultiplier)
      .toBeUndefined();
    expect(third?.cumulativeObservedMultiplier).toBeUndefined();

    // AdjClose missing alone: theory chain continues in both.
    const pricesCsv2 = [PRICE_HEADER,
      'X,2026-03-09,100,100,100,100,98,1',
      'X,2026-03-10,100,100,100,100,100,1',
      'X,2026-03-11,100,100,100,100,,1',
      'X,2026-03-12,100,100,100,100,100,1',
    ].join('\n');
    const actionsCsv2 = [ACTION_HEADER,
      'X,2026-03-10,cash_dividend,2,,',
      'X,2026-03-11,cash_dividend,3,,',
    ].join('\n');
    const oracle2 = runOracleOnCsvs({ 'prices.csv': pricesCsv2, 'actions.csv': actionsCsv2 });
    expect(oracle2.distributions[1]?.cumulativeObserved).toBeNull();
    expect(oracle2.distributions[1]?.cumulativeTheoreticalTotal).toBe('0.9506');
    const checks2 = checkDistributionEvents(
      parsePricesCsv(pricesCsv2, 'prices.csv').rows,
      parseActionsCsv(actionsCsv2, 'actions.csv').rows,
      PARITY_CONFIG,
    );
    const second = checks2.find((c) => c.exDate === '2026-03-11');
    expect(decimalToString(
      second!.interpretations.find((i) => i.kind === 'TOTAL')!.cumulativeTheoreticalMultiplier!,
    )).toBe(oracle2.distributions[1].cumulativeTheoreticalTotal);
    expect(second?.cumulativeObservedMultiplier).toBeUndefined();
  });

  it('N-09 same-day multi-split: oracle accumulates both factors without crashing', () => {
    const pricesCsv = [PRICE_HEADER,
      'X,2026-03-09,600,600,600,600,600,1',
      'X,2026-03-10,600,600,600,600,600,1',
      'X,2026-03-11,100,100,100,100,100,6',
      'X,2026-03-12,100,100,100,100,100,6',
    ].join('\n');
    const actionsCsv = [ACTION_HEADER,
      'X,2026-03-11,stock_split,,2,1',
      'X,2026-03-11,stock_split,,3,1',
    ].join('\n');
    const oracle = runOracleOnCsvs({ 'prices.csv': pricesCsv, 'actions.csv': actionsCsv });
    expect(oracle.splitWindows).toHaveLength(2);
    expect(oracle.splitWindows[0]?.priceRatio).toBe('6');
    expect(oracle.splitWindows[1]?.priceRatio).toBe('6');

    const cumulative = cumulativeSplitFactors([splitFactor(2n, 1n), splitFactor(3n, 1n)]);
    expect(decimalToString(cumulative.volumeFactor)).toBe(oracle.cumulativeVolumeFactor);
    expect(decimalToString(cumulative.priceFactor)).toBe(oracle.cumulativePriceFactor);
  });

  it('never confirms a split without an action record (AA-03 guard)', () => {
    const fixture = JSON.parse(
      readFileSync(join(process.cwd(), 'tests', 'fixtures', 'AA-03', 'fixture.json'), 'utf8'),
    ) as { expectedStatus: string };
    expect(fixture.expectedStatus).toBe('SUSPECTED_ANOMALY');
    const oracle = runOracle('AA-03') as { jump: { hasSplitRecord: boolean } };
    expect(oracle.jump.hasSplitRecord).toBe(false);
  });
});
