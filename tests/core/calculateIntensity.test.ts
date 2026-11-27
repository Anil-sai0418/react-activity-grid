import { describe, it, expect } from 'vitest';
import {
  calculateFromCutoffs,
  calculateQuartiles,
  createIntensityResolver,
  sanitizeCount,
} from '../../src/core/calculateIntensity';

describe('calculateIntensity', () => {
  describe('sanitizeCount', () => {
    it('returns 0 for negative, undefined, null, or NaN inputs', () => {
      expect(sanitizeCount(-5)).toBe(0);
      expect(sanitizeCount(undefined)).toBe(0);
      expect(sanitizeCount(null)).toBe(0);
      expect(sanitizeCount(NaN)).toBe(0);
      expect(sanitizeCount(Infinity)).toBe(0);
    });

    it('floors floating numbers to positive integers', () => {
      expect(sanitizeCount(4.7)).toBe(4);
      expect(sanitizeCount(10.0)).toBe(10);
    });
  });

  describe('calculateFromCutoffs', () => {
    const cutoffs = [1, 3, 6, 10];

    it('returns level 0 for count 0 or negative', () => {
      expect(calculateFromCutoffs(0, cutoffs)).toBe(0);
      expect(calculateFromCutoffs(-1, cutoffs)).toBe(0);
    });

    it('returns correct levels across boundaries', () => {
      expect(calculateFromCutoffs(1, cutoffs)).toBe(1);
      expect(calculateFromCutoffs(2, cutoffs)).toBe(1);
      expect(calculateFromCutoffs(3, cutoffs)).toBe(2);
      expect(calculateFromCutoffs(5, cutoffs)).toBe(2);
      expect(calculateFromCutoffs(6, cutoffs)).toBe(3);
      expect(calculateFromCutoffs(9, cutoffs)).toBe(3);
      expect(calculateFromCutoffs(10, cutoffs)).toBe(4);
      expect(calculateFromCutoffs(100, cutoffs)).toBe(4);
    });
  });

  describe('calculateQuartiles', () => {
    it('calculates quartiles from non-zero array', () => {
      const counts = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const [q1, q2, q3] = calculateQuartiles(counts);
      expect(q1).toBeGreaterThanOrEqual(1);
      expect(q2).toBeGreaterThanOrEqual(q1);
      expect(q3).toBeGreaterThanOrEqual(q2);
    });

    it('handles empty non-zero array gracefully', () => {
      expect(calculateQuartiles([])).toEqual([1, 2, 3]);
    });

    it('ensures strict monotonicity and valid boundaries for required datasets', () => {
      // [1, 1, 1, 1]
      const qIdentical = calculateQuartiles([1, 1, 1, 1]);
      expect(qIdentical[0]).toBeGreaterThan(1);
      expect(qIdentical[1]).toBeGreaterThan(qIdentical[0]);
      expect(qIdentical[2]).toBeGreaterThan(qIdentical[1]);

      // [1, 2, 5, 10]
      expect(calculateQuartiles([1, 2, 5, 10])).toEqual([2, 5, 10]);

      // [1, 1, 2, 2]
      const qPairs = calculateQuartiles([1, 1, 2, 2]);
      expect(qPairs[0]).toBe(2);
      expect(qPairs[1]).toBeGreaterThan(qPairs[0]);
      expect(qPairs[2]).toBeGreaterThan(qPairs[1]);

      // [5, 10, 20, 50]
      expect(calculateQuartiles([5, 10, 20, 50])).toEqual([10, 20, 50]);

      // Single item datasets
      expect(calculateQuartiles([1])).toEqual([2, 3, 4]);
      expect(calculateQuartiles([10])).toEqual([11, 12, 13]);
    });
  });

  describe('createIntensityResolver strategies', () => {
    it('resolves explicit custom thresholds', () => {
      const resolver = createIntensityResolver([], [2, 5, 10, 20]);
      expect(resolver(0)).toBe(0);
      expect(resolver(1)).toBe(0);
      expect(resolver(2)).toBe(1);
      expect(resolver(5)).toBe(2);
      expect(resolver(10)).toBe(3);
      expect(resolver(25)).toBe(4);
    });

    it('resolves linear strategy', () => {
      const data = [{ date: '2026-01-01', count: 100 }];
      const resolver = createIntensityResolver(data, 'linear');
      expect(resolver(0)).toBe(0);
      expect(resolver(20)).toBe(1);
      expect(resolver(40)).toBe(2);
      expect(resolver(70)).toBe(3);
      expect(resolver(95)).toBe(4);
    });

    it('resolves quartile strategy for standard distribution [1, 2, 5, 10] without skipping Level 1', () => {
      const data = [
        { date: '2026-01-01', count: 1 },
        { date: '2026-01-02', count: 2 },
        { date: '2026-01-03', count: 5 },
        { date: '2026-01-04', count: 10 },
      ];
      const resolver = createIntensityResolver(data, 'quartile');

      // Zero activity must remain Level 0
      expect(resolver(0)).toBe(0);

      // Verify each value maps to its exact quartile level without skipping Level 1
      expect(resolver(1)).toBe(1); // Regression: previously skipped to Level 2
      expect(resolver(2)).toBe(2);
      expect(resolver(5)).toBe(3);
      expect(resolver(10)).toBe(4);

      // Values between thresholds
      expect(resolver(3)).toBe(2);
      expect(resolver(4)).toBe(2);
      expect(resolver(6)).toBe(3);
      expect(resolver(9)).toBe(3);
      expect(resolver(50)).toBe(4);
    });

    it('resolves quartile strategy for identical counts [1, 1, 1, 1]', () => {
      const data = [
        { date: '2026-01-01', count: 1 },
        { date: '2026-01-02', count: 1 },
        { date: '2026-01-03', count: 1 },
        { date: '2026-01-04', count: 1 },
      ];
      const resolver = createIntensityResolver(data, 'quartile');
      expect(resolver(0)).toBe(0);
      expect(resolver(1)).toBe(1);
    });

    it('resolves quartile strategy for paired counts [1, 1, 2, 2]', () => {
      const data = [
        { date: '2026-01-01', count: 1 },
        { date: '2026-01-02', count: 1 },
        { date: '2026-01-03', count: 2 },
        { date: '2026-01-04', count: 2 },
      ];
      const resolver = createIntensityResolver(data, 'quartile');
      expect(resolver(0)).toBe(0);
      expect(resolver(1)).toBe(1);
      expect(resolver(2)).toBe(2);
    });

    it('resolves quartile strategy across exact boundaries for [5, 10, 20, 50]', () => {
      const data = [
        { date: '2026-01-01', count: 5 },
        { date: '2026-01-02', count: 10 },
        { date: '2026-01-03', count: 20 },
        { date: '2026-01-04', count: 50 },
      ];
      const resolver = createIntensityResolver(data, 'quartile');

      // Zero is Level 0
      expect(resolver(0)).toBe(0);

      // Positive count below minimum dataset value is Level 1
      expect(resolver(1)).toBe(1);
      expect(resolver(4)).toBe(1);

      // Value exactly equal to minimum dataset value
      expect(resolver(5)).toBe(1);

      // Values immediately below and above threshold 10
      expect(resolver(9)).toBe(1);
      expect(resolver(10)).toBe(2);
      expect(resolver(11)).toBe(2);

      // Values immediately below and above threshold 20
      expect(resolver(19)).toBe(2);
      expect(resolver(20)).toBe(3);
      expect(resolver(21)).toBe(3);

      // Values immediately below and above threshold 50
      expect(resolver(49)).toBe(3);
      expect(resolver(50)).toBe(4);
      expect(resolver(51)).toBe(4);
    });

    it('resolves quartile strategy for single non-zero record and empty data', () => {
      const singleResolver = createIntensityResolver([{ date: '2026-01-01', count: 10 }], 'quartile');
      expect(singleResolver(0)).toBe(0);
      expect(singleResolver(10)).toBe(1); // Maps to Level 1
      expect(singleResolver(11)).toBe(2);

      const emptyResolver = createIntensityResolver([], 'quartile');
      expect(emptyResolver(0)).toBe(0);
      expect(emptyResolver(1)).toBe(1);
      expect(emptyResolver(100)).toBe(1);
    });

    it('resolves custom function strategy', () => {
      const resolver = createIntensityResolver([], (count, _max) => (count > 5 ? 4 : 1));
      expect(resolver(2)).toBe(1);
      expect(resolver(10)).toBe(4);
    });
  });
});
