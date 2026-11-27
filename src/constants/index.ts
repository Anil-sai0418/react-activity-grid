import type { BuiltInTheme, ColorPalette } from '../types';

/**
 * Built-in color palettes for levels 0 (none) through 4 (highest).
 */
export const THEME_PALETTES: Record<BuiltInTheme, ColorPalette> = {
  // Light themes
  github: ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'],
  emerald: ['#e2e8f0', '#a7f3d0', '#34d399', '#059669', '#065f46'],
  blue: ['#ebf8ff', '#bee3f8', '#63b3ed', '#3182ce', '#2b6cb0'],
  amber: ['#fffbeb', '#fde68a', '#fbbf24', '#d97706', '#92400e'],
  purple: ['#faf5ff', '#e9d8fd', '#b794f4', '#805ad5', '#553c9a'],
  monochrome: ['#e5e7eb', '#9ca3af', '#6b7280', '#374151', '#111827'],
  rose: ['#fff1f2', '#fecdd3', '#fb7185', '#e11d48', '#881337'],
  halloween: ['#ebedf0', '#ffee4a', '#ffc501', '#fe9600', '#03001c'],
  ocean: ['#ecfeff', '#a5f3fc', '#22d3ee', '#0891b2', '#164e63'],

  // Dark themes (optimized for dark cards & backgrounds)
  'github-dark': ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'],
  'emerald-dark': ['#14241d', '#064e3b', '#047857', '#10b981', '#34d399'],
  'blue-dark': ['#0f172a', '#1e3a8a', '#1d4ed8', '#3b82f6', '#60a5fa'],
  'amber-dark': ['#221608', '#78350f', '#b45309', '#f59e0b', '#fbbf24'],
  'purple-dark': ['#1a1029', '#4c1d95', '#6d28d9', '#8b5cf6', '#c084fc'],
  'rose-dark': ['#220d15', '#881337', '#be123c', '#f43f5e', '#fb7185'],
  'monochrome-dark': ['#18181b', '#27272a', '#52525b', '#a1a1aa', '#f4f4f5'],
  dracula: ['#282a36', '#44475a', '#6272a4', '#bd93f9', '#50fa7b'],
};

/**
 * Default explicit intensity cutoffs: [1, 3, 6, 10]
 */
export const DEFAULT_THRESHOLDS: number[] = [1, 3, 6, 10];

/**
 * Default month abbreviation labels (0-indexed).
 */
export const DEFAULT_MONTH_LABELS: string[] = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/**
 * Default weekday labels (0 = Sunday, 1 = Monday, ..., 6 = Saturday).
 */
export const DEFAULT_WEEKDAY_LABELS: string[] = [
  'Sun',
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
];

/**
 * Default visible weekday row indices: Mon (1), Wed (3), Fri (5).
 */
export const DEFAULT_VISIBLE_WEEKDAYS = new Set<number>([1, 3, 5]);

/**
 * Default geometric dimensions in pixels.
 */
export const DEFAULT_CELL_SIZE = 12;
export const DEFAULT_CELL_GAP = 3;
export const DEFAULT_CELL_RADIUS = 2;
export const DEFAULT_WEEK_START = 0; // Sunday
