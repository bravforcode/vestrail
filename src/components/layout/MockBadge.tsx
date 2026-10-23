import React from 'react';
import { Badge } from '../common/Badge';

export const MockBadge: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <Badge variant="mock" className={className}>
      MOCK DATA
    </Badge>
  );
};
