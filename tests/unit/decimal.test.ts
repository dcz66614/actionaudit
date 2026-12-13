import Decimal from 'decimal.js';
import { describe, expect, it } from 'vitest';
import {
  absoluteResidual,
  decimalFromBigInt,
  decimalToString,
  logResidual,
  medianDecimal,
  ratioOrUndefined,
  relativeResidual,
  sumDecimals,
  withinRelativeTolerance,
} from '../../src/core/decimal';

const d = (value: string) => new Decimal(value);

describe('decimal helpers (T005)', () => {
  it('formats canonical strings matching the Python oracle decimal_text', () => {
    expect(decimalToString(d('2.00'))).toBe('2');
    expect(decimalToString(d('0.500'))).toBe('0.5');
    expect(decimalToString(d('1.20'))).toBe('1.2');
    expect(decimalToString(d('100'))).toBe('100');
    expect(decimalToString(d('0'))).toBe('0');
    expect(decimalToString(d('-0'))).toBe('0');
    expect(decimalToString(d('0.9803921568627450980392156863'))).toBe('0.9803921568627450980392156863');
    expect(decimalToString(d('0.00000001'))).toBe('0.00000001');
    expect(decimalToString(d('2000000'))).toBe('2000000');
    expect(decimalToString(d('-12.340'))).toBe('-12.34');
  });

  it('uses 28 significant digits like the oracle context', () => {
    expect(decimalToString(d('1').div(d('3')))).toBe('0.3333333333333333333333333333');
    expect(decimalToString(d('2').div(d('3')))).toBe('0.6666666666666666666666666667');
  });

  it('converts bigint exactly', () => {
    expect(decimalToString(decimalFromBigInt(2000000n))).toBe('2000000');
    expect(decimalToString(decimalFromBigInt(0n))).toBe('0');
    expect(decimalToString(decimalFromBigInt(12345678901234567890n))).toBe('12345678901234567890');
  });

  it('computes medians for odd, even, single, and empty inputs', () => {
    expect(decimalToString(medianDecimal([d('3'), d('1'), d('2')])!)).toBe('2');
    expect(decimalToString(medianDecimal([d('1'), d('2'), d('3'), d('4')])!)).toBe('2.5');
    expect(decimalToString(medianDecimal([d('7')])!)).toBe('7');
    expect(decimalToString(medianDecimal([d('1000000'), d('1000001')])!)).toBe('1000000.5');
    expect(medianDecimal([])).toBeUndefined();
  });

  it('computes absolute and relative residuals without binary floats', () => {
    expect(decimalToString(absoluteResidual(d('0.958'), d('0.988')))).toBe('0.03');
    expect(decimalToString(relativeResidual(d('110'), d('100')))).toBe('0.1');
    expect(decimalToString(relativeResidual(d('90'), d('100')))).toBe('0.1');
    expect(decimalToString(relativeResidual(d('0'), d('0')))).toBe('0');
    expect(relativeResidual(d('5'), d('0')).isFinite()).toBe(false);
  });

  it('marks tolerance support inclusively at the boundary', () => {
    expect(withinRelativeTolerance(d('108'), d('100'), 8)).toBe(true);
    expect(withinRelativeTolerance(d('92'), d('100'), 8)).toBe(true);
    expect(withinRelativeTolerance(d('108.01'), d('100'), 8)).toBe(false);
    expect(withinRelativeTolerance(d('100.1'), d('100'), 0.1)).toBe(true);
    expect(withinRelativeTolerance(d('100.11'), d('100'), 0.1)).toBe(false);
    expect(withinRelativeTolerance(d('100'), d('100'), 0)).toBe(true);
    expect(withinRelativeTolerance(d('100.0001'), d('100'), 0)).toBe(false);
  });

  it('computes log residuals for candidate matching', () => {
    expect(decimalToString(logResidual(d('2'), d('2')))).toBe('0');
    expect(logResidual(d('4'), d('2')).eq(logResidual(d('2'), d('4')))).toBe(true);
    expect(logResidual(d('2.1'), d('2')).lt(logResidual(d('3'), d('2')))).toBe(true);
    expect(logResidual(d('0'), d('2')).isFinite()).toBe(false);
    expect(logResidual(d('2'), d('-1')).isFinite()).toBe(false);
  });

  it('guards division by zero and sums decimals', () => {
    expect(ratioOrUndefined(d('1'), d('0'))).toBeUndefined();
    expect(decimalToString(ratioOrUndefined(d('1'), d('4'))!)).toBe('0.25');
    expect(decimalToString(sumDecimals([d('0.1'), d('0.2')]))).toBe('0.3');
    expect(decimalToString(sumDecimals([]))).toBe('0');
  });
});
