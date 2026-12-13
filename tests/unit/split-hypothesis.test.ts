import Decimal from 'decimal.js';
import { describe, expect, it } from 'vitest';
import { decimalToString } from '../../src/core/decimal';
import {
  detectSplitHypotheses,
  selectSplitCandidate,
  type SplitHypothesis,
} from '../../src/core/split-audit';
import { DEFAULT_AUDIT_CONFIG, type AuditConfig, type PriceRow } from '../../src/core/types';
import {
  loadFixture,
  mulberry32,
  perturbationPriceRows,
  PERTURBATION_SEED,
  runOracleOnCsvs,
} from './fixture-helpers';

const str = (value: Decimal | undefined) => (value === undefined ? undefined : decimalToString(value));

const UNADJUSTED: AuditConfig = {
  ...DEFAULT_AUDIT_CONFIG, priceBasis: 'UNADJUSTED', volumeBasis: 'UNADJUSTED',
};

function priceRow(date: string, close: string, volume: bigint, sourceRow: number): PriceRow {
  const c = new Decimal(close);
  return {
    symbol: 'SYNTH', date, open: c, high: c, low: c, close: c,
    adjClose: c, volume, currency: 'USD', sourceFile: 'prices.csv', sourceRow,
  };
}

function jumpRows(postClose: string, postVolume: bigint, preVolume = 1000000n): PriceRow[] {
  return [
    priceRow('2026-03-04', '100', preVolume, 2),
    priceRow('2026-03-05', '100', preVolume, 3),
    priceRow('2026-03-06', '100', preVolume, 4),
    priceRow('2026-03-09', postClose, postVolume, 5),
    priceRow('2026-03-10', postClose, postVolume, 6),
    priceRow('2026-03-11', postClose, postVolume, 7),
  ];
}

describe('split candidate selection (T006)', () => {
  it('selects the frozen candidate with the smallest log residual', () => {
    expect(str(selectSplitCandidate(new Decimal('2')).factor.ratio)).toBe('2');
    expect(str(selectSplitCandidate(new Decimal('2.1')).factor.ratio)).toBe('2');
    expect(str(selectSplitCandidate(new Decimal('3.9')).factor.ratio)).toBe('4');
    expect(str(selectSplitCandidate(new Decimal('0.48')).factor.ratio)).toBe('0.5');
    expect(str(selectSplitCandidate(new Decimal('0.21')).factor.ratio)).toBe('0.2');
    expect(str(selectSplitCandidate(new Decimal('1.45')).factor.ratio)).toBe('2');
  });

  it('breaks exact log-residual ties by frozen candidate order', () => {
    // Ratio 1 is equidistant in log space from 2 and 1/2; 2 comes first in the frozen set.
    const selection = selectSplitCandidate(new Decimal('1'));
    expect(str(selection.factor.ratio)).toBe('2');
    expect(selection.factor.num).toBe(2n);
    expect(selection.factor.den).toBe(1n);
  });

  it('is deterministic across repeated selections', () => {
    const first = selectSplitCandidate(new Decimal('2.449489742783178'));
    const second = selectSplitCandidate(new Decimal('2.449489742783178'));
    expect(str(first.factor.ratio)).toBe(str(second.factor.ratio));
    expect(str(first.logResidual)).toBe(str(second.logResidual));
  });
});

describe('split-like hypotheses (T006)', () => {
  it('chooses the jump candidate from the window median, in line with the oracle (R-18)', () => {
    // First post close 50 makes the single-day ratio exactly 2, but the
    // post window median is 33, so the window ratio 100/33 selects 3.
    const rows = [
      priceRow('2026-03-02', '100', 1000000n, 2),
      priceRow('2026-03-03', '100', 1000000n, 3),
      priceRow('2026-03-04', '100', 1000000n, 4),
      priceRow('2026-03-05', '100', 1000000n, 5),
      priceRow('2026-03-06', '100', 1000000n, 6),
      priceRow('2026-03-09', '50', 1000000n, 7),
      priceRow('2026-03-10', '33', 1000000n, 8),
      priceRow('2026-03-11', '33', 1000000n, 9),
      priceRow('2026-03-12', '33', 1000000n, 10),
      priceRow('2026-03-13', '33', 1000000n, 11),
    ];
    const pricesCsv = [
      'symbol,date,open,high,low,close,adj_close,volume,currency',
      ...rows.map((row) => `SYNTH,${row.date},${str(row.close)},${str(row.close)},${str(row.close)},${str(row.close)},${str(row.close)},1000000,USD`),
      '',
    ].join('\n');
    const oracle = runOracleOnCsvs({ 'prices.csv': pricesCsv }) as {
      jump: { priceRatio: string; windowPriceRatio: string; candidateRatio: string };
    };
    expect(oracle.jump.priceRatio).toBe('2');
    expect(oracle.jump.candidateRatio).toBe('3');

    const hypotheses = detectSplitHypotheses(rows, [], UNADJUSTED);
    expect(hypotheses).toHaveLength(1);
    expect(str(hypotheses[0]!.candidate.ratio)).toBe(oracle.jump.candidateRatio);
    expect(str(hypotheses[0]!.priceRatio)).toBe(oracle.jump.windowPriceRatio);
  });

  it('AA-03: price shock without a record caps at SUSPECTED_ANOMALY with full counter-evidence', () => {
    const fixture = loadFixture('AA-03');
    const hypotheses = detectSplitHypotheses(fixture.prices, fixture.actions, fixture.config);
    expect(hypotheses).toHaveLength(1);
    const hypothesis = hypotheses[0]!;
    const jump = (fixture.expected as { jump: Record<string, string> }).jump;
    expect(hypothesis.eventDate).toBe(jump.toDate);
    expect(hypothesis.fromDate).toBe(jump.fromDate);
    expect(str(hypothesis.priceRatio)).toBe(jump.priceRatio);
    expect(str(hypothesis.candidate.ratio)).toBe(jump.candidateRatio);
    expect(str(hypothesis.volumeRatio)).toBe(jump.volumeRatio);
    expect(hypothesis.hasActionRecord).toBe(false);
    expect(hypothesis.conclusion).toBe('SUSPECTED_ANOMALY');
    expect(hypothesis.volumeSupport).toBe('CONTRADICTS');

    const counterText = hypothesis.counterEvidence.map((item) => item.explanation).join(' ');
    expect(counterText).toMatch(/no (split )?action record|no corporate action record/i);
    expect(counterText).toMatch(/volume/i);
    const alternativesText = hypothesis.alternatives.join(' ');
    expect(alternativesText).toMatch(/price shock/i);
    expect(alternativesText).toMatch(/currency|unit/i);
    expect(alternativesText).toMatch(/basis/i);
    expect(hypothesis.supportingEvidence.length).toBeGreaterThan(0);
    expect(hypothesis.missingEvidence.length).toBeGreaterThan(0);
    for (const item of [...hypothesis.supportingEvidence, ...hypothesis.counterEvidence]) {
      expect(item.rowRefs.length).toBeGreaterThan(0);
    }
  });

  it('AA-01: a jump with a matching action record assembles recorded evidence', () => {
    const fixture = loadFixture('AA-01');
    const hypotheses = detectSplitHypotheses(fixture.prices, fixture.actions, fixture.config);
    expect(hypotheses).toHaveLength(1);
    const hypothesis = hypotheses[0]!;
    expect(hypothesis.hasActionRecord).toBe(true);
    expect(hypothesis.actionRef).toEqual({ file: 'actions.csv', row: 2 });
    expect(hypothesis.conclusion).toBe('CONSISTENT');
    expect(
      hypothesis.supportingEvidence.some((item) => item.formulaId === 'SPLIT.ACTION_RECORD'),
    ).toBe(true);
  });

  it('caps a volume-supported 4:1 shape at SUSPECTED without a record', () => {
    const hypotheses = detectSplitHypotheses(jumpRows('25', 4000000n), [], UNADJUSTED);
    expect(hypotheses).toHaveLength(1);
    expect(str(hypotheses[0]!.candidate.ratio)).toBe('4');
    expect(hypotheses[0]!.volumeSupport).toBe('SUPPORTS');
    expect(hypotheses[0]!.conclusion).toBe('SUSPECTED_ANOMALY');
  });

  it('detects a reverse-split shape without a record', () => {
    const rows = jumpRows('500', 200000n);
    const hypotheses = detectSplitHypotheses(rows, [], UNADJUSTED);
    expect(hypotheses).toHaveLength(1);
    expect(str(hypotheses[0]!.candidate.ratio)).toBe('0.2');
    expect(hypotheses[0]!.conclusion).toBe('SUSPECTED_ANOMALY');
  });

  it('downgrades to INDETERMINATE when volume data is zero', () => {
    const hypotheses = detectSplitHypotheses(jumpRows('50', 2000000n, 0n), [], UNADJUSTED);
    expect(hypotheses).toHaveLength(1);
    expect(hypotheses[0]!.volumeSupport).toBe('MISSING');
    expect(hypotheses[0]!.conclusion).toBe('INDETERMINATE');
    expect(hypotheses[0]!.missingEvidence.join(' ')).toMatch(/volume/i);
  });

  it('notes an undeclared volume basis without confirming anything', () => {
    const hypotheses = detectSplitHypotheses(jumpRows('50', 2000000n), [], {
      ...UNADJUSTED, volumeBasis: 'UNKNOWN',
    });
    expect(hypotheses).toHaveLength(1);
    expect(hypotheses[0]!.volumeSupport).toBe('UNDECLARED_BASIS');
    expect(hypotheses[0]!.conclusion).toBe('SUSPECTED_ANOMALY');
    expect(hypotheses[0]!.missingEvidence.join(' ')).toMatch(/volume basis/i);
  });

  it('confirms inconsistency only when a record exists and price matches a different factor (R-07)', () => {
    const fixture = loadFixture('AA-01');
    // Post-split closes at 33: ratio ~3.03 matches the 3:1 candidate while
    // refuting the recorded 2:1 factor.
    const wrongFactor = fixture.prices.map((row) =>
      row.date >= '2026-03-09' ? { ...row, close: new Decimal('33') } : row,
    );
    const hypotheses = detectSplitHypotheses(wrongFactor, fixture.actions, fixture.config);
    expect(hypotheses).toHaveLength(1);
    expect(hypotheses[0]!.hasActionRecord).toBe(true);
    expect(hypotheses[0]!.conclusion).toBe('CONFIRMED_INCONSISTENCY');

    // A deviation matching no concrete factor (60 -> ratio 1.667) can be
    // market movement, so it stays suspected even with a record.
    const rallied = fixture.prices.map((row) =>
      row.date >= '2026-03-09' ? { ...row, close: new Decimal('60') } : row,
    );
    const suspected = detectSplitHypotheses(rallied, fixture.actions, fixture.config);
    expect(suspected).toHaveLength(1);
    expect(suspected[0]!.conclusion).toBe('SUSPECTED_ANOMALY');
  });

  it('emits no hypothesis for flat prices or sub-tolerance moves', () => {
    expect(detectSplitHypotheses(jumpRows('100', 1000000n), [], UNADJUSTED)).toHaveLength(0);
    expect(detectSplitHypotheses(jumpRows('95', 1000000n), [], UNADJUSTED)).toHaveLength(0);
    expect(detectSplitHypotheses(jumpRows('70', 1000000n), [], UNADJUSTED)).toHaveLength(0);
  });

  it('status matrix: no-record hypotheses never reach CONFIRMED or CONSISTENT', () => {
    const cases: { rows: PriceRow[]; config: AuditConfig; expected: string }[] = [
      { rows: jumpRows('50', 2000000n), config: UNADJUSTED, expected: 'SUSPECTED_ANOMALY' },
      { rows: jumpRows('50', 1050000n), config: UNADJUSTED, expected: 'SUSPECTED_ANOMALY' },
      { rows: jumpRows('50', 2000000n, 0n), config: UNADJUSTED, expected: 'INDETERMINATE' },
      { rows: jumpRows('25', 4000000n), config: UNADJUSTED, expected: 'SUSPECTED_ANOMALY' },
      { rows: jumpRows('500', 200000n), config: UNADJUSTED, expected: 'SUSPECTED_ANOMALY' },
      {
        rows: jumpRows('50', 2000000n),
        config: { ...UNADJUSTED, priceBasis: 'UNKNOWN' },
        expected: 'SUSPECTED_ANOMALY',
      },
      {
        rows: jumpRows('50', 2000000n),
        config: { ...UNADJUSTED, priceBasis: 'SPLIT_ADJUSTED', volumeBasis: 'SPLIT_ADJUSTED' },
        expected: 'SUSPECTED_ANOMALY',
      },
    ];
    for (const { rows, config, expected } of cases) {
      const hypotheses = detectSplitHypotheses(rows, [], config);
      expect(hypotheses).toHaveLength(1);
      expect(hypotheses[0]!.conclusion).toBe(expected);
      expect(hypotheses[0]!.conclusion).not.toBe('CONFIRMED_INCONSISTENCY');
      expect(hypotheses[0]!.conclusion).not.toBe('CONSISTENT');
    }
  });
});

describe('1000-case perturbation sweep (T006, seed 20261213)', () => {
  it('never upgrades a no-record jump to CONFIRMED or CONSISTENT', () => {
    const runSweep = (): SplitHypothesis[] => {
      const random = mulberry32(PERTURBATION_SEED);
      const all: SplitHypothesis[] = [];
      for (let index = 0; index < 1000; index += 1) {
        all.push(...detectSplitHypotheses(perturbationPriceRows(random), [], UNADJUSTED));
      }
      return all;
    };
    const hypotheses = runSweep();
    // Sanity: the sweep must actually produce split-like detections.
    expect(hypotheses.length).toBeGreaterThan(300);
    const confirmed = hypotheses.filter((item) => item.conclusion === 'CONFIRMED_INCONSISTENCY');
    const consistent = hypotheses.filter((item) => item.conclusion === 'CONSISTENT');
    expect(confirmed).toHaveLength(0);
    expect(consistent).toHaveLength(0);
    for (const hypothesis of hypotheses) {
      expect(hypothesis.hasActionRecord).toBe(false);
      expect(['SUSPECTED_ANOMALY', 'INDETERMINATE']).toContain(hypothesis.conclusion);
    }
    // Determinism: the same seed reproduces the same conclusions.
    const rerun = runSweep();
    expect(rerun.map((item) => `${item.eventDate}:${item.conclusion}`)).toEqual(
      hypotheses.map((item) => `${item.eventDate}:${item.conclusion}`),
    );
  }, 60_000);
});
