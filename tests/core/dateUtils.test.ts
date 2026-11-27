import { describe, it, expect } from 'vitest';
import {
  addDays,
  formatISODate,
  getDayRowIndex,
  getDaysDifference,
  getUTCDayOfWeek,
  isLeapYear,
  parseISODate,
  resolveDateRange,
  toUTCDate,
} from '../../src/core/dateUtils';

describe('dateUtils', () => {
  describe('parseISODate', () => {
    it('correctly parses valid YYYY-MM-DD', () => {
      expect(parseISODate('2026-11-16')).toEqual({ year: 2026, month: 11, day: 16 });
      expect(parseISODate('2024-02-29')).toEqual({ year: 2024, month: 2, day: 29 }); // Leap year
      expect(parseISODate('2026-02-28')).toEqual({ year: 2026, month: 2, day: 28 });
      expect(parseISODate('2026-12-31')).toEqual({ year: 2026, month: 12, day: 31 });
    });

    it('returns null for invalid date formats and impossible calendar dates', () => {
      expect(parseISODate('invalid-date')).toBeNull();
      expect(parseISODate('2026-13-01')).toBeNull(); // month > 12
      expect(parseISODate('2026-00-01')).toBeNull(); // month 0
      expect(parseISODate('2026-05-32')).toBeNull(); // day > 31

      // Calendar dates that must be rejected without silent rollover
      expect(parseISODate('2026-02-29')).toBeNull(); // 2026 is non-leap
      expect(parseISODate('2026-02-30')).toBeNull(); // Impossible date
      expect(parseISODate('2026-04-31')).toBeNull(); // April has only 30 days
      expect(parseISODate('2026-06-31')).toBeNull(); // June has 30 days
      expect(parseISODate('2026-09-31')).toBeNull(); // September has 30 days
      expect(parseISODate('2026-11-31')).toBeNull(); // November has 30 days
    });

    it('supports surrounding whitespace and ISO timestamp prefixes', () => {
      expect(parseISODate('  2026-05-15  ')).toEqual({ year: 2026, month: 5, day: 15 });
      expect(parseISODate('2026-05-15T14:30:00.000Z')).toEqual({ year: 2026, month: 5, day: 15 });
    });
  });

  describe('toUTCDate and formatISODate', () => {
    it('normalizes string to UTC midnight and formats back to YYYY-MM-DD', () => {
      const date = toUTCDate('2026-04-15');
      expect(date.getUTCHours()).toBe(0);
      expect(date.getUTCMinutes()).toBe(0);
      expect(formatISODate(date)).toBe('2026-04-15');
    });

    it('correctly handles required audit verification dates', () => {
      expect(formatISODate(toUTCDate('2026-02-28'))).toBe('2026-02-28');
      expect(formatISODate(toUTCDate('2024-02-29'))).toBe('2024-02-29'); // Leap year
      expect(formatISODate(toUTCDate('2026-12-31'))).toBe('2026-12-31');

      // Whitespace and timestamp support
      expect(formatISODate(toUTCDate('  2026-05-15  '))).toBe('2026-05-15');
      expect(formatISODate(toUTCDate('2026-05-15T14:30:00.000Z'))).toBe('2026-05-15');
    });

    it('throws errors for impossible calendar dates without silent rollover', () => {
      // Must not silently become 2026-03-01
      expect(() => toUTCDate('2026-02-29')).toThrowError(/Invalid date string provided: "2026-02-29"/);

      // Must not silently become 2026-03-02
      expect(() => toUTCDate('2026-02-30')).toThrowError(/Invalid date string provided: "2026-02-30"/);

      // Must not silently become 2026-05-01
      expect(() => toUTCDate('2026-04-31')).toThrowError(/Invalid date string provided: "2026-04-31"/);

      // Month out of range
      expect(() => toUTCDate('2026-13-01')).toThrowError(/Invalid date string provided: "2026-13-01"/);
    });

    it('normalizes Date instance to UTC midnight', () => {
      const input = new Date('2026-12-31T18:45:00Z');
      const normalized = toUTCDate(input);
      expect(formatISODate(normalized)).toBe('2026-12-31');
    });

    it('throws error for invalid date inputs', () => {
      expect(() => toUTCDate('not-a-date')).toThrow();
      expect(() => toUTCDate(new Date('invalid'))).toThrow();
    });
  });

  describe('addDays and getDaysDifference', () => {
    it('accurately adds days across month and year boundaries', () => {
      const dec31 = toUTCDate('2025-12-31');
      const jan1 = addDays(dec31, 1);
      expect(formatISODate(jan1)).toBe('2026-01-01');

      const feb28 = toUTCDate('2024-02-28'); // 2024 is leap year
      const feb29 = addDays(feb28, 1);
      expect(formatISODate(feb29)).toBe('2024-02-29');
      const mar1 = addDays(feb29, 1);
      expect(formatISODate(mar1)).toBe('2024-03-01');
    });

    it('calculates integer difference in days', () => {
      const start = toUTCDate('2026-01-01');
      const end = toUTCDate('2026-01-31');
      expect(getDaysDifference(start, end)).toBe(30);
    });
  });

  describe('isLeapYear', () => {
    it('accurately identifies leap and non-leap years', () => {
      expect(isLeapYear(2024)).toBe(true);
      expect(isLeapYear(2000)).toBe(true);
      expect(isLeapYear(2026)).toBe(false);
      expect(isLeapYear(1900)).toBe(false);
    });
  });

  describe('getDayRowIndex and getUTCDayOfWeek', () => {
    it('handles weekStart 0 (Sunday) and weekStart 1 (Monday)', () => {
      const sunday = toUTCDate('2026-11-15'); // Sunday
      const monday = toUTCDate('2026-11-16'); // Monday

      expect(getUTCDayOfWeek(sunday)).toBe(0);
      expect(getUTCDayOfWeek(monday)).toBe(1);

      // Sunday as week start (0)
      expect(getDayRowIndex(0, 0)).toBe(0); // Sunday is row 0
      expect(getDayRowIndex(1, 0)).toBe(1); // Monday is row 1

      // Monday as week start (1)
      expect(getDayRowIndex(1, 1)).toBe(0); // Monday is row 0
      expect(getDayRowIndex(0, 1)).toBe(6); // Sunday is row 6
    });
  });

  describe('resolveDateRange', () => {
    it('handles year shortcut 2026', () => {
      const res = resolveDateRange({ year: 2026, weekStart: 0 });
      expect(formatISODate(res.start)).toBe('2026-01-01');
      expect(formatISODate(res.end)).toBe('2026-12-31');

      // 2026-01-01 was Thursday, so alignedStart should backtrack to Sunday 2025-12-28
      expect(formatISODate(res.alignedStart)).toBe('2025-12-28');
      // 2026-12-31 was Thursday, so alignedEnd should extend forward to Saturday 2027-01-02
      expect(formatISODate(res.alignedEnd)).toBe('2027-01-02');
    });

    it('swaps inverted start and end dates gracefully', () => {
      const res = resolveDateRange({
        startDate: '2026-06-30',
        endDate: '2026-01-01',
      });
      expect(formatISODate(res.start)).toBe('2026-01-01');
      expect(formatISODate(res.end)).toBe('2026-06-30');
    });
  });
});
