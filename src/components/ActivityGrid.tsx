import React, { useMemo } from 'react';
import type { ActivityGridProps } from '../types';
import { useActivityGrid } from '../hooks/useActivityGrid';
import { ActivityHeader } from './ActivityHeader';
import { ActivityBody } from './ActivityBody';
import { ActivityFooter } from './ActivityFooter';
import { ActivityTooltip } from './ActivityTooltip';

export const ActivityGrid: React.FC<ActivityGridProps> = ({
  data = [],
  startDate,
  endDate,
  year,
  weekStart = 0,
  theme,
  colorPalette,
  thresholds,
  cellSize,
  cellGap,
  cellRadius,
  showMonthLabels = true,
  monthLabels,
  showWeekdayLabels = true,
  weekdayLabels,
  isWeekdayVisible,
  showTooltips = true,
  renderTooltip,
  showLegend = true,
  legendLabels,
  showTotalSummary = false,
  renderSummary,
  getAriaLabel,
  onCellClick,
  onCellHover,
  renderCell,
  className = '',
  style = {},
}) => {
  const {
    grid,
    hoveredDay,
    tooltipPos,
    focusedDate,
    handleCellEnter,
    handleCellLeave,
    handleCellClick,
    handleCellFocus,
    handleCellKeyDown,
  } = useActivityGrid({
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
  });

  // Only inject CSS variables if the developer explicitly provided dimensional props or custom palette
  const dynamicStyles = useMemo<React.CSSProperties>(() => {
    const cssVars: Record<string, string | number> = {};

    if (cellSize !== undefined) {
      cssVars['--activity-cell-size'] = `${cellSize}px`;
      cssVars['--rag-cell-size'] = `${cellSize}px`;
    }
    if (cellGap !== undefined) {
      cssVars['--activity-cell-gap'] = `${cellGap}px`;
      cssVars['--rag-cell-gap'] = `${cellGap}px`;
    }
    if (cellRadius !== undefined) {
      cssVars['--activity-cell-radius'] = `${cellRadius}px`;
      cssVars['--rag-cell-radius'] = `${cellRadius}px`;
    }

    if (colorPalette && colorPalette.length === 5) {
      cssVars['--activity-level-0'] = colorPalette[0];
      cssVars['--activity-level-1'] = colorPalette[1];
      cssVars['--activity-level-2'] = colorPalette[2];
      cssVars['--activity-level-3'] = colorPalette[3];
      cssVars['--activity-level-4'] = colorPalette[4];
      cssVars['--rag-color-level-0'] = colorPalette[0];
      cssVars['--rag-color-level-1'] = colorPalette[1];
      cssVars['--rag-color-level-2'] = colorPalette[2];
      cssVars['--rag-color-level-3'] = colorPalette[3];
      cssVars['--rag-color-level-4'] = colorPalette[4];
    }

    return { ...cssVars, ...style } as React.CSSProperties;
  }, [cellSize, cellGap, cellRadius, colorPalette, style]);

  const themeClass = theme ? `rag-theme-${theme}` : '';

  return (
    <div
      className={`rag-container ${themeClass} ${className}`.trim()}
      style={dynamicStyles}
      data-testid="activity-grid"
    >
      <div className="rag-scroll-wrapper">
        <div className="rag-inner">
          <ActivityHeader
            monthLabels={grid.monthLabels}
            showMonthLabels={showMonthLabels}
          />

          <ActivityBody
            weeks={grid.weeks}
            weekdayLabels={grid.weekdayLabels}
            showWeekdayLabels={showWeekdayLabels}
            focusedDate={focusedDate}
            getAriaLabel={getAriaLabel}
            onCellMouseEnter={handleCellEnter}
            onCellMouseLeave={handleCellLeave}
            onCellFocus={handleCellFocus}
            onCellBlur={handleCellLeave}
            onCellClick={handleCellClick}
            onCellKeyDown={handleCellKeyDown}
            renderCell={renderCell}
          />
        </div>

        <ActivityFooter
          showLegend={showLegend}
          legendLabels={legendLabels}
          showTotalSummary={showTotalSummary}
          totalActivities={grid.totalActivities}
          startDate={grid.startDate}
          endDate={grid.endDate}
          renderSummary={renderSummary}
        />
      </div>

      {showTooltips && (
        <ActivityTooltip
          day={hoveredDay}
          pos={tooltipPos}
          renderTooltip={renderTooltip}
        />
      )}
    </div>
  );
};
