import React from 'react';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'secondary' | 'outline' | 'blue';
  style?: React.CSSProperties;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  style = {},
}) => {
  let bg = '#f1f5f9';
  let color = '#334155';
  let border = '1px solid transparent';

  if (variant === 'outline') {
    bg = '#ffffff';
    border = '1px solid #e2e8f0';
    color = '#475569';
  } else if (variant === 'blue') {
    bg = '#eff6ff';
    border = '1px solid #bfdbfe';
    color = '#1d4ed8';
  }

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '2px 8px',
        fontSize: '0.75rem',
        fontWeight: 600,
        borderRadius: '9999px',
        backgroundColor: bg,
        color: color,
        border: border,
        lineHeight: 1.25,
        ...style,
      }}
    >
      {children}
    </span>
  );
};
