import type {
  ActivityDay,
  ActivityRecord,
  ActivityWeek,
  CalendarGrid,
  MonthLabel,
  ThresholdFunction,
  ThresholdStrategy,
  WeekdayLabel,
} from '../types';
import {
  DEFAULT_MONTH_LABELS,
  DEFAULT_VISIBLE_WEEKDAYS,
  DEFAULT_WEEKDAY_LABELS,
} from '../constants';
import {
  addDays,
  formatISODate,
  getUTCDayOfWeek,
  resolveDateRange,
  toUTCDate,
} from './dateUtils';
import { createIntensityResolver, sanitizeCount } from './calculateIntensity';

export interface GenerateCalendarOptions {
  data?: ActivityRecord[];
  startDate?: string | Date;
  endDate?: string | Date;
  year?: number;
  weekStart?: 0 | 1;
  thresholds?: ThresholdStrategy | ThresholdFunction;
  monthLabels?: string[] | ((monthIndex: number) => string);
  weekdayLabels?: string[] | ((dayIndex: number) => string);
  isWeekdayVisible?: (dayIndex: number) => boolean;
}

/**
 * Generates the complete calendar matrix and positioning metadata.
 * Pure function: zero DOM dependencies and 100% deterministic.
 */
export function generateCalendar(options: GenerateCalendarOptions = {}): CalendarGrid {
  const {
    data = [],
    startDate,
    endDate,
    year,
    weekStart = 0,
    thresholds,
    monthLabels: customMonthLabels,
    weekdayLabels: customWeekdayLabels,
    isWeekdayVisible,
  } = options;

  // 1. Resolve normalized and aligned date boundaries
  const { start, end, alignedStart, alignedEnd } = resolveDateRange({
    startDate,
    endDate,
    year,
    weekStart,
  });

  const startIso = formatISODate(start);
  const endIso = formatISODate(end);

  // 2. Index consumer activity records by date (aggregating duplicates)
  const activityMap = new Map<string, { count: number; metadata?: Record<string, unknown> }>();
  let totalActivities = 0;
  let maxDailyCount = 0;

  for (let i = 0; i < data.length; i++) {
    const item = data[i];
    if (!item || !item.date) continue;

    try {
      const normalizedDate = formatISODate(toUTCDate(item.date));
      const count = sanitizeCount(item.count);

      const existing = activityMap.get(normalizedDate);
      if (existing) {
        existing.count += count;
        if (item.metadata) {
          existing.metadata = { ...existing.metadata, ...item.metadata };
        }
      } else {
        activityMap.set(normalizedDate, { count, metadata: item.metadata });
      }
    } catch {
      // Ignore invalid date inputs gracefully
    }
  }

  // 3. Extract in-range aggregated daily records for intensity calculation
  const inRangeAggregatedData: ActivityRecord[] = [];
  for (const [dateStr, record] of activityMap.entries()) {
    if (dateStr >= startIso && dateStr <= endIso) {
      inRangeAggregatedData.push({
        date: dateStr,
        count: record.count,
        metadata: record.metadata,
      });
    }
  }

  // 4. Create level resolver using in-range aggregated daily records
  const resolveIntensity = createIntensityResolver(inRangeAggregatedData, thresholds);

  // 5. Generate week columns and days
  const weeks: ActivityWeek[] = [];
  let currentCursor = alignedStart;
  let currentWeekDays: ActivityDay[] = [];
  let weekIndex = 0;

  while (currentCursor.getTime() <= alignedEnd.getTime()) {
    const currentIso = formatISODate(currentCursor);
    const dayOfWeek = getUTCDayOfWeek(currentCursor);
    const isInRange = currentCursor.getTime() >= start.getTime() && currentCursor.getTime() <= end.getTime();

    const record = activityMap.get(currentIso);
    const count = isInRange && record ? record.count : 0;
    const metadata = isInRange && record ? record.metadata : undefined;

    if (isInRange) {
      totalActivities += count;
      if (count > maxDailyCount) {
        maxDailyCount = count;
      }
    }

    const level = isInRange ? resolveIntensity(count) : 0;

    currentWeekDays.push({
      date: currentIso,
      count,
      level,
      dayOfWeek,
      isInRange,
      metadata,
    });

    if (currentWeekDays.length === 7) {
      weeks.push({
        weekIndex,
        days: currentWeekDays,
      });
      weekIndex++;
      currentWeekDays = [];
    }

    currentCursor = addDays(currentCursor, 1);
  }

  // 6. Compute Month Labels positioning
  const monthLabels: MonthLabel[] = [];
  let lastLabeledWeek = -3; // Ensures at least 2 empty columns between month labels

  for (let w = 0; w < weeks.length; w++) {
    const week = weeks[w];
    // Find the first day in this week that is in range
    const firstDay = week.days.find((d) => d.isInRange) || week.days[0];
    const month = parseInt(firstDay.date.slice(5, 7), 10) - 1; // 0-indexed month
    const dayOfMonth = parseInt(firstDay.date.slice(8, 10), 10);

    // If day is within the first 14 days of the month and we haven't placed a label recently
    const isBeginningOfMonth = dayOfMonth <= 7;
    const isNewMonthFromPrev = w === 0 || parseInt(weeks[w - 1].days[0].date.slice(5, 7), 10) - 1 !== month;

    if (isNewMonthFromPrev && (isBeginningOfMonth || w === 0)) {
      if (w - lastLabeledWeek >= 2) {
        let labelText: string;
        if (typeof customMonthLabels === 'function') {
          labelText = customMonthLabels(month);
        } else if (Array.isArray(customMonthLabels) && customMonthLabels[month]) {
          labelText = customMonthLabels[month];
        } else {
          labelText = DEFAULT_MONTH_LABELS[month] || '';
        }

        monthLabels.push({
          label: labelText,
          month,
          weekIndex: w,
          colSpan: 1,
        });
        lastLabeledWeek = w;
      }
    }
  }

  // 7. Compute Weekday Row Labels
  const weekdayLabels: WeekdayLabel[] = [];
  for (let row = 0; row < 7; row++) {
    const dayIndex = (weekStart + row) % 7;

    let labelText: string;
    if (typeof customWeekdayLabels === 'function') {
      labelText = customWeekdayLabels(dayIndex);
    } else if (Array.isArray(customWeekdayLabels) && customWeekdayLabels[dayIndex]) {
      labelText = customWeekdayLabels[dayIndex];
    } else {
      labelText = DEFAULT_WEEKDAY_LABELS[dayIndex] || '';
    }

    const visible = isWeekdayVisible
      ? isWeekdayVisible(dayIndex)
      : DEFAULT_VISIBLE_WEEKDAYS.has(dayIndex);

    weekdayLabels.push({
      dayIndex,
      label: labelText,
      visible,
    });
  }

  return {
    weeks,
    monthLabels,
    weekdayLabels,
    startDate: startIso,
    endDate: endIso,
    totalActivities,
    maxDailyCount,
  };
}
