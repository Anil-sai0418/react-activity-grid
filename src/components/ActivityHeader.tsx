import React from 'react';
import type { MonthLabel } from '../types';

export interface ActivityHeaderProps {
  monthLabels: MonthLabel[];
  showMonthLabels?: boolean;
}

export const ActivityHeader: React.FC<ActivityHeaderProps> = ({
  monthLabels,
  showMonthLabels = true,
}) => {
  if (!showMonthLabels || monthLabels.length === 0) {
    return null;
  }

  return (
    <div className="rag-header" aria-hidden="true">
      <div className="rag-header-spacer" />
      <div className="rag-header-months">
        {monthLabels.map((item, idx) => (
          <span
            key={`${item.label}-${item.weekIndex}-${idx}`}
            className="rag-month-label"
            style={{
              gridColumnStart: item.weekIndex + 1,
            }}
          >
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
};
