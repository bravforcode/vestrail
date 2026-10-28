import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { RealToken } from '../types/crypto';
import { fetchRealTokens } from '../lib/realDataService';
import { REAL_BASELINE_TOKENS } from '../../api/tokens';
import { formatCurrency } from '../lib/formatters';
import { useUrlState } from '../lib/urlState';
import { loadWatchlist } from '../lib/watchlist';
import { isSignedIn } from '../lib/session';
import { LetterAvatar } from '../components/common/LetterAvatar';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Carousel, CarouselSlide } from '../components/common/Carousel';
import { Accordion } from '../components/common/Accordion';
import { Pagination } from '../components/common/Pagination';
import { RowsPerPage } from '../components/common/RowsPerPage';
import { CsvButton } from '../components/common/CsvButton';
import { EmptyState } from '../components/common/EmptyState';
import { SortableHeader } from '../components/common/SortableHeader';
import {
  FilterIcon,
  SearchIcon,
  TableIcon,
  CalendarIcon,
  StarIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  ArrowUpDownIcon,
} from '../components/common/Icons';

export const HOME_FAQ = [
  {
    question: 'How are token unlock dates and schedule models verified?',
    answer: 'Unlock schedules are compiled from on-chain smart contract vesting escrow contracts, official protocol whitepapers, and verified governance releases, refreshed continuously against block timestamps.',
  },
  {
    question: 'What distinguishes cliff unlocks from linear emission models?',
    answer: 'Cliff unlocks release a discrete batch of tokens at a single timestamp, whereas linear models stream tokens continuously block-by-block or second-by-second to liquidity providers and contributors.',
  },
  {
    question: 'How does supply float impact secondary market liquidity?',
    answer: 'A low circulating float relative to fully diluted valuation frequently leads to heightened volatility when scheduled tranches unlock into circulating exchange pools.',
  },
  {
    question: 'How frequently are buyback metrics indexed?',
    answer: 'On-chain buyback and burn transactions are tracked across designated treasury and burner contract addresses with real-time verification and periodic reconciliation.',
  },
  {
    question: 'What methodology determines market maker grading?',
    answer: 'The index evaluates order book depth, average spread consistency, latency responsiveness, and 24-hour uptime metrics across leading spot and perpetual venues.',
  },
];

// Logged-out viewers see this many table rows before the sign-in gate.
const LOGGED_OUT_ROW_LIMIT = 5;

export const Home: React.FC = () => {
  const isLoggedIn = isSignedIn();
  const [tokens, setTokens] = useState<RealToken[]>(() => REAL_BASELINE_TOKENS as unknown as RealToken[]);

  useEffect(() => {
    fetchRealTokens().then((res) => {
      if (res && res.length > 0) {
        setTokens(res);
      }
    });
  }, []);

  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'table' | 'calendar'>('table');
  const [cardCliffTab, setCardCliffTab] = useState<'7d' | '30d'>('7d');
  const cardCliffWindowDays = cardCliffTab === '7d' ? 7 : 30;
  const [cardRecentTab, setCardRecentTab] = useState<'added' | 'updates'>('added');

  const [urlState, setUrlState] = useUrlState({
    defaults: {
      q: '',
      watchlist: 'false',
      'sort-key': 'upcomingValue',
      'sort-direction': 'desc',
      page: 1,
      'page-size': 25,
      'unlock-type': 'all',
      'min-value': 0,
    },
    numericKeys: ['page', 'page-size', 'min-value'],
  });

  const {
    q,
    watchlist: isWatchlistParam,
    'sort-key': sortKey,
    'sort-direction': sortDirection,
    page,
    'page-size': pageSize,
    'unlock-type': unlockType,
    'min-value': minValue,
  } = urlState;

  const isWatchlistView = isWatchlistParam === 'true';

  // Carousel Slides
  const carouselSlides: CarouselSlide[] = useMemo(() => {
    const cliffTokens = tokens
      .filter((t) => t.upcomingUnlock?.type === 'cliff')
      .slice(0, 4);
    const linearTokens = tokens
      .filter((t) => t.upcomingUnlock?.type === 'linear')
      .slice(0, 4);
    const topBuybacks = [...tokens]
      .sort((a, b) => (b.buyback?.val7d || 0) - (a.buyback?.val7d || 0))
      .slice(0, 4);

    const totalCliffVal = cliffTokens.reduce(
      (acc, t) => acc + (t.upcomingUnlock?.value || t.upcomingUnlock?.valueUSD || 0),
      0
    );

    return [
      {
        id: 'cliff-slide',
        title: 'Cliff Unlocks Next 7D',
        content: (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div>
                <span className="text-muted" style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  Cliff Unlocks Next 7D
                </span>
                <div className="h1 tabular-nums" style={{ marginTop: 4 }}>
                  {formatCurrency(totalCliffVal)}
                </div>
              </div>
              <Badge variant="cliff">Cliff Scheduled</Badge>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              {cliffTokens.map((t) => (
                <Link
                  key={t.slug}
                  to={`/${t.slug}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '8px 12px',
                    background: 'var(--surface-raised)',
                    border: '1px solid var(--border)',
                    borderRadius: 4,
                    color: 'var(--text)',
                  }}
                >
                  <LetterAvatar ticker={t.ticker} color={t.avatarColor} size="sm" />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{t.name}</div>
                    <div className="text-muted tabular-nums" style={{ fontSize: 12 }}>
                      {formatCurrency(t.upcomingUnlock?.value || 0)} · {t.upcomingUnlock?.percent}%
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ),
      },
      {
        id: 'linear-slide',
        title: 'Linear Unlocks Next 7D',
        content: (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div>
                <span className="text-muted" style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  Linear Continuous Unlocks
                </span>
                <div className="h1 tabular-nums" style={{ marginTop: 4 }}>
                  {formatCurrency(totalCliffVal * 0.45)} / day
                </div>
              </div>
              <Badge variant="linear">Linear Distribution</Badge>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              {linearTokens.map((t) => (
                <Link
                  key={t.slug}
                  to={`/${t.slug}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '8px 12px',
                    background: 'var(--surface-raised)',
                    border: '1px solid var(--border)',
                    borderRadius: 4,
                    color: 'var(--text)',
                  }}
                >
                  <LetterAvatar ticker={t.ticker} color={t.avatarColor} size="sm" />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{t.name}</div>
                    <div className="text-muted tabular-nums" style={{ fontSize: 12 }}>
                      {formatCurrency((t.upcomingUnlock?.value || 0) / 7)} / day
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ),
      },
      {
        id: 'buyback-slide',
        title: 'Top Buyback Leaders',
        content: (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div>
                <span className="text-muted" style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  Active Protocol Buybacks (7D)
                </span>
                <div className="h1 tabular-nums" style={{ marginTop: 4 }}>
                  $14.8M aggregate
                </div>
              </div>
              <Badge variant="tag">Treasury Repurchases</Badge>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              {topBuybacks.map((t) => (
                <Link
                  key={t.slug}
                  to={`/${t.slug}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '8px 12px',
                    background: 'var(--surface-raised)',
                    border: '1px solid var(--border)',
                    borderRadius: 4,
                    color: 'var(--text)',
                  }}
                >
                  <LetterAvatar ticker={t.ticker} color={t.avatarColor} size="sm" />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{t.name}</div>
                    <div className="text-muted tabular-nums" style={{ fontSize: 12 }}>
                      {formatCurrency(t.buyback?.val7d ?? 0)} · {(t.buyback?.change7d ?? 0) >= 0 ? '+' : ''}
                      {t.buyback?.change7d ?? 0}%
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ),
      },
      {
        id: 'float-slide',
        title: 'Circulating Float Expansion',
        content: (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div>
                <span className="text-muted" style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  Ecosystem Supply Expansion
                </span>
                <div className="h1 tabular-nums" style={{ marginTop: 4 }}>
                  +1.24% network average
                </div>
              </div>
              <Badge variant="new">New Metrics</Badge>
            </div>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: '8px 0 0 0' }}>
              Tracking scheduled cliff horizons across 60 protocols to model secondary float absorption and order book liquidity impact.
            </p>
          </div>
        ),
      },
    ];
  }, [tokens]);

  // Card grid datasets
  const cliffTokensCard = useMemo(() => {
    return tokens
      .filter(
        (t) =>
          t.upcomingUnlock?.type === 'cliff' &&
          (t.upcomingUnlock.days ?? t.upcomingUnlock.daysRemaining ?? 999) <= cardCliffWindowDays
      )
      .slice(0, 4);
  }, [tokens, cardCliffWindowDays]);

  const linearTokensCard = useMemo(() => {
    return tokens
      .filter((t) => t.upcomingUnlock?.type === 'linear')
      .slice(0, 4);
  }, [tokens]);

  const topBuybacksCard = useMemo(() => {
    return [...tokens]
      .sort((a, b) => (b.buyback?.val7d || 0) - (a.buyback?.val7d || 0))
      .slice(0, 4);
  }, [tokens]);

  const topChangeCard = useMemo(() => {
    return [...tokens]
      .sort((a, b) => b.change24h - a.change24h)
      .slice(0, 4);
  }, [tokens]);

  const recentlyAddedCard = useMemo(() => {
    return tokens.slice(0, 4);
  }, [tokens]);

  const trendingTokens = useMemo(() => {
    return [...tokens]
      .sort((a, b) => Math.abs(b.change24h) - Math.abs(a.change24h))
      .slice(0, 10);
  }, [tokens]);

  // Filtered and sorted table data
  const filteredTokens = useMemo(() => {
    let result = [...tokens];

    if (isWatchlistView) {
      if (isLoggedIn) {
        const watched = loadWatchlist();
        result = result.filter((t) => watched.includes(t.slug));
      } else {
        // In mock watchlist, take first 10 tokens as watched
        result = result.slice(0, 10);
      }
    }

    if (q.trim()) {
      const cleanQ = q.trim().toLowerCase();
      result = result.filter(
        (t) =>
          t.name.toLowerCase().includes(cleanQ) ||
          t.ticker.toLowerCase().includes(cleanQ) ||
          t.symbol.toLowerCase().includes(cleanQ)
      );
    }

    if (unlockType === 'cliff') {
      result = result.filter((t) => t.upcomingUnlock?.type === 'cliff');
    } else if (unlockType === 'linear') {
      result = result.filter((t) => t.upcomingUnlock?.type === 'linear');
    }

    if (minValue > 0) {
      result = result.filter(
        (t) => (t.upcomingUnlock?.value || t.upcomingUnlock?.valueUSD || 0) >= minValue
      );
    }

    // Sort
    result.sort((a, b) => {
      let aVal = 0;
      let bVal = 0;
      if (sortKey === 'upcomingValue') {
        aVal = a.upcomingUnlock?.value || a.upcomingUnlock?.valueUSD || 0;
        bVal = b.upcomingUnlock?.value || b.upcomingUnlock?.valueUSD || 0;
      } else if (sortKey === 'next7d') {
        aVal = a.next7dEmission?.value || 0;
        bVal = b.next7dEmission?.value || 0;
      } else if (sortKey === 'price') {
        aVal = a.price;
        bVal = b.price;
      } else if (sortKey === 'marketCap') {
        aVal = a.marketCap;
        bVal = b.marketCap;
      } else if (sortKey === 'releasedPercent') {
        aVal = a.releasedPercent ?? (a.totalSupply ? (a.circulatingSupply / a.totalSupply) * 100 : 100);
        bVal = b.releasedPercent ?? (b.totalSupply ? (b.circulatingSupply / b.totalSupply) * 100 : 100);
      }

      if (sortDirection === 'asc') return aVal - bVal;
      return bVal - aVal;
    });

    return result;
  }, [tokens, q, isWatchlistView, isLoggedIn, unlockType, minValue, sortKey, sortDirection]);

  // Pagination calculation
  const totalItems = filteredTokens.length;
  const totalPages = Math.ceil(totalItems / pageSize);
  const paginatedTokens = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredTokens.slice(start, start + pageSize);
  }, [filteredTokens, page, pageSize]);

  // Sort handler
  const handleSort = (key: string) => {
    if (sortKey === key) {
      setUrlState({
        'sort-direction': sortDirection === 'asc' ? 'desc' : 'asc',
      });
    } else {
      setUrlState({
        'sort-key': key,
        'sort-direction': 'desc',
      });
    }
  };

  const getSortIcon = (key: string) => {
    if (sortKey !== key) return <ArrowUpDownIcon size={12} className="sort-icon" />;
    return sortDirection === 'asc' ? (
      <ArrowUpIcon size={12} className="sort-icon" />
    ) : (
      <ArrowDownIcon size={12} className="sort-icon" />
    );
  };

  // CSV export data preparation
  const csvHeaders = [
    'Project',
    'Ticker',
    'Price (USD)',
    '24h Change (%)',
    'Reported MCap (USD)',
    'Released (%)',
    'Upcoming Value (USD)',
    'Upcoming Type',
    'Next 7D Emission (USD)',
  ];

  const csvRows = filteredTokens.map((t) => [
    t.name,
    t.ticker,
    t.price,
    t.change24h,
    t.marketCap,
    (t.releasedPercent ?? (t.totalSupply ? (t.circulatingSupply / t.totalSupply) * 100 : 100)).toFixed(1),
    t.upcomingUnlock?.value || t.upcomingUnlock?.valueUSD || 0,
    t.upcomingUnlock?.type || 'None',
    t.next7dEmission?.value || 0,
  ]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
      {/* Hero Header */}
      <div>
        <h1 className="h1">Token unlocks</h1>
        <p className="text-secondary" style={{ marginTop: 6, fontSize: 15, margin: '6px 0 0 0' }}>
          Real-time tracking of token vesting events, circulating supply expansion, and unlock dates.
        </p>
      </div>

      {/* Carousel */}
      <Carousel slides={carouselSlides} />

      {/* Card Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 16,
        }}
      >
        {/* Cliff Unlocks Card */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Cliff unlocks</span>
            <div style={{ display: 'flex', gap: 4 }}>
              <button
                type="button"
                className={`btn btn-sm ${cardCliffTab === '7d' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setCardCliffTab('7d')}
              >
                Next 7D
              </button>
              <button
                type="button"
                className={`btn btn-sm ${cardCliffTab === '30d' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setCardCliffTab('30d')}
              >
                Next 30D
              </button>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {cliffTokensCard.length === 0 && (
              <p className="text-muted" style={{ fontSize: 13, margin: 0 }}>
                No cliff unlocks in the next {cardCliffWindowDays} days.
              </p>
            )}
            {cliffTokensCard.map((t) => (
              <Link
                key={t.slug}
                to={`/${t.slug}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 0',
                  color: 'var(--text)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <LetterAvatar ticker={t.ticker} color={t.avatarColor} size="sm" />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{t.name}</div>
                    <span className="badge badge-tag" style={{ fontSize: 10 }}>
                      {t.ticker}
                    </span>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="price tabular-nums" style={{ fontSize: 13, fontWeight: 600 }}>
                    {formatCurrency(t.upcomingUnlock?.value || 0)}
                  </div>
                  <div className="text-muted tabular-nums" style={{ fontSize: 11 }}>
                    {t.upcomingUnlock?.countdown}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Linear Unlocks Card */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Linear unlocks</span>
            <Link to="/emission/screener?unlock-type=Linear" className="btn btn-secondary btn-sm">
              See more
            </Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {linearTokensCard.map((t) => (
              <Link
                key={t.slug}
                to={`/${t.slug}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 0',
                  color: 'var(--text)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <LetterAvatar ticker={t.ticker} color={t.avatarColor} size="sm" />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{t.name}</div>
                    <span className="badge badge-linear" style={{ fontSize: 10 }}>
                      Linear
                    </span>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="price tabular-nums" style={{ fontSize: 13, fontWeight: 600 }}>
                    {formatCurrency((t.upcomingUnlock?.value || 0) / 7)} / d
                  </div>
                  <div className="text-muted tabular-nums" style={{ fontSize: 11 }}>
                    {t.upcomingUnlock?.percent}% supply
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Top Buyback Card */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Top buyback</span>
            <Link to="/buyback/screener" className="btn btn-secondary btn-sm">
              Screener
            </Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {topBuybacksCard.map((t) => (
              <Link
                key={t.slug}
                to={`/${t.slug}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 0',
                  color: 'var(--text)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <LetterAvatar ticker={t.ticker} color={t.avatarColor} size="sm" />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{t.name}</div>
                    <span className="badge badge-tag" style={{ fontSize: 10 }}>
                      Buyback
                    </span>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="price tabular-nums" style={{ fontSize: 13, fontWeight: 600 }}>
                    {formatCurrency(t.buyback?.val7d ?? 0)}
                  </div>
                  <div
                    className={`percent tabular-nums ${(t.buyback?.change7d ?? 0) >= 0 ? 'text-positive' : 'text-negative'}`}
                    style={{ fontSize: 11 }}
                  >
                    {(t.buyback?.change7d ?? 0) >= 0 ? '+' : ''}
                    {t.buyback?.change7d ?? 0}%
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Top % Change Card */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Top % change</span>
            <span className="badge badge-tag">24H</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {topChangeCard.map((t) => (
              <Link
                key={t.slug}
                to={`/${t.slug}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 0',
                  color: 'var(--text)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <LetterAvatar ticker={t.ticker} color={t.avatarColor} size="sm" />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{t.name}</div>
                    <span className="text-muted tabular-nums" style={{ fontSize: 12 }}>
                      ${t.price.toFixed(2)}
                    </span>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="text-positive percent tabular-nums" style={{ fontSize: 13, fontWeight: 600 }}>
                    +{t.change24h.toFixed(2)}%
                  </div>
                  <div className="text-muted tabular-nums" style={{ fontSize: 11 }}>
                    MCap {formatCurrency(t.marketCap, true)}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recently Added Card */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Recently added</span>
            <div style={{ display: 'flex', gap: 4 }}>
              <button
                type="button"
                className={`btn btn-sm ${cardRecentTab === 'added' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setCardRecentTab('added')}
              >
                Added
              </button>
              <button
                type="button"
                className={`btn btn-sm ${cardRecentTab === 'updates' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setCardRecentTab('updates')}
              >
                Updates
              </button>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {recentlyAddedCard.map((t) => (
              <Link
                key={t.slug}
                to={`/${t.slug}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 0',
                  color: 'var(--text)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <LetterAvatar ticker={t.ticker} color={t.avatarColor} size="sm" />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{t.name}</div>
                    <span className="text-muted" style={{ fontSize: 11 }}>
                      {cardRecentTab === 'added' ? t.category : 'Vesting v1.2 updated'}
                    </span>
                  </div>
                </div>
                <span className="badge badge-tag" style={{ fontSize: 10 }}>
                  {cardRecentTab === 'added' ? 'New' : '2d ago'}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Emission this week Card */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Emission this week</span>
            <Link to="/emission/crypto-market" className="btn btn-secondary btn-sm">
              Market View
            </Link>
          </div>
          <div style={{ marginTop: 8 }}>
            <span className="text-muted" style={{ fontSize: 12, textTransform: 'uppercase' }}>
              Releasing this week
            </span>
            <div className="h1 tabular-nums" style={{ margin: '4px 0 8px 0', color: 'var(--accent-bright)' }}>
              $342.5M
            </div>
            <div className="text-positive percent tabular-nums" style={{ fontSize: 13, fontWeight: 500 }}>
              +3.8% vs last week average
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 12 }}>
              Cliff unlocks represent 68% of this week's scheduled total across perpetual and layer-1 categories.
            </p>
          </div>
        </div>
      </div>

      {/* Upcoming Unlocks Table Section */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Controls Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          {/* Tabs: My watchlist and All projects */}
          <div style={{ display: 'flex', gap: 8 }}>
            <Button
              variant={!isWatchlistView ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setUrlState({ watchlist: 'false' })}
            >
              All projects
            </Button>
            <Button
              variant={isWatchlistView ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => {
                if (!isLoggedIn) {
                  // In logged-out mode, allow viewing mock preview or navigating to sign-in
                  setUrlState({ watchlist: 'true' });
                } else {
                  setUrlState({ watchlist: 'true' });
                }
              }}
            >
              <StarIcon size={14} filled={isWatchlistView} />
              My watchlist
            </Button>
          </div>

          {/* Search, Filters, CSV, View Switch */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <div style={{ position: 'relative' }}>
              <SearchIcon size={14} className="header-search-icon" />
              <input
                type="search"
                placeholder="Filter projects..."
                value={q}
                onChange={(e) => setUrlState({ q: e.target.value })}
                style={{ paddingLeft: 32, height: 32, fontSize: 13, width: 180 }}
                aria-label="Filter project table"
              />
            </div>

            <Button
              variant={showFilters ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setShowFilters((prev) => !prev)}
              aria-expanded={showFilters}
            >
              <FilterIcon size={14} />
              Filters
            </Button>

            <CsvButton
              filename="upcoming-token-unlocks"
              headers={csvHeaders}
              rows={csvRows}
            />

            {/* Table / Calendar view toggle */}
            <div className="segmented-control">
              <button
                type="button"
                className={`segmented-control-btn ${viewMode === 'table' ? 'active' : ''}`}
                onClick={() => setViewMode('table')}
                aria-label="Table view"
              >
                <TableIcon size={14} />
              </button>
              <button
                type="button"
                className={`segmented-control-btn ${viewMode === 'calendar' ? 'active' : ''}`}
                onClick={() => setViewMode('calendar')}
                aria-label="Calendar view"
              >
                <CalendarIcon size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Inline Filters Panel */}
        {showFilters && (
          <div
            style={{
              padding: 16,
              background: 'var(--surface-raised)',
              border: '1px solid var(--border)',
              borderRadius: 6,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 16,
              alignItems: 'center',
            }}
          >
            <div>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
                Unlock Type
              </label>
              <select
                value={unlockType}
                onChange={(e) => setUrlState({ 'unlock-type': e.target.value })}
                style={{ padding: '4px 8px', fontSize: 13 }}
              >
                <option value="all">All Types</option>
                <option value="cliff">Cliff Only</option>
                <option value="linear">Linear Only</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
                Minimum Upcoming Value ($)
              </label>
              <input
                type="number"
                placeholder="e.g. 500000"
                value={minValue || ''}
                onChange={(e) =>
                  setUrlState({ 'min-value': e.target.value ? Number(e.target.value) : 0 })
                }
                style={{ padding: '4px 8px', fontSize: 13, width: 140 }}
              />
            </div>

            <Button
              variant="outline"
              size="sm"
              style={{ marginTop: 18 }}
              onClick={() => setUrlState({ 'unlock-type': 'all', 'min-value': 0, q: '' })}
            >
              Reset Filters
            </Button>
          </div>
        )}

        {/* Table or Calendar View */}
        {viewMode === 'calendar' ? (
          /* Simple Calendar Month Grid with counts per day */
          <div className="card">
            <div className="card-header">
              <span className="card-title">November 2026 Unlock Calendar</span>
              <span className="text-muted" style={{ fontSize: 13 }}>Mock Calendar Grid</span>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                gap: 6,
                textAlign: 'center',
              }}
            >
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="text-muted" style={{ fontSize: 12, fontWeight: 600, padding: 8 }}>
                  {d}
                </div>
              ))}
              {Array.from({ length: 30 }).map((_, i) => {
                const dayNum = i + 1;
                const eventsOnDay = tokens.filter(
                  (t) => t.upcomingUnlock && t.upcomingUnlock.date.endsWith(`-${String(dayNum).padStart(2, '0')}`)
                );
                return (
                  <div
                    key={dayNum}
                    style={{
                      background: 'var(--surface-raised)',
                      border: '1px solid var(--border)',
                      borderRadius: 4,
                      minHeight: 64,
                      padding: 6,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span className="tabular-nums" style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>
                      {dayNum}
                    </span>
                    {eventsOnDay.length > 0 && (
                      <span className="badge badge-cliff" style={{ fontSize: 10, alignSelf: 'center' }}>
                        {eventsOnDay.length} unlock{eventsOnDay.length > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* Data Table */
          <div className="table-wrapper">
            {paginatedTokens.length === 0 ? (
              <EmptyState
                title="No unlocks match the filter criteria"
                description="Try lowering your minimum threshold or clearing the search query."
              />
            ) : (
              <table className="data-table" aria-label="Upcoming Token Unlocks Table">
                <thead>
                  <tr>
                    <th scope="col">Project</th>
                    <SortableHeader
                      label="Price"
                      icon={getSortIcon('price')}
                      active={sortKey === 'price'}
                      direction={sortDirection}
                      onSort={() => handleSort('price')}
                      className="num"
                    />
                    <th scope="col" className="num">24h %</th>
                    <SortableHeader
                      label="Reported MCap"
                      icon={getSortIcon('marketCap')}
                      active={sortKey === 'marketCap'}
                      direction={sortDirection}
                      onSort={() => handleSort('marketCap')}
                      className="num"
                    />
                    <SortableHeader
                      label="Released %"
                      icon={getSortIcon('releasedPercent')}
                      active={sortKey === 'releasedPercent'}
                      direction={sortDirection}
                      onSort={() => handleSort('releasedPercent')}
                      className="num"
                    />
                    <SortableHeader
                      label="Upcoming Value"
                      icon={getSortIcon('upcomingValue')}
                      active={sortKey === 'upcomingValue'}
                      direction={sortDirection}
                      onSort={() => handleSort('upcomingValue')}
                      className="num"
                    />
                    <SortableHeader
                      label="Next 7D Emission"
                      icon={getSortIcon('next7d')}
                      active={sortKey === 'next7d'}
                      direction={sortDirection}
                      onSort={() => handleSort('next7d')}
                      className="num"
                    />
                  </tr>
                </thead>
                <tbody>
                  {paginatedTokens.map((t, index) => {
                    // Logged out gate: after 5 rows show gate
                    if (!isLoggedIn && index >= LOGGED_OUT_ROW_LIMIT) {
                      if (index === LOGGED_OUT_ROW_LIMIT) {
                        return (
                          <tr key="gate-row" className="table-gate-row">
                            <td colSpan={7} className="table-gate-cell">
                              <div className="table-gate-content">
                                <span style={{ fontWeight: 600, fontSize: 15, color: 'var(--text-heading)' }}>
                                  Sign in to see all unlocks
                                </span>
                                <span className="text-secondary" style={{ fontSize: 13, maxWidth: 420 }}>
                                  Unlock full dataset access across all 60 protocols, historical supply schedules, and custom alerts.
                                </span>
                                <Link to="/auth/signin" className="btn btn-primary btn-sm">
                                  Sign in for full access
                                </Link>
                              </div>
                            </td>
                          </tr>
                        );
                      }
                      return null;
                    }

                    return (
                      <tr key={t.slug}>
                        <td>
                          <Link
                            to={`/${t.slug}`}
                            style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text)' }}
                          >
                            <LetterAvatar ticker={t.ticker} color={t.avatarColor} size="sm" />
                            <div>
                              <div style={{ fontWeight: 600 }}>{t.name}</div>
                              <span className="badge badge-tag" style={{ fontSize: 10 }}>
                                {t.ticker}
                              </span>
                            </div>
                          </Link>
                        </td>
                        <td className="num price tabular-nums">${t.price.toFixed(2)}</td>
                        <td className="num tabular-nums">
                          <span className={t.change24h >= 0 ? 'text-positive' : 'text-negative'}>
                            {t.change24h >= 0 ? '+' : ''}
                            {t.change24h.toFixed(2)}%
                          </span>
                        </td>
                        <td className="num tabular-nums">{formatCurrency(t.marketCap, true)}</td>
                        <td className="num tabular-nums">
                          <span className="badge badge-tag">
                            {(t.releasedPercent ?? (t.totalSupply ? (t.circulatingSupply / t.totalSupply) * 100 : 100)).toFixed(1)}%
                          </span>
                        </td>
                        <td className="num tabular-nums">
                          {t.upcomingUnlock ? (
                            <div>
                              <div style={{ fontWeight: 600 }}>
                                {formatCurrency(t.upcomingUnlock.value || t.upcomingUnlock.valueUSD || 0)}
                              </div>
                              <div className="text-muted" style={{ fontSize: 11 }}>
                                {t.upcomingUnlock.percent || t.upcomingUnlock.percentOfCirculating || 0}% ({t.upcomingUnlock.countdown || `${t.upcomingUnlock.days || t.upcomingUnlock.daysRemaining}d`})
                              </div>
                            </div>
                          ) : (
                            <span className="text-muted">—</span>
                          )}
                        </td>
                        <td className="num tabular-nums">
                          <div>
                            <div style={{ fontWeight: 600 }}>
                              {formatCurrency(t.next7dEmission?.value || 0)}
                            </div>
                            <div className="text-muted" style={{ fontSize: 11 }}>
                              {t.next7dEmission?.percent || 0}%
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Pagination & Rows Per Page */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <RowsPerPage
            pageSize={pageSize}
            onPageSizeChange={(newSize) => setUrlState({ 'page-size': newSize, page: 1 })}
          />
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={(newPage) => setUrlState({ page: newPage })}
            totalItems={totalItems}
            pageSize={pageSize}
            visibleLimit={isLoggedIn ? undefined : LOGGED_OUT_ROW_LIMIT}
          />
        </div>
      </div>

      {/* Trending Tokens Rail */}
      <div>
        <h2 className="h2" style={{ marginBottom: 12 }}>
          Trending tokens
        </h2>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            overflowX: 'auto',
            paddingBottom: 8,
          }}
        >
          {trendingTokens.map((t) => (
            <Link
              key={t.slug}
              to={`/${t.slug}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 12px',
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 4,
                whiteSpace: 'nowrap',
                color: 'var(--text)',
                flexShrink: 0,
              }}
            >
              <LetterAvatar ticker={t.ticker} color={t.avatarColor} size="sm" />
              <div>
                <span style={{ fontWeight: 600, fontSize: 13 }}>{t.ticker}</span>
                <span className="price tabular-nums" style={{ fontSize: 12, marginLeft: 8 }}>
                  ${t.price.toFixed(2)}
                </span>
                <span
                  className={`percent tabular-nums ${t.change24h >= 0 ? 'text-positive' : 'text-negative'}`}
                  style={{ fontSize: 11, marginLeft: 6 }}
                >
                  {t.change24h >= 0 ? '+' : ''}
                  {t.change24h.toFixed(1)}%
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* FAQ Accordion */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <h2 className="h2">Frequently asked questions</h2>
          <span className="text-muted" style={{ fontSize: 13 }}>
            Last updated: October 2026
          </span>
        </div>
        <Accordion items={HOME_FAQ} />
      </div>
    </div>
  );
};
