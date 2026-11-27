import { describe, it, expect } from 'vitest';
import { generateCalendar } from '../../src/core/generateCalendar';

describe('generateCalendar', () => {
  it('generates a full year calendar for 2026', () => {
    const calendar = generateCalendar({
      year: 2026,
      weekStart: 0,
      data: [
        { date: '2026-01-01', count: 5 },
        { date: '2026-11-16', count: 12 },
      ],
    });

    expect(calendar.startDate).toBe('2026-01-01');
    expect(calendar.endDate).toBe('2026-12-31');
    expect(calendar.weeks.length).toBeGreaterThanOrEqual(52);
    expect(calendar.totalActivities).toBe(17);
    expect(calendar.maxDailyCount).toBe(12);

    // Each week column must have exactly 7 days
    for (const week of calendar.weeks) {
      expect(week.days.length).toBe(7);
    }

    // Verify month labels were generated
    expect(calendar.monthLabels.length).toBeGreaterThan(0);
    expect(calendar.monthLabels[0].label).toBe('Jan');

    // Verify weekday labels
    expect(calendar.weekdayLabels.length).toBe(7);
    expect(calendar.weekdayLabels[1].label).toBe('Mon');
    expect(calendar.weekdayLabels[1].visible).toBe(true);
    expect(calendar.weekdayLabels[0].visible).toBe(false); // Sun hidden by default
  });

  it('aggregates duplicate date counts correctly and uses aggregated totals for intensity', () => {
    let capturedCallbackMax = 0;
    const calendar = generateCalendar({
      startDate: '2026-05-01',
      endDate: '2026-05-31',
      thresholds: (count, max) => {
        capturedCallbackMax = max;
        return count >= 15 ? 4 : 1;
      },
      data: [
        { date: '2026-05-01', count: 10, metadata: { source: 'github', branch: 'main' } },
        { date: '2026-05-01', count: 10, metadata: { author: 'anil' } }, // Duplicate date! Sum = 20
        { date: '2026-05-02', count: 5 },
      ],
    });

    // Aggregated totals
    expect(calendar.totalActivities).toBe(25);
    expect(calendar.maxDailyCount).toBe(20);
    expect(capturedCallbackMax).toBe(20);

    // Locate the specific days
    const allDays = calendar.weeks.flatMap((w) => w.days);
    const day1 = allDays.find((d) => d.date === '2026-05-01');
    const day2 = allDays.find((d) => d.date === '2026-05-02');

    expect(day1).toBeDefined();
    expect(day1?.count).toBe(20);
    expect(day1?.level).toBe(4);
    // Preserves merged metadata
    expect(day1?.metadata).toEqual({ source: 'github', branch: 'main', author: 'anil' });

    expect(day2).toBeDefined();
    expect(day2?.count).toBe(5);
    expect(day2?.level).toBe(1);
  });

  it('excludes out-of-range records from the intensity distribution', () => {
    const calendar = generateCalendar({
      year: 2026,
      thresholds: 'linear',
      data: [
        { date: '2020-01-01', count: 1000 }, // Out-of-range historical outlier
        { date: '2026-05-01', count: 10 },
        { date: '2026-05-02', count: 8 },
      ],
    });

    // The historical 2020 record must not pollute 2026 maxDailyCount or totalActivities
    expect(calendar.totalActivities).toBe(18);
    expect(calendar.maxDailyCount).toBe(10);

    const allDays = calendar.weeks.flatMap((w) => w.days);
    const day1 = allDays.find((d) => d.date === '2026-05-01');
    expect(day1?.count).toBe(10);
    // Since 10 is the max within 2026, linear strategy must assign Level 4
    expect(day1?.level).toBe(4);
  });

  it('handles duplicate records with zero counts and multiple duplicates', () => {
    const calendar = generateCalendar({
      startDate: '2026-06-01',
      endDate: '2026-06-07',
      data: [
        { date: '2026-06-01', count: 0 },
        { date: '2026-06-01', count: 0 },
        { date: '2026-06-02', count: 1 },
        { date: '2026-06-02', count: 2 },
        { date: '2026-06-02', count: 3 }, // 3 duplicates = 6
      ],
    });

    const allDays = calendar.weeks.flatMap((w) => w.days);
    const day1 = allDays.find((d) => d.date === '2026-06-01');
    const day2 = allDays.find((d) => d.date === '2026-06-02');

    expect(day1?.count).toBe(0);
    expect(day1?.level).toBe(0);

    expect(day2?.count).toBe(6);
    expect(day2?.level).toBeGreaterThanOrEqual(1);
    expect(calendar.totalActivities).toBe(6);
    expect(calendar.maxDailyCount).toBe(6);
  });

  it('handles boundary conditions: records on start/end and immediately outside boundaries', () => {
    const calendar = generateCalendar({
      startDate: '2026-07-01',
      endDate: '2026-07-10',
      data: [
        { date: '2026-06-30', count: 50 }, // Immediately before start boundary -> excluded
        { date: '2026-07-01', count: 10 }, // Exactly on start boundary -> included
        { date: '2026-07-10', count: 20 }, // Exactly on end boundary -> included
        { date: '2026-07-11', count: 60 }, // Immediately after end boundary -> excluded
      ],
    });

    expect(calendar.totalActivities).toBe(30);
    expect(calendar.maxDailyCount).toBe(20);

    const allDays = calendar.weeks.flatMap((w) => w.days);
    const startDay = allDays.find((d) => d.date === '2026-07-01');
    const endDay = allDays.find((d) => d.date === '2026-07-10');

    expect(startDay?.count).toBe(10);
    expect(startDay?.isInRange).toBe(true);

    expect(endDay?.count).toBe(20);
    expect(endDay?.isInRange).toBe(true);
  });

  it('correctly calculates quartile strategy on aggregated in-range records', () => {
    const calendar = generateCalendar({
      startDate: '2026-08-01',
      endDate: '2026-08-10',
      thresholds: 'quartile',
      data: [
        // Two duplicate records that sum to 10
        { date: '2026-08-01', count: 5 },
        { date: '2026-08-01', count: 5 },
        { date: '2026-08-02', count: 2 },
        { date: '2026-08-03', count: 1 },
        { date: '2026-08-04', count: 20 },
      ],
    });

    const allDays = calendar.weeks.flatMap((w) => w.days);
    const day1 = allDays.find((d) => d.date === '2026-08-01');
    const day2 = allDays.find((d) => d.date === '2026-08-02');
    const day3 = allDays.find((d) => d.date === '2026-08-03');
    const day4 = allDays.find((d) => d.date === '2026-08-04');

    expect(day3?.count).toBe(1);
    expect(day3?.level).toBe(1); // Min non-zero count gets Level 1

    expect(day2?.count).toBe(2);
    expect(day2?.level).toBe(2);

    expect(day1?.count).toBe(10); // Aggregated to 10
    expect(day1?.level).toBe(3);

    expect(day4?.count).toBe(20);
    expect(day4?.level).toBe(4);
  });

  it('handles empty data gracefully without errors', () => {
    const calendar = generateCalendar({
      startDate: '2026-01-01',
      endDate: '2026-01-14',
      data: [],
    });

    expect(calendar.totalActivities).toBe(0);
    expect(calendar.maxDailyCount).toBe(0);
    expect(calendar.weeks.length).toBe(3);

    for (const week of calendar.weeks) {
      for (const day of week.days) {
        expect(day.count).toBe(0);
        expect(day.level).toBe(0);
      }
    }
  });

  it('marks out-of-range padding days with isInRange: false and level: 0', () => {
    // 2026-01-01 was Thursday, so Sunday-Wednesday of that week are out-of-range padding
    const calendar = generateCalendar({
      startDate: '2026-01-01',
      endDate: '2026-01-10',
      weekStart: 0,
    });

    const firstWeek = calendar.weeks[0];
    // Sunday 2025-12-28
    expect(firstWeek.days[0].isInRange).toBe(false);
    expect(firstWeek.days[0].level).toBe(0);

    // Thursday 2026-01-01
    const jan1 = firstWeek.days.find((d) => d.date === '2026-01-01');
    expect(jan1?.isInRange).toBe(true);
  });

  it('supports custom monthLabels and weekdayLabels formatters', () => {
    const calendar = generateCalendar({
      year: 2026,
      monthLabels: (m) => `M${m + 1}`,
      weekdayLabels: (d) => `D${d}`,
    });

    expect(calendar.monthLabels[0].label).toBe('M1');
    expect(calendar.weekdayLabels[0].label).toBe('D0');
  });
});
