import React, { useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { HomeIcon, StarIcon, SearchIcon, BookIcon, MenuIcon, CloseIcon } from '../common/Icons';

export const BottomTabBar: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const toggleMenu = () => setMenuOpen((prev) => !prev);
  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      {menuOpen && (
        <div className="inline-menu-panel" role="region" aria-label="Explore Routes Navigation">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <span style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-heading)' }}>
              All Platform Routes
            </span>
            <button
              type="button"
              className="btn btn-icon btn-secondary btn-sm"
              onClick={closeMenu}
              aria-label="Close route directory"
            >
              <CloseIcon size={14} />
            </button>
          </div>
          <div className="inline-menu-grid">
            <Link to="/" className="inline-menu-link" onClick={closeMenu}>
              Home Dashboard
            </Link>
            <Link to="/emission/screener" className="inline-menu-link" onClick={closeMenu}>
              Emission Screener
            </Link>
            <Link to="/emission/crypto-market" className="inline-menu-link" onClick={closeMenu}>
              Crypto Market Emission
            </Link>
            <Link to="/emission/compare" className="inline-menu-link" onClick={closeMenu}>
              Compare Emission
            </Link>
            <Link to="/emission/inflation" className="inline-menu-link" onClick={closeMenu}>
              Compare Inflation
            </Link>
            <Link to="/buyback/screener" className="inline-menu-link" onClick={closeMenu}>
              Buyback Screener
            </Link>
            <Link to="/buyback/compare" className="inline-menu-link" onClick={closeMenu}>
              Compare Buyback
            </Link>
            <Link to="/market-makers" className="inline-menu-link" onClick={closeMenu}>
              Market Maker Index
            </Link>
            <Link to="/alerts" className="inline-menu-link" onClick={closeMenu}>
              Alerts & Watchlist
            </Link>
            <Link to="/pricing" className="inline-menu-link" onClick={closeMenu}>
              Pro Pricing & Plans
            </Link>
            <Link to="/auth/signin" className="inline-menu-link" onClick={closeMenu}>
              Sign In (Sandbox)
            </Link>
            <Link to="/aetheris" className="inline-menu-link" onClick={closeMenu}>
              Featured Token (Aetheris)
            </Link>
          </div>
        </div>
      )}

      <nav className="bottom-tab-bar" aria-label="Mobile Navigation">
        <NavLink
          to="/"
          end
          className={({ isActive }) => `bottom-tab-item ${isActive ? 'active' : ''}`}
          onClick={closeMenu}
        >
          <HomeIcon size={18} />
          <span>Home</span>
        </NavLink>

        <NavLink
          to="/alerts?tab=watchlist"
          className={({ isActive }) => `bottom-tab-item ${isActive || location.search.includes('watchlist') ? 'active' : ''}`}
          onClick={closeMenu}
        >
          <StarIcon size={18} />
          <span>Watchlist</span>
        </NavLink>

        <NavLink
          to="/emission/screener"
          className={({ isActive }) => `bottom-tab-item ${isActive ? 'active' : ''}`}
          onClick={closeMenu}
        >
          <SearchIcon size={18} />
          <span>Search</span>
        </NavLink>

        <NavLink
          to="/aetheris/updates"
          className={({ isActive }) => `bottom-tab-item ${isActive ? 'active' : ''}`}
          onClick={closeMenu}
        >
          <BookIcon size={18} />
          <span>Updates</span>
        </NavLink>

        <button
          type="button"
          className={`bottom-tab-item ${menuOpen ? 'active' : ''}`}
          onClick={toggleMenu}
          aria-expanded={menuOpen}
          aria-label="Toggle route directory menu"
        >
          <MenuIcon size={18} />
          <span>Menu</span>
        </button>
      </nav>
    </>
  );
};
