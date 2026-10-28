import React from 'react';
import { Badge } from '../common/Badge';

export const MockBadge: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <Badge variant="new" className={className}>
      LIVE DATA
    </Badge>
  );
};
