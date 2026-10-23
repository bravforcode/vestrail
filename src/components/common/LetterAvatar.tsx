import React from 'react';

interface LetterAvatarProps {
  ticker: string;
  color?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const LetterAvatar: React.FC<LetterAvatarProps> = ({
  ticker,
  color = '#ED5A8F',
  size = 'md',
}) => {
  const letters = (ticker || 'TK').slice(0, 2).toUpperCase();
  const sizeClass = size === 'sm' ? 'letter-avatar-sm' : size === 'lg' ? 'letter-avatar-lg' : '';

  return (
    <div
      className={`letter-avatar ${sizeClass}`}
      style={{ backgroundColor: color }}
      aria-hidden="true"
    >
      {letters}
    </div>
  );
};
