import React from 'react';
import { NavLink } from 'react-router-dom';

const SECTION_TABS = [
  { label: 'Token Unlocks', path: '/' },
  { label: 'Stock Screener (3-10%)', path: '/stock/screener' },
  { label: 'Emission Screener', path: '/emission/screener' },
  { label: 'Crypto Market Emission', path: '/emission/crypto-market' },
  { label: 'Buyback Screener', path: '/buyback/screener' },
  { label: 'Market Makers', path: '/market-makers' },
  { label: 'Alerts', path: '/alerts' },
  { label: 'Pricing', path: '/pricing' },
];

export const SectionTabs: React.FC = () => {
  return (
    <nav className="section-tabs-bar" aria-label="Main Section Navigation">
      <div className="section-tabs-inner">
        {SECTION_TABS.map((tab) => (
          <NavLink
            key={tab.path}
            to={tab.path}
            end={tab.path === '/'}
            className={({ isActive }) => `section-tab-link ${isActive ? 'active' : ''}`}
          >
            {tab.label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};
