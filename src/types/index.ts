import type React from 'react';

/**
 * Raw input record provided by the consumer.
 */
export interface ActivityRecord {
  /** Date formatted as 'YYYY-MM-DD' or ISO 8601 string */
  date: string;
  /** Activity count (e.g. commits, workouts, tasks completed) */
  count: number;
  /** Optional consumer metadata attached to this day */
  metadata?: Record<string, unknown>;
}

/**
 * Normalized activity level (0: none, 1: low, 2: medium, 3: high, 4: very high).
 */
export type ActivityLevel = 0 | 1 | 2 | 3 | 4 | number;

/**
 * Fully processed calendar day rendered as a grid cell.
 */
export interface ActivityDay {
  /** ISO date string: 'YYYY-MM-DD' */
  date: string;
  /** Activity count for this day */
  count: number;
  /** Computed intensity level (0-4 or custom) */
  level: ActivityLevel;
  /** Day of week index (0 = Sunday, 1 = Monday, ..., 6 = Saturday) */
  dayOfWeek: number;
  /** Whether this cell is inside the active date range or is padding */
  isInRange: boolean;
  /** Optional consumer metadata attached to this date */
  metadata?: Record<string, unknown>;
}

/**
 * Column of 7 days representing a calendar week.
 */
export interface ActivityWeek {
  /** 0-indexed week column index */
  weekIndex: number;
  /** Array of 7 days in this week (aligned according to weekStart) */
  days: ActivityDay[];
}

/**
 * Month header label positioning metadata.
 */
export interface MonthLabel {
  /** Display label for the month (e.g. 'Jan', 'Feb') */
  label: string;
  /** 0-indexed month (0 = Jan, 11 = Dec) */
  month: number;
  /** Week column index where this month first appears */
  weekIndex: number;
  /** Column span of the month across week columns */
  colSpan: number;
}

/**
 * Weekday row label metadata.
 */
export interface WeekdayLabel {
  /** 0-indexed day of week (0 = Sun, 1 = Mon, ..., 6 = Sat) */
  dayIndex: number;
  /** Label text (e.g. 'Mon', 'Wed', 'Fri') */
  label: string;
  /** Whether this label should be visibly rendered */
  visible: boolean;
}

/**
 * Complete immutable output of the calendar generation engine.
 */
export interface CalendarGrid {
  /** Array of week columns */
  weeks: ActivityWeek[];
  /** Array of month labels with column positions */
  monthLabels: MonthLabel[];
  /** Array of weekday labels for row headers */
  weekdayLabels: WeekdayLabel[];
  /** Aligned start date in 'YYYY-MM-DD' */
  startDate: string;
  /** Aligned end date in 'YYYY-MM-DD' */
  endDate: string;
  /** Total sum of all activities in the range */
  totalActivities: number;
  /** Maximum single-day activity count */
  maxDailyCount: number;
}

/**
 * Intensity calculation threshold strategy.
 * - 'quartile': dynamic percentiles based on non-zero data
 * - 'linear': even subdivisions of max count
 * - number[]: explicit threshold cutoffs e.g. [1, 3, 6, 10]
 */
export type ThresholdStrategy = 'quartile' | 'linear' | number[];

/**
 * Threshold resolver function.
 */
export type ThresholdFunction = (count: number, maxCount: number) => ActivityLevel;

/**
 * Built-in color theme identifiers.
 */
export type BuiltInTheme =
  | 'github'
  | 'github-dark'
  | 'emerald'
  | 'emerald-dark'
  | 'blue'
  | 'blue-dark'
  | 'amber'
  | 'amber-dark'
  | 'purple'
  | 'purple-dark'
  | 'rose'
  | 'rose-dark'
  | 'monochrome'
  | 'monochrome-dark'
  | 'dracula'
  | 'halloween'
  | 'ocean';

/**
 * Custom 5-color palette corresponding to levels [0, 1, 2, 3, 4].
 */
export type ColorPalette = [string, string, string, string, string];

/**
 * Legend text configuration.
 */
export interface LegendLabels {
  less?: string;
  more?: string;
}

/**
 * Public props for the ActivityGrid React component.
 */
export interface ActivityGridProps {
  /**
   * Array of daily activity records.
   * Can be unsorted, empty, or contain missing or duplicate dates.
   */
  data?: ActivityRecord[];

  /**
   * Start date of the calendar in 'YYYY-MM-DD' format or a Date object.
   * Defaults to 52 weeks before `endDate` (or 365 days).
   */
  startDate?: string | Date;

  /**
   * End date of the calendar in 'YYYY-MM-DD' format or a Date object.
   * Defaults to today's date.
   */
  endDate?: string | Date;

  /**
   * Convenience shortcut to display an entire calendar year (e.g. 2026).
   * Automatically sets startDate to Jan 1 and endDate to Dec 31 of that year.
   */
  year?: number;

  /**
   * Day of week that starts each column:
   * - 0 = Sunday (GitHub style)
   * - 1 = Monday (ISO standard)
   * @default 0
   */
  weekStart?: 0 | 1;

  /**
   * Optional theme name for backwards compatibility.
   * By default, the grid is visually neutral and styled via CSS variables (--activity-level-0 to 4).
   */
  theme?: BuiltInTheme | string;

  /**
   * Optional dark mode flag for backwards compatibility.
   */
  darkMode?: boolean;

  /**
   * Custom array of 5 hex/rgb colors for levels [0, 1, 2, 3, 4].
   * Overrides `theme` when provided.
   */
  colorPalette?: ColorPalette;

  /**
   * Threshold configuration or custom level calculator.
   * @default [1, 3, 6, 10]
   */
  thresholds?: ThresholdStrategy | ThresholdFunction;

  /**
   * Dimension of each cell in pixels (width and height).
   * @default 12
   */
  cellSize?: number;

  /**
   * Gap between cells in pixels.
   * @default 3
   */
  cellGap?: number;

  /**
   * Border radius of each cell in pixels.
   * @default 2
   */
  cellRadius?: number;

  /**
   * Whether to display month labels along the top.
   * @default true
   */
  showMonthLabels?: boolean;

  /**
   * Custom month labels: array of 12 strings or a formatter function.
   */
  monthLabels?: string[] | ((monthIndex: number) => string);

  /**
   * Whether to display weekday labels along the left.
   * @default true
   */
  showWeekdayLabels?: boolean;

  /**
   * Custom weekday labels: array of 7 strings or a formatter function.
   * By default, Mon, Wed, and Fri are visibly shown.
   */
  weekdayLabels?: string[] | ((dayIndex: number) => string);

  /**
   * Custom filter for which weekday rows are visible.
   * Receives dayIndex (0 = Sun .. 6 = Sat).
   * Defaults to showing Monday (1), Wednesday (3), and Friday (5).
   */
  isWeekdayVisible?: (dayIndex: number) => boolean;

  /**
   * Whether to display the interactive hover tooltip.
   * @default true
   */
  showTooltips?: boolean;

  /**
   * Custom render function for tooltip contents.
   */
  renderTooltip?: (day: ActivityDay) => React.ReactNode;

  /**
   * Whether to display the bottom legend.
   * @default true
   */
  showLegend?: boolean;

  /**
   * Custom text labels for the legend swatches.
   * @default { less: 'Less', more: 'More' }
   */
  legendLabels?: LegendLabels;

  /**
   * Whether to display the total activity count summary.
   * @default false
   */
  showTotalSummary?: boolean;

  /**
   * Custom summary text renderer.
   */
  renderSummary?: (totalCount: number, yearOrRange: string) => React.ReactNode;

  /**
   * Generator function for accessible ARIA labels on each cell.
   * @default (day) => `${day.count} activities on ${day.date}`
   */
  getAriaLabel?: (day: ActivityDay) => string;

  /**
   * Callback fired when a cell is clicked.
   */
  onCellClick?: (day: ActivityDay, event: React.MouseEvent<HTMLButtonElement>) => void;

  /**
   * Callback fired when cell hover or focus state changes.
   */
  onCellHover?: (day: ActivityDay | null, event?: React.MouseEvent<HTMLButtonElement>) => void;

  /**
   * Advanced: custom cell renderer to replace default cell button element.
   */
  renderCell?: (day: ActivityDay, defaultElement: React.ReactElement) => React.ReactNode;

  /**
   * Additional CSS class name for the wrapper element.
   */
  className?: string;

  /**
   * Additional inline styles for the wrapper element.
   */
  style?: React.CSSProperties;
}
