import React from 'react';
import type { LegendLabels } from '../types';

export interface ActivityFooterProps {
  showLegend?: boolean;
  legendLabels?: LegendLabels;
  showTotalSummary?: boolean;
  totalActivities: number;
  startDate: string;
  endDate: string;
  renderSummary?: (totalCount: number, dateRange: string) => React.ReactNode;
}

export const ActivityFooter: React.FC<ActivityFooterProps> = ({
  showLegend = true,
  legendLabels,
  showTotalSummary = false,
  totalActivities,
  startDate,
  endDate,
  renderSummary,
}) => {
  if (!showLegend && !showTotalSummary) {
    return null;
  }

  const lessText = legendLabels?.less ?? 'Less';
  const moreText = legendLabels?.more ?? 'More';
  const dateRangeStr = `${startDate} to ${endDate}`;

  return (
    <div className="rag-footer">
      {showTotalSummary && (
        <div className="rag-summary">
          {renderSummary ? (
            renderSummary(totalActivities, dateRangeStr)
          ) : (
            <span>
              <strong>{totalActivities.toLocaleString()}</strong> activities ({startDate} – {endDate})
            </span>
          )}
        </div>
      )}

      {showLegend && (
        <div className="rag-legend" aria-hidden="true">
          <span className="rag-legend-label">{lessText}</span>
          <div className="rag-legend-swatches">
            <span className="rag-cell rag-cell--level-0" />
            <span className="rag-cell rag-cell--level-1" />
            <span className="rag-cell rag-cell--level-2" />
            <span className="rag-cell rag-cell--level-3" />
            <span className="rag-cell rag-cell--level-4" />
          </div>
          <span className="rag-legend-label">{moreText}</span>
        </div>
      )}
    </div>
  );
};
