import React from 'react';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'mock' | 'new' | 'tag' | 'cliff' | 'linear';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'tag',
  className = '',
}) => {
  return (
    <span className={`badge badge-${variant} ${className}`}>
      {children}
    </span>
  );
};
