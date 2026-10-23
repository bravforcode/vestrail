import React from 'react';
import { InfoIcon } from './Icons';

export interface EmptyStateProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No records found',
  description = 'Try adjusting your search query, filter criteria, or category selection.',
  action,
  icon = <InfoIcon size={32} style={{ color: 'var(--text-muted)' }} />,
}) => {
  return (
    <div className="state-box" role="status">
      <div style={{ marginBottom: 4 }}>{icon}</div>
      <div className="state-title">{title}</div>
      <div className="state-desc">{description}</div>
      {action && <div style={{ marginTop: 12 }}>{action}</div>}
    </div>
  );
};
