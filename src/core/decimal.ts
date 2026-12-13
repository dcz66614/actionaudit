import Decimal from 'decimal.js';

Decimal.set({ precision: 28, rounding: Decimal.ROUND_HALF_EVEN });

export function decimalFromBigInt(value: bigint): Decimal {
  return new Decimal(value.toString());
}

export function decimalToString(value: Decimal): string {
  // C-03: fixed notation expands extreme exponents without bound
  // (1e999999 -> a million characters). Values whose adjusted exponent
  // exceeds ±30 serialize in scientific notation instead; values inside
  // the range (including every fixture) keep the exact fixed form the
  // Python oracle produces.
  if (!value.isFinite()) return value.toString();
  if (value.e > 30 || value.e < -30) return value.toExponential();
  return value.toSignificantDigits().toFixed();
}

export function medianDecimal(values: readonly Decimal[]): Decimal | undefined {
  const ordered = [...values].sort((a, b) => a.cmp(b));
  const middle = Math.floor(ordered.length / 2);
  const upper = ordered[middle];
  if (upper === undefined || ordered.length % 2 === 1) return upper;

  return ordered[middle - 1]?.plus(upper).div(2);
}

export function absoluteResidual(observed: Decimal, expected: Decimal): Decimal {
  return observed.minus(expected).abs();
}

export function relativeResidual(observed: Decimal, expected: Decimal): Decimal {
  if (expected.isZero()) return new Decimal(observed.isZero() ? 0 : Infinity);
  return absoluteResidual(observed, expected).div(expected.abs());
}

export function withinRelativeTolerance(
  observed: Decimal, expected: Decimal, tolerancePct: number,
): boolean {
  return relativeResidual(observed, expected).lte(new Decimal(String(tolerancePct)).div(100));
}

export function logResidual(observed: Decimal, candidate: Decimal): Decimal {
  if (observed.lte(0) || candidate.lte(0)) return new Decimal(Infinity);
  return absoluteResidual(observed.ln(), candidate.ln());
}

export function ratioOrUndefined(numerator: Decimal, denominator: Decimal): Decimal | undefined {
  return denominator.isZero() ? undefined : numerator.div(denominator);
}

export function sumDecimals(values: readonly Decimal[]): Decimal {
  return values.reduce((sum, value) => sum.plus(value), new Decimal(0));
}
