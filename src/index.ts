/**
 * react-activity-grid
 * A lightweight, production-ready, accessible React activity heatmap.
 */

// Import CSS for library bundler extraction
import './styles/activity-grid.css';

// Components
export { ActivityGrid } from './components/ActivityGrid';
export { ActivityCell, type ActivityCellProps } from './components/ActivityCell';
export { ActivityTooltip, type ActivityTooltipProps } from './components/ActivityTooltip';
export { ActivityHeader, type ActivityHeaderProps } from './components/ActivityHeader';
export { ActivityBody, type ActivityBodyProps } from './components/ActivityBody';
export { ActivityFooter, type ActivityFooterProps } from './components/ActivityFooter';

// Hooks
export {
  useActivityGrid,
  type UseActivityGridOptions,
  type UseActivityGridReturn,
} from './hooks/useActivityGrid';

// Headless Core Engine
export {
  generateCalendar,
  type GenerateCalendarOptions,
} from './core/generateCalendar';
export {
  createIntensityResolver,
  calculateFromCutoffs,
  calculateQuartiles,
  sanitizeCount,
} from './core/calculateIntensity';
export {
  toUTCDate,
  formatISODate,
  parseISODate,
  addDays,
  getDaysDifference,
  getUTCDayOfWeek,
  getDayRowIndex,
  isLeapYear,
  resolveDateRange,
} from './core/dateUtils';

// Constants
export {
  THEME_PALETTES,
  DEFAULT_THRESHOLDS,
  DEFAULT_MONTH_LABELS,
  DEFAULT_WEEKDAY_LABELS,
  DEFAULT_VISIBLE_WEEKDAYS,
  DEFAULT_CELL_SIZE,
  DEFAULT_CELL_GAP,
  DEFAULT_CELL_RADIUS,
  DEFAULT_WEEK_START,
} from './constants';

// Types
export type {
  ActivityRecord,
  ActivityDay,
  ActivityWeek,
  CalendarGrid,
  MonthLabel,
  WeekdayLabel,
  ActivityLevel,
  ThresholdStrategy,
  ThresholdFunction,
  BuiltInTheme,
  ColorPalette,
  LegendLabels,
  ActivityGridProps,
} from './types';

export const VERSION = '0.1.0';
