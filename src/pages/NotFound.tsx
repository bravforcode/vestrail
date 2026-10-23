import React from 'react';
import { Link } from 'react-router-dom';

export const NotFound: React.FC = () => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '50vh',
        textAlign: 'center',
        padding: '32px 16px',
        gap: 16,
      }}
    >
      <div
        className="h1 tabular-nums"
        style={{ fontSize: 64, lineHeight: '72px', color: 'var(--accent-bright)' }}
      >
        404
      </div>
      <h1 className="h1" style={{ fontSize: 22 }}>
        Page Not Found
      </h1>
      <p className="text-secondary" style={{ maxWidth: 420, margin: 0, fontSize: 14 }}>
        The route you are navigating to does not exist or has been relocated in the directory.
      </p>
      <Link to="/" className="btn btn-primary" style={{ marginTop: 8 }}>
        Return to Dashboard
      </Link>
    </div>
  );
};
