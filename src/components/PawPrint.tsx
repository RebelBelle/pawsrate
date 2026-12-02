import React from 'react';

interface PawPrintProps {
  className?: string;
  fill?: string;
  size?: number;
  style?: React.CSSProperties;
}

export const PawPrint: React.FC<PawPrintProps> = ({
  className,
  fill = 'currentColor',
  size = 24,
  style,
}) => (
  <svg
    className={className}
    style={style}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={fill}
    aria-hidden="true">
    <ellipse cx="12" cy="16" rx="5" ry="4.2" />
    <circle cx="5" cy="10.5" r="2.2" />
    <circle cx="9.3" cy="6.5" r="2.3" />
    <circle cx="14.7" cy="6.5" r="2.3" />
    <circle cx="19" cy="10.5" r="2.2" />
  </svg>
);
