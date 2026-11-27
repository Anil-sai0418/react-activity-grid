import React from 'react';

export interface ProgressProps {
  value: number;
  max?: number;
  color?: string;
  style?: React.CSSProperties;
}

export const Progress: React.FC<ProgressProps> = ({
  value,
  max = 100,
  color = '#2563eb',
  style = {},
}) => {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      style={{
        position: 'relative',
        width: '100%',
        height: '7px',
        overflow: 'hidden',
        borderRadius: '9999px',
        backgroundColor: '#e2e8f0',
        ...style,
      }}
    >
      <div
        style={{
          height: '100%',
          width: `${percentage}%`,
          borderRadius: '9999px',
          backgroundColor: color,
          transition: 'width 0.3s ease-in-out',
        }}
      />
    </div>
  );
};
