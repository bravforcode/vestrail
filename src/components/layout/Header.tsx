import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogoMark, SearchIcon } from '../common/Icons';
import { LetterAvatar } from '../common/LetterAvatar';
import { MockBadge } from './MockBadge';
import { searchTokens, TokenData } from '../../data/mock';

export const Header: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<TokenData[]>([]);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Check session in localStorage
  useEffect(() => {
    try {
      setIsLoggedIn(localStorage.getItem('ua.session') === '1');
    } catch {
      setIsLoggedIn(false);
    }
  }, [location.pathname]);

  // Handle outside click for search dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setSearchQuery(q);
    if (q.trim().length > 0) {
      const results = searchTokens(q).slice(0, 8);
      setSearchResults(results);
      setIsSearchOpen(true);
    } else {
      setSearchResults([]);
      setIsSearchOpen(false);
    }
  };

  const handleSelectToken = (slug: string) => {
    setIsSearchOpen(false);
    setSearchQuery('');
    navigate(`/${slug}`);
  };

  const handleSignOut = () => {
    try {
      localStorage.removeItem('ua.session');
    } catch {
      // ignore
    }
    setIsLoggedIn(false);
    navigate('/');
  };

  const isDataPage = location.pathname !== '/pricing';

  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="header-left">
          <Link to="/" className="header-logo" aria-label="Unlock Atlas Home">
            <LogoMark size={28} />
            <span>Unlock Atlas</span>
          </Link>
          {isDataPage && <MockBadge />}
        </div>

        <div className="header-search" ref={searchContainerRef}>
          <SearchIcon size={16} className="header-search-icon" />
          <input
            type="search"
            className="header-search-input"
            placeholder="Search any token (e.g. Aetheris)..."
            value={searchQuery}
            onChange={handleSearchChange}
            onFocus={() => {
              if (searchQuery.trim().length > 0) setIsSearchOpen(true);
            }}
            aria-label="Search tokens"
            aria-expanded={isSearchOpen}
            aria-autocomplete="list"
          />

          {isSearchOpen && searchResults.length > 0 && (
            <div className="header-search-results" role="listbox">
              {searchResults.map((t) => (
                <button
                  key={t.slug}
                  type="button"
                  className="header-search-item"
                  style={{ width: '100%', textAlign: 'left', background: 'transparent' }}
                  onClick={() => handleSelectToken(t.slug)}
                  role="option"
                  aria-selected="false"
                >
                  <LetterAvatar ticker={t.ticker} color={t.avatarColor} size="sm" />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontWeight: 600, color: 'var(--text-heading)' }}>
                        {t.name}
                      </span>
                      <span className="badge badge-tag">{t.ticker}</span>
                    </div>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      Rank #{t.rank} · {t.category}
                    </span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className="price tabular-nums" style={{ display: 'block', fontWeight: 600 }}>
                      ${t.price.toFixed(2)}
                    </span>
                    <span
                      className={`percent tabular-nums ${t.change24h >= 0 ? 'text-positive' : 'text-negative'}`}
                      style={{ fontSize: 11 }}
                    >
                      {t.change24h >= 0 ? '+' : ''}
                      {t.change24h.toFixed(2)}%
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="header-right">
          {isLoggedIn ? (
            <div className="user-profile">
              <div
                className="letter-avatar letter-avatar-sm"
                style={{ backgroundColor: 'var(--surface-raised)', border: '1px solid var(--border)' }}
                title="Signed In User"
              >
                UA
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleSignOut}
              >
                Log out
              </button>
            </div>
          ) : (
            <div className="header-auth">
              <Link to="/auth/signin" className="btn btn-secondary btn-sm">
                Log in
              </Link>
              <Link to="/pricing" className="btn btn-primary btn-sm">
                Get Pro
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
