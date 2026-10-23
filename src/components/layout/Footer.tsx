import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { LogoMark } from '../common/Icons';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setMessage('Please enter a valid email address.');
      return;
    }
    if (!agreed) {
      setMessage('Please acknowledge the terms to subscribe.');
      return;
    }
    setMessage('Thank you for subscribing to weekly tokenomics dispatch.');
    setEmail('');
    setAgreed(false);
  };

  return (
    <footer className="app-footer">
      <div className="footer-inner">
        <div className="footer-top">
          <div className="footer-subscribe">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <LogoMark size={24} />
              <span style={{ fontWeight: 700, fontSize: 16, color: 'var(--text-heading)' }}>
                Unlock Atlas
              </span>
            </div>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: 0, lineHeight: '20px' }}>
              Institutional supply intelligence, programmatic unlock vesting schedules, and secondary float analytics.
            </p>
            <form className="footer-subscribe-form" onSubmit={handleSubmit}>
              <div className="footer-input-group">
                <input
                  type="email"
                  placeholder="Enter institutional email..."
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (message) setMessage(null);
                  }}
                  aria-label="Email address for dispatch subscription"
                />
                <button type="submit" className="btn btn-primary btn-sm">
                  Subscribe
                </button>
              </div>
              <label className="footer-checkbox-label">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => {
                    setAgreed(e.target.checked);
                    if (message) setMessage(null);
                  }}
                  required
                />
                <span>I agree to receive research publications and product alerts.</span>
              </label>
              {message && (
                <div className="footer-subscribe-msg" role="status">
                  {message}
                </div>
              )}
            </form>
          </div>

          <div className="footer-columns">
            <div>
              <div className="footer-col-title">Product</div>
              <ul className="footer-col-links">
                <li><Link to="/">Token Unlocks</Link></li>
                <li><Link to="/emission/screener">Emission Screener</Link></li>
                <li><Link to="/emission/crypto-market">Crypto Market Emission</Link></li>
                <li><Link to="/buyback/screener">Buyback Screener</Link></li>
                <li><Link to="/market-makers">Market Maker Index</Link></li>
                <li><Link to="/pricing">Pro Pricing</Link></li>
              </ul>
            </div>

            <div>
              <div className="footer-col-title">Research</div>
              <ul className="footer-col-links">
                <li><a href="#">Float Expansion Analysis</a></li>
                <li><a href="#">Vesting Cliff Risk Models</a></li>
                <li><a href="#">Market Maker Efficiency</a></li>
                <li><a href="#">Quarterly Supply Review</a></li>
              </ul>
            </div>

            <div>
              <div className="footer-col-title">Company</div>
              <ul className="footer-col-links">
                <li><a href="#">About Unlock Atlas</a></li>
                <li><a href="#">Methodology & Sources</a></li>
                <li><a href="#">Terms of Service</a></li>
                <li><a href="#">Privacy Protocol</a></li>
              </ul>
            </div>

            <div>
              <div className="footer-col-title">Social & Feeds</div>
              <ul className="footer-col-links">
                <li><a href="#">Developer Documentation</a></li>
                <li><a href="#">Telegram Alerts Bot</a></li>
                <li><a href="#">X / Twitter Dispatch</a></li>
                <li><a href="#">Community Forum</a></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} Unlock Atlas. All rights reserved. Mock data for demonstrative purposes.</span>
          <span>Designed for institutional scanning & dense analytics.</span>
        </div>
      </div>
    </footer>
  );
};
