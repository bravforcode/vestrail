import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CloseIcon } from '../common/Icons';

export const PromoBar: React.FC = () => {
  const [dismissed, setDismissed] = useState<boolean>(true); // default hidden until checked

  useEffect(() => {
    try {
      const isDismissed = localStorage.getItem('ua.promo_dismissed') === '1';
      setDismissed(isDismissed);
    } catch {
      setDismissed(false);
    }
  }, []);

  const handleDismiss = () => {
    try {
      localStorage.setItem('ua.promo_dismissed', '1');
    } catch {
      // ignore localStorage errors
    }
    setDismissed(true);
  };

  if (dismissed) return null;

  return (
    <div className="promo-bar" role="banner" aria-label="Announcement">
      <div className="promo-bar-content">
        <span>Explore programmatic token schedule integrations and real-time alerts with our developer API sandbox.</span>
        <Link to="/pricing" className="promo-bar-cta">
          Explore API Access
        </Link>
      </div>
      <button
        type="button"
        className="promo-bar-close"
        onClick={handleDismiss}
        aria-label="Dismiss banner"
      >
        <CloseIcon size={14} />
      </button>
    </div>
  );
};
