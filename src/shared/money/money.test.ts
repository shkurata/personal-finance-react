import { describe, expect, it } from 'vitest';
import { convertEurosToCents } from './money';

describe('Money util', () => {
  describe('convertEurosToCents', () => {
    it('should convert numeric float numbers to decimals', () => {
      expect(convertEurosToCents(0.29)).toEqual(29);
    });

    it('should round the values', () => {
      expect(convertEurosToCents(10.005)).toEqual(1001);
    });

    it.each([
      [0, 0],
      [1, 100],
      [-1, -100],
      [75, 7_500],
      [-75, -7_500],
      [0.01, 1],
      [-0.01, -1],
      [0.29, 29],
      [-0.29, -29],
      [3814.25, 381_425],
      [-1700.5, -170_050],
    ])('converts %s euros to %s cents', (euros, expected) => {
      expect(convertEurosToCents(euros)).toBe(expected);
    });

    it.each([Number.NaN, Infinity, -Infinity])(
      'rejects non-finite amount %s',
      (amount) => {
        expect(() => convertEurosToCents(amount)).toThrow(
          'Amount must be finite',
        );
      },
    );
  });
});
