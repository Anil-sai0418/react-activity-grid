const MS_PER_DAY = 86_400_000;

/**
 * Validates and extracts Year, Month, Day numbers from an ISO string or 'YYYY-MM-DD'.
 * Validates actual calendar days in month (handling leap years) to prevent silent rollovers.
 */
export function parseISODate(dateStr: string): { year: number; month: number; day: number } | null {
  if (typeof dateStr !== 'string') return null;

  // Match YYYY-MM-DD or standard ISO prefix
  const match = dateStr.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;

  const year = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  const day = parseInt(match[3], 10);

  if (month < 1 || month > 12) return null;
  if (day < 1 || day > 31) return null;

  // Validate strict calendar day against actual days in month (including leap years)
  // Date.UTC silently rolls overflow days into subsequent months
  const utc = new Date(Date.UTC(year, month - 1, day));
  if (
    utc.getUTCFullYear() !== year ||
    utc.getUTCMonth() !== month - 1 ||
    utc.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

/**
 * Creates a UTC Date normalized strictly to midnight (00:00:00.000Z).
 * Eliminates local timezone offsets and Daylight Saving Time shifts.
 */
export function toUTCDate(input: string | Date): Date {
  if (input instanceof Date) {
    if (isNaN(input.getTime())) {
      throw new Error(`[react-activity-grid] Invalid Date object provided.`);
    }
    return new Date(Date.UTC(input.getUTCFullYear(), input.getUTCMonth(), input.getUTCDate()));
  }

  if (typeof input !== 'string') {
    throw new Error(`[react-activity-grid] Invalid date input provided.`);
  }

  const isIsoPattern = input.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  const parsed = parseISODate(input);

  if (isIsoPattern) {
    if (!parsed) {
      throw new Error(`[react-activity-grid] Invalid date string provided: "${input}". Expected format YYYY-MM-DD.`);
    }
    return new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day));
  }

  // Fallback attempt for other standard date string formats
  const fallback = new Date(input);
  if (isNaN(fallback.getTime())) {
    throw new Error(`[react-activity-grid] Invalid date string provided: "${input}". Expected format YYYY-MM-DD.`);
  }
  return new Date(Date.UTC(fallback.getUTCFullYear(), fallback.getUTCMonth(), fallback.getUTCDate()));
}

/**
 * Formats a UTC Date to standard 'YYYY-MM-DD'.
 */
export function formatISODate(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Adds an integer number of days to a UTC Date.
 */
export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * MS_PER_DAY);
}

/**
 * Returns UTC day of week (0 = Sunday, 1 = Monday, ..., 6 = Saturday).
 */
export function getUTCDayOfWeek(date: Date): number {
  return date.getUTCDay();
}

/**
 * Returns column row index for a given day of week based on weekStart (0 = Sun, 1 = Mon).
 */
export function getDayRowIndex(dayOfWeek: number, weekStart: 0 | 1 = 0): number {
  return (dayOfWeek - weekStart + 7) % 7;
}

/**
 * Returns the exact difference in integer days between two dates.
 */
export function getDaysDifference(startDate: Date, endDate: Date): number {
  return Math.round((endDate.getTime() - startDate.getTime()) / MS_PER_DAY);
}

/**
 * Determines whether a given year is a leap year.
 */
export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Resolves start, end, and week-aligned boundaries for grid generation.
 */
export function resolveDateRange(options: {
  startDate?: string | Date;
  endDate?: string | Date;
  year?: number;
  weekStart?: 0 | 1;
}): {
  start: Date;
  end: Date;
  alignedStart: Date;
  alignedEnd: Date;
} {
  const weekStart = options.weekStart ?? 0;
  let start: Date;
  let end: Date;

  if (typeof options.year === 'number') {
    start = toUTCDate(`${options.year}-01-01`);
    end = toUTCDate(`${options.year}-12-31`);
  } else {
    end = options.endDate ? toUTCDate(options.endDate) : toUTCDate(new Date());

    if (options.startDate) {
      start = toUTCDate(options.startDate);
    } else {
      // Default: 52 weeks (364 days) before end date
      start = addDays(end, -364);
    }
  }

  if (start.getTime() > end.getTime()) {
    // If start is after end, swap them gracefully
    const temp = start;
    start = end;
    end = temp;
  }

  // Align start backward to the preceding weekStart day
  const startDayRow = getDayRowIndex(getUTCDayOfWeek(start), weekStart);
  const alignedStart = addDays(start, -startDayRow);

  // Align end forward to the end of that week
  const endDayRow = getDayRowIndex(getUTCDayOfWeek(end), weekStart);
  const daysToEndOfWeek = (6 - endDayRow + 7) % 7;
  const alignedEnd = addDays(end, daysToEndOfWeek);

  return {
    start,
    end,
    alignedStart,
    alignedEnd,
  };
}
