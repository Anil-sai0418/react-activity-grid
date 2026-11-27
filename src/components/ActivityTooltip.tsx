import React from 'react';
import type { ActivityDay } from '../types';

export interface ActivityTooltipProps {
  day: ActivityDay | null;
  pos: { x: number; y: number } | null;
  renderTooltip?: (day: ActivityDay) => React.ReactNode;
}

export const ActivityTooltip: React.FC<ActivityTooltipProps> = ({
  day,
  pos,
  renderTooltip,
}) => {
  if (!day || !pos) return null;

  return (
    <div
      role="tooltip"
      className="rag-tooltip"
      style={{
        left: `${pos.x}px`,
        top: `${pos.y}px`,
      }}
    >
      {renderTooltip ? (
        renderTooltip(day)
      ) : (
        <span className="rag-tooltip-text">
          {day.count === 0 ? 'No' : day.count}{' '}
          {day.count === 1 ? 'activity' : 'activities'} on {day.date}
        </span>
      )}
    </div>
  );
};
