import React from 'react';
import { RefreshIcon } from './Icons';
import { Button } from './Button';

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Failed to load data',
  message = 'An unexpected error occurred while processing parameters. You can retry the request.',
  onRetry,
}) => {
  return (
    <div className="state-box" role="alert">
      <div style={{ color: 'var(--coral)', marginBottom: 4 }}>
        <RefreshIcon size={32} />
      </div>
      <div className="state-title">{title}</div>
      <div className="state-desc">{message}</div>
      {onRetry && (
        <div style={{ marginTop: 12 }}>
          <Button variant="primary" onClick={onRetry}>
            <RefreshIcon size={14} />
            Retry
          </Button>
        </div>
      )}
    </div>
  );
};
