import React from 'react';

export interface CardProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, style = {} }) => (
  <div
    style={{
      borderRadius: '8px',
      border: '1px solid #e2e8f0',
      backgroundColor: '#ffffff',
      color: '#0f172a',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
      ...style,
    }}
  >
    {children}
  </div>
);

export const CardHeader: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({
  children,
  style = {},
}) => (
  <div style={{ padding: '18px 22px 14px', display: 'flex', flexDirection: 'column', gap: '4px', ...style }}>
    {children}
  </div>
);

export const CardTitle: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({
  children,
  style = {},
}) => (
  <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: '#0f172a', lineHeight: 1.3, ...style }}>
    {children}
  </h3>
);

export const CardDescription: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ children, style = {} }) => (
  <p
    style={{
      margin: 0,
      fontSize: '0.85rem',
      color: '#64748b',
      lineHeight: 1.4,
      ...style,
    }}
  >
    {children}
  </p>
);

export const CardContent: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({
  children,
  style = {},
}) => <div style={{ padding: '0 22px 20px', ...style }}>{children}</div>;
