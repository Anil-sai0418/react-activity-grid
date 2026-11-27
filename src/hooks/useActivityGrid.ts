import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import type { ActivityDay, CalendarGrid } from '../types';
import { generateCalendar, type GenerateCalendarOptions } from '../core/generateCalendar';

export interface UseActivityGridOptions extends GenerateCalendarOptions {
  onCellClick?: (day: ActivityDay, event: React.MouseEvent<HTMLButtonElement>) => void;
  onCellHover?: (day: ActivityDay | null, event?: React.MouseEvent<HTMLButtonElement>) => void;
}

export interface UseActivityGridReturn {
  grid: CalendarGrid;
  hoveredDay: ActivityDay | null;
  tooltipPos: { x: number; y: number } | null;
  focusedDate: string | null;
  handleCellEnter: (day: ActivityDay, event: React.MouseEvent<HTMLButtonElement> | React.FocusEvent<HTMLButtonElement>) => void;
  handleCellLeave: () => void;
  handleCellClick: (day: ActivityDay, event: React.MouseEvent<HTMLButtonElement>) => void;
  handleCellFocus: (day: ActivityDay, event: React.FocusEvent<HTMLButtonElement>) => void;
  handleCellKeyDown: (day: ActivityDay, event: React.KeyboardEvent<HTMLButtonElement>) => void;
}

/**
 * Custom hook to encapsulate calendar data generation, roving tabindex, and keyboard navigation.
 */
export function useActivityGrid(options: UseActivityGridOptions = {}): UseActivityGridReturn {
  const {
    data,
    startDate,
    endDate,
    year,
    weekStart,
    thresholds,
    monthLabels,
    weekdayLabels,
    isWeekdayVisible,
    onCellClick,
    onCellHover,
  } = options;

  // Memoize calendar matrix generation to prevent expensive re-calculations on hover
  const grid = useMemo(() => {
    return generateCalendar({
      data,
      startDate,
      endDate,
      year,
      weekStart,
      thresholds,
      monthLabels,
      weekdayLabels,
      isWeekdayVisible,
    });
  }, [
    data,
    startDate,
    endDate,
    year,
    weekStart,
    thresholds,
    monthLabels,
    weekdayLabels,
    isWeekdayVisible,
  ]);

  const [hoveredDay, setHoveredDay] = useState<ActivityDay | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);
  const [focusedDateState, setFocusedDateState] = useState<string | null>(null);
  const activeTargetRef = useRef<HTMLElement | null>(null);

  // Pre-calculate boundary dates for predictable focus management
  const { firstInRangeDate, lastInRangeDate, dateCoordMap } = useMemo(() => {
    let first: string | null = null;
    let last: string | null = null;
    const map = new Map<string, { weekIndex: number; dayIndex: number }>();

    for (let w = 0; w < grid.weeks.length; w++) {
      const days = grid.weeks[w].days;
      for (let d = 0; d < days.length; d++) {
        const day = days[d];
        map.set(day.date, { weekIndex: w, dayIndex: d });
        if (day.isInRange) {
          if (!first) first = day.date;
          last = day.date;
        }
      }
    }

    return {
      firstInRangeDate: first,
      lastInRangeDate: last,
      dateCoordMap: map,
    };
  }, [grid]);

  // Ensure focused date remains valid when the date range or data changes
  const activeFocusDate = useMemo(() => {
    if (focusedDateState && dateCoordMap.has(focusedDateState)) {
      const coord = dateCoordMap.get(focusedDateState)!;
      if (grid.weeks[coord.weekIndex]?.days[coord.dayIndex]?.isInRange) {
        return focusedDateState;
      }
    }
    return firstInRangeDate;
  }, [focusedDateState, dateCoordMap, grid, firstInRangeDate]);

  const handleCellEnter = useCallback(
    (day: ActivityDay, event: React.MouseEvent<HTMLButtonElement> | React.FocusEvent<HTMLButtonElement>) => {
      if (!day.isInRange) return;

      const target = event.currentTarget;
      activeTargetRef.current = target;
      const rect = target.getBoundingClientRect();

      setHoveredDay(day);
      setTooltipPos({
        x: rect.left + rect.width / 2,
        y: rect.top,
      });

      if (onCellHover) {
        onCellHover(day, event as React.MouseEvent<HTMLButtonElement>);
      }
    },
    [onCellHover]
  );

  const handleCellLeave = useCallback(() => {
    activeTargetRef.current = null;
    setHoveredDay(null);
    setTooltipPos(null);

    if (onCellHover) {
      onCellHover(null);
    }
  }, [onCellHover]);

  // Synchronize tooltip position during scroll and viewport/container resizing
  useEffect(() => {
    if (!hoveredDay) return;

    let rafId: number | null = null;

    const updatePosition = () => {
      if (!activeTargetRef.current) return;
      if (!activeTargetRef.current.isConnected) {
        handleCellLeave();
        return;
      }
      const rect = activeTargetRef.current.getBoundingClientRect();
      setTooltipPos({
        x: rect.left + rect.width / 2,
        y: rect.top,
      });
    };

    const handleScrollOrResize = () => {
      if (typeof requestAnimationFrame === 'function') {
        if (rafId !== null) return;
        rafId = requestAnimationFrame(() => {
          rafId = null;
          updatePosition();
        });
      } else {
        updatePosition();
      }
    };

    // Capture scrolling on any scrollable element (e.g. window, .rag-scroll-wrapper, parent containers)
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && activeTargetRef.current) {
      resizeObserver = new ResizeObserver(() => {
        handleScrollOrResize();
      });
      resizeObserver.observe(activeTargetRef.current);
      const scrollWrapper = activeTargetRef.current.closest('.rag-scroll-wrapper');
      if (scrollWrapper) {
        resizeObserver.observe(scrollWrapper);
      }
    }

    return () => {
      if (rafId !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
    };
  }, [hoveredDay, handleCellLeave]);

  const handleCellClick = useCallback(
    (day: ActivityDay, event: React.MouseEvent<HTMLButtonElement>) => {
      if (!day.isInRange) return;
      setFocusedDateState(day.date);
      if (onCellClick) {
        onCellClick(day, event);
      }
    },
    [onCellClick]
  );

  const handleCellFocus = useCallback(
    (day: ActivityDay, event: React.FocusEvent<HTMLButtonElement>) => {
      if (!day.isInRange) return;
      setFocusedDateState(day.date);
      handleCellEnter(day, event);
    },
    [handleCellEnter]
  );

  const handleCellKeyDown = useCallback(
    (day: ActivityDay, event: React.KeyboardEvent<HTMLButtonElement>) => {
      if (!day.isInRange) return;

      const key = event.key;
      let targetDate: string | null = null;

      const coord = dateCoordMap.get(day.date);
      if (!coord) return;

      const { weekIndex, dayIndex } = coord;

      if (key === 'ArrowRight') {
        event.preventDefault();
        // Move to the next week column at the same weekday row
        const nextWeek = grid.weeks[weekIndex + 1];
        if (nextWeek && nextWeek.days[dayIndex]?.isInRange) {
          targetDate = nextWeek.days[dayIndex].date;
        }
      } else if (key === 'ArrowLeft') {
        event.preventDefault();
        // Move to the previous week column at the same weekday row
        const prevWeek = grid.weeks[weekIndex - 1];
        if (prevWeek && prevWeek.days[dayIndex]?.isInRange) {
          targetDate = prevWeek.days[dayIndex].date;
        }
      } else if (key === 'ArrowDown') {
        event.preventDefault();
        // Move to the next weekday in the current week column
        const nextDay = grid.weeks[weekIndex]?.days[dayIndex + 1];
        if (nextDay && nextDay.isInRange) {
          targetDate = nextDay.date;
        }
      } else if (key === 'ArrowUp') {
        event.preventDefault();
        // Move to the previous weekday in the current week column
        const prevDay = grid.weeks[weekIndex]?.days[dayIndex - 1];
        if (prevDay && prevDay.isInRange) {
          targetDate = prevDay.date;
        }
      } else if (key === 'Home') {
        event.preventDefault();
        if (event.ctrlKey || event.metaKey) {
          // Ctrl/Cmd + Home: Move to the very first in-range day of the grid
          targetDate = firstInRangeDate;
        } else {
          // Home: Move to the first in-range day in the current weekday row
          for (let w = 0; w < grid.weeks.length; w++) {
            const candidate = grid.weeks[w].days[dayIndex];
            if (candidate && candidate.isInRange) {
              targetDate = candidate.date;
              break;
            }
          }
        }
      } else if (key === 'End') {
        event.preventDefault();
        if (event.ctrlKey || event.metaKey) {
          // Ctrl/Cmd + End: Move to the very last in-range day of the grid
          targetDate = lastInRangeDate;
        } else {
          // End: Move to the last in-range day in the current weekday row
          for (let w = grid.weeks.length - 1; w >= 0; w--) {
            const candidate = grid.weeks[w].days[dayIndex];
            if (candidate && candidate.isInRange) {
              targetDate = candidate.date;
              break;
            }
          }
        }
      }

      // Enter and Space keys are handled natively by HTML <button> elements.
      // This ensures standard accessibility compliance, exactly one callback execution,
      // and delivery of a legitimate React.MouseEvent.

      if (targetDate && targetDate !== day.date) {
        setFocusedDateState(targetDate);
        // Focus target DOM element in the containing matrix
        const matrixEl = event.currentTarget.closest('.rag-matrix') || document;
        const targetBtn = matrixEl.querySelector<HTMLButtonElement>(
          `button.rag-cell[data-date="${targetDate}"]`
        );
        targetBtn?.focus();
      }
    },
    [dateCoordMap, grid, firstInRangeDate, lastInRangeDate]
  );

  return {
    grid,
    hoveredDay,
    tooltipPos,
    focusedDate: activeFocusDate,
    handleCellEnter,
    handleCellLeave,
    handleCellClick,
    handleCellFocus,
    handleCellKeyDown,
  };
}
