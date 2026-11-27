import type { ActivityLevel, ActivityRecord, ThresholdFunction, ThresholdStrategy } from '../types';
import { DEFAULT_THRESHOLDS } from '../constants';

/**
 * Sanitizes input count into a clean non-negative integer.
 */
export function sanitizeCount(count: unknown): number {
  if (typeof count !== 'number' || isNaN(count) || !isFinite(count)) {
    return 0;
  }
  return Math.max(0, Math.floor(count));
}

/**
 * Calculates level (0-4) based on explicit array cutoffs.
 * Example cutoffs: [1, 3, 6, 10]
 * count = 0 -> 0
 * count in [1, 2] -> 1
 * count in [3, 5] -> 2
 * count in [6, 9] -> 3
 * count >= 10 -> 4
 */
export function calculateFromCutoffs(count: number, cutoffs: number[]): ActivityLevel {
  if (count <= 0) return 0;

  // Ensure cutoffs are sorted ascending
  const sorted = [...cutoffs].sort((a, b) => a - b);

  for (let i = sorted.length - 1; i >= 0; i--) {
    if (count >= sorted[i]) {
      return (i + 1) as ActivityLevel;
    }
  }

  return 0;
}

/**
 * Calculates quartiles (25th, 50th, 75th percentiles) from non-zero counts.
 * Returns strictly increasing cutoffs [q1, q2, q3] where:
 * - q1 marks the beginning of Level 2 (strictly greater than counts[0])
 * - q2 marks the beginning of Level 3 (strictly greater than q1)
 * - q3 marks the beginning of Level 4 (strictly greater than q2)
 *
 * This ensures that when cutoffs [1, q1, q2, q3] are applied, Level 1 is never skipped.
 */
export function calculateQuartiles(sortedNonZeroCounts: number[]): [number, number, number] {
  const len = sortedNonZeroCounts.length;
  if (len === 0) return [1, 2, 3];

  const minCount = sortedNonZeroCounts[0];

  const i1 = Math.max(1, Math.floor(len * 0.25));
  const i2 = Math.max(i1, Math.floor(len * 0.5));
  const i3 = Math.max(i2, Math.floor(len * 0.75));

  let q1 = sortedNonZeroCounts[Math.min(len - 1, i1)];
  let q2 = sortedNonZeroCounts[Math.min(len - 1, i2)];
  let q3 = sortedNonZeroCounts[Math.min(len - 1, i3)];

  // Ensure strict monotonicity so duplicate values never cause level skipping
  if (q1 <= minCount) {
    q1 = minCount + 1;
  }
  if (q2 <= q1) {
    q2 = q1 + 1;
  }
  if (q3 <= q2) {
    q3 = q2 + 1;
  }

  return [q1, q2, q3];
}

/**
 * Pre-computes an intensity resolution function for the given dataset and threshold rules.
 * This ensures O(1) performance during grid generation without recalculating quartiles repeatedly.
 */
export function createIntensityResolver(
  data: ActivityRecord[],
  thresholds: ThresholdStrategy | ThresholdFunction = DEFAULT_THRESHOLDS
): (count: number) => ActivityLevel {
  // If user passed a custom calculation callback
  if (typeof thresholds === 'function') {
    let max = 0;
    for (let i = 0; i < data.length; i++) {
      const c = sanitizeCount(data[i].count);
      if (c > max) max = c;
    }
    return (count: number) => {
      const sanitized = sanitizeCount(count);
      return thresholds(sanitized, max);
    };
  }

  // If explicit array of numbers
  if (Array.isArray(thresholds)) {
    const cutoffs = thresholds.length > 0 ? thresholds : DEFAULT_THRESHOLDS;
    return (count: number) => calculateFromCutoffs(sanitizeCount(count), cutoffs);
  }

  // Linear strategy based on maxCount
  if (thresholds === 'linear') {
    let max = 0;
    for (let i = 0; i < data.length; i++) {
      const c = sanitizeCount(data[i].count);
      if (c > max) max = c;
    }

    if (max <= 0) {
      return (count: number) => (sanitizeCount(count) > 0 ? 1 : 0);
    }

    const step = max / 4;
    return (count: number) => {
      const sanitized = sanitizeCount(count);
      if (sanitized <= 0) return 0;
      if (sanitized <= step) return 1;
      if (sanitized <= step * 2) return 2;
      if (sanitized <= step * 3) return 3;
      return 4;
    };
  }

  // Quartile strategy based on distribution of non-zero activities
  if (thresholds === 'quartile') {
    const nonZeroCounts: number[] = [];
    for (let i = 0; i < data.length; i++) {
      const c = sanitizeCount(data[i].count);
      if (c > 0) nonZeroCounts.push(c);
    }
    nonZeroCounts.sort((a, b) => a - b);

    if (nonZeroCounts.length === 0) {
      return (count: number) => (sanitizeCount(count) > 0 ? 1 : 0);
    }

    const [q1, q2, q3] = calculateQuartiles(nonZeroCounts);
    const cutoffs = [1, q1, q2, q3];

    return (count: number) => calculateFromCutoffs(sanitizeCount(count), cutoffs);
  }

  // Fallback to default explicit thresholds
  return (count: number) => calculateFromCutoffs(sanitizeCount(count), DEFAULT_THRESHOLDS);
}
