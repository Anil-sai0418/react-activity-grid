import React from 'react';
import type { ActivityDay } from '../types';

export interface ActivityCellProps {
  day: ActivityDay;
  tabIndex?: number;
  getAriaLabel?: (day: ActivityDay) => string;
  onMouseEnter: (day: ActivityDay, event: React.MouseEvent<HTMLButtonElement>) => void;
  onMouseLeave: () => void;
  onFocus: (day: ActivityDay, event: React.FocusEvent<HTMLButtonElement>) => void;
  onBlur: () => void;
  onClick: (day: ActivityDay, event: React.MouseEvent<HTMLButtonElement>) => void;
  onKeyDown?: (day: ActivityDay, event: React.KeyboardEvent<HTMLButtonElement>) => void;
  renderCell?: (day: ActivityDay, defaultElement: React.ReactElement) => React.ReactNode;
}

export const ActivityCell: React.FC<ActivityCellProps> = ({
  day,
  tabIndex,
  getAriaLabel,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  onClick,
  onKeyDown,
  renderCell,
}) => {
  // If cell is outside the date range (padding cell)
  // Maintains valid ARIA grid structure (role="gridcell" inside role="row") while indicating inactive state
  if (!day.isInRange) {
    return (
      <div
        role="gridcell"
        className="rag-cell rag-cell--pad"
        aria-disabled="true"
        tabIndex={-1}
        data-date={day.date}
      />
    );
  }

  const ariaLabel = getAriaLabel
    ? getAriaLabel(day)
    : `${day.count} ${day.count === 1 ? 'activity' : 'activities'} on ${day.date}`;

  const defaultElement = (
    <button
      type="button"
      role="gridcell"
      className={`rag-cell rag-cell--level-${day.level}`}
      data-date={day.date}
      data-count={day.count}
      data-level={day.level}
      aria-label={ariaLabel}
      tabIndex={tabIndex ?? 0}
      onMouseEnter={(e) => onMouseEnter(day, e)}
      onMouseLeave={onMouseLeave}
      onFocus={(e) => onFocus(day, e)}
      onBlur={onBlur}
      onClick={(e) => onClick(day, e)}
      onKeyDown={onKeyDown ? (e) => onKeyDown(day, e) : undefined}
    />
  );

  if (renderCell) {
    return <>{renderCell(day, defaultElement)}</>;
  }

  return defaultElement;
};
