import React from 'react';
import type { ActivityDay, ActivityWeek, WeekdayLabel } from '../types';
import { ActivityCell } from './ActivityCell';

export interface ActivityBodyProps {
  weeks: ActivityWeek[];
  weekdayLabels: WeekdayLabel[];
  showWeekdayLabels?: boolean;
  focusedDate?: string | null;
  getAriaLabel?: (day: ActivityDay) => string;
  onCellMouseEnter: (day: ActivityDay, event: React.MouseEvent<HTMLButtonElement>) => void;
  onCellMouseLeave: () => void;
  onCellFocus: (day: ActivityDay, event: React.FocusEvent<HTMLButtonElement>) => void;
  onCellBlur: () => void;
  onCellClick: (day: ActivityDay, event: React.MouseEvent<HTMLButtonElement>) => void;
  onCellKeyDown?: (day: ActivityDay, event: React.KeyboardEvent<HTMLButtonElement>) => void;
  renderCell?: (day: ActivityDay, defaultElement: React.ReactElement) => React.ReactNode;
}

export const ActivityBody: React.FC<ActivityBodyProps> = ({
  weeks,
  weekdayLabels,
  showWeekdayLabels = true,
  focusedDate,
  getAriaLabel,
  onCellMouseEnter,
  onCellMouseLeave,
  onCellFocus,
  onCellBlur,
  onCellClick,
  onCellKeyDown,
  renderCell,
}) => {
  // Determine active roving focus target
  const activeFocusDate = React.useMemo(() => {
    if (focusedDate) return focusedDate;
    for (let w = 0; w < weeks.length; w++) {
      for (let d = 0; d < weeks[w].days.length; d++) {
        if (weeks[w].days[d].isInRange) return weeks[w].days[d].date;
      }
    }
    return null;
  }, [focusedDate, weeks]);

  return (
    <div className="rag-body">
      {showWeekdayLabels && (
        <div className="rag-weekdays" aria-hidden="true">
          {weekdayLabels.map((wl, idx) => (
            <div key={`${wl.dayIndex}-${idx}`} className="rag-weekday-row">
              {wl.visible ? (
                <span className="rag-weekday-label">{wl.label}</span>
              ) : (
                <span className="rag-weekday-spacer" />
              )}
            </div>
          ))}
        </div>
      )}

      <div
        className="rag-matrix"
        role="grid"
        aria-readonly="true"
        aria-label="Activity calendar"
      >
        {Array.from({ length: 7 }, (_, rowIndex) => {
          const weekdayLabel = weekdayLabels[rowIndex];
          return (
            <div
              key={`row-${rowIndex}`}
              className="rag-matrix-row"
              role="row"
              aria-label={weekdayLabel?.label || `Day ${rowIndex + 1}`}
            >
              {weeks.map((week) => {
                const day = week.days[rowIndex];
                if (!day) return null;
                return (
                  <ActivityCell
                    key={day.date}
                    day={day}
                    tabIndex={day.isInRange && day.date === activeFocusDate ? 0 : -1}
                    getAriaLabel={getAriaLabel}
                    onMouseEnter={onCellMouseEnter}
                    onMouseLeave={onCellMouseLeave}
                    onFocus={onCellFocus}
                    onBlur={onCellBlur}
                    onClick={onCellClick}
                    onKeyDown={onCellKeyDown}
                    renderCell={renderCell}
                  />
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
};
