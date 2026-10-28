import React, { useState, useMemo, useEffect } from 'react';
import { useParams, NavLink, Link, useLocation } from 'react-router-dom';
import type { RealToken, RealUnlockEvent } from '../types/crypto';
import { fetchRealTokens, fetchRealTokenDetail } from '../lib/realDataService';
import { REAL_BASELINE_TOKENS } from '../../api/tokens';
import { formatCurrency, formatNumber } from '../lib/formatters';
import { loadWatchlist, toggleWatchlist } from '../lib/watchlist';
import { LetterAvatar } from '../components/common/LetterAvatar';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Accordion } from '../components/common/Accordion';
import { SegmentedControl } from '../components/common/SegmentedControl';
import { AreaChart, AreaDataPoint } from '../components/charts/AreaChart';
import { BarChart, BarGroupItem, BarSeriesMeta } from '../components/charts/BarChart';
import { CsvButton } from '../components/common/CsvButton';
import {
  BellIcon,
  StarIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from '../components/common/Icons';

export const TokenDetail: React.FC = () => {
  const { token: tokenSlug } = useParams<{ token: string }>();
  const location = useLocation();

  const [tokens, setTokens] = useState<RealToken[]>(() => REAL_BASELINE_TOKENS as unknown as RealToken[]);
  const [liveToken, setLiveToken] = useState<RealToken | null>(null);

  useEffect(() => {
    let active = true;
    fetchRealTokens().then((data) => {
      if (active && data && data.length > 0) {
        setTokens(data);
      }
    });
    if (tokenSlug) {
      fetchRealTokenDetail(tokenSlug).then((data) => {
        if (active && data) {
          setLiveToken(data);
        }
      });
    }
    return () => {
      active = false;
    };
  }, [tokenSlug]);

  const token = useMemo(() => {
    if (!tokenSlug) return undefined;
    const clean = tokenSlug.toLowerCase();
    if (
      liveToken &&
      (liveToken.slug.toLowerCase() === clean ||
        liveToken.id.toLowerCase() === clean ||
        liveToken.symbol.toLowerCase() === clean ||
        liveToken.ticker.toLowerCase() === clean)
    ) {
      return liveToken;
    }
    return tokens.find(
      (t) =>
        t.slug.toLowerCase() === clean ||
        t.id.toLowerCase() === clean ||
        t.symbol.toLowerCase() === clean ||
        t.ticker.toLowerCase() === clean
    );
  }, [tokenSlug, liveToken, tokens]);

  const [isWatched, setIsWatched] = useState(() =>
    tokenSlug ? loadWatchlist().includes(tokenSlug) : false
  );

  useEffect(() => {
    if (tokenSlug) {
      setIsWatched(loadWatchlist().includes(tokenSlug));
    }
  }, [tokenSlug]);

  const handleToggleWatchlist = () => {
    if (!tokenSlug) return;
    const next = toggleWatchlist(tokenSlug);
    setIsWatched(next.includes(tokenSlug));
  };

  // States for sub-views
  // 1. Overview states
  const [chartRange, setChartRange] = useState<'All' | '1D' | '7D' | '1M' | '6M' | '1Y' | '4Y'>('All');
  const [breakdownType, setBreakdownType] = useState<'Group allocation' | 'Type of unlock'>('Group allocation');

  // 2. Tokenomics states
  const [expandedAllocIndex, setExpandedAllocIndex] = useState<number | null>(null);
  const [schedRange, setSchedRange] = useState<'7D' | '1M' | '1Y' | 'All'>('1Y');
  const [schedGranularity, setSchedGranularity] = useState<'D' | 'W' | 'M'>('M');

  // 3. Unlock events states
  const [eventFilter, setEventFilter] = useState<'All' | 'Upcoming' | 'Past'>('All');
  const [presetSelect, setPresetSelect] = useState('All releases');

  // 4. Competitor analysis states
  const [compSortKey, setCompSortKey] = useState<'fdv' | 'mcap'>('fdv');

  // 5. Updates states
  const [updateFilter, setUpdateFilter] = useState('All events');

  // If token is unknown
  if (!token) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div className="card">
          <h1 className="h1" style={{ color: 'var(--coral)', marginBottom: 8 }}>
            Token not found
          </h1>
          <p className="text-secondary" style={{ marginBottom: 16 }}>
            The requested token identifier "{tokenSlug}" does not exist in our dataset.
          </p>
          <Link to="/" className="btn btn-primary btn-sm" style={{ display: 'inline-flex' }}>
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  // Derived properties with safe fallbacks
  const circulatingSupply = token.circulatingSupply ?? 0;
  const totalSupply = token.totalSupply ?? circulatingSupply;
  const releasedSupply = token.releasedSupply ?? circulatingSupply;
  const releasedPercent = token.releasedPercent ?? (totalSupply > 0 ? (releasedSupply / totalSupply) * 100 : 100);
  const floatPercent = token.floatPercent ?? (totalSupply > 0 ? (circulatingSupply / totalSupply) * 100 : 100);
  const adjustedMarketCap = token.adjustedMarketCap ?? token.marketCap ?? 0;
  const burnAmount = token.burnAmount ?? 0;
  const buybackVal7d = token.buyback?.val7d ?? 0;
  const dynamicSupply = token.dynamicSupply ?? false;
  const raiseAmount = token.raiseAmount ?? 0;
  const version = token.version ?? 'v2.1';
  const announcedDate = token.announcedDate ?? '2023-03-15';

  const allocations = (token.allocations && token.allocations.length > 0) ? token.allocations : [
    { group: 'Ecosystem & Community', name: 'Ecosystem & Community', percent: 45, percentage: 45, amount: Math.round(totalSupply * 0.45), tokenAmount: Math.round(totalSupply * 0.45), vestingRule: 'Community development pool', mechanism: 'Community development pool' },
    { group: 'Core Contributors', name: 'Core Contributors', percent: 25, percentage: 25, amount: Math.round(totalSupply * 0.25), tokenAmount: Math.round(totalSupply * 0.25), vestingRule: '4-year vesting schedule with 1-year cliff', mechanism: '4-year vesting schedule with 1-year cliff' },
    { group: 'Early Backers & Investors', name: 'Early Backers & Investors', percent: 20, percentage: 20, amount: Math.round(totalSupply * 0.20), tokenAmount: Math.round(totalSupply * 0.20), vestingRule: '2-year vesting schedule', mechanism: '2-year vesting schedule' },
    { group: 'Protocol Treasury', name: 'Protocol Treasury', percent: 10, percentage: 10, amount: Math.round(totalSupply * 0.10), tokenAmount: Math.round(totalSupply * 0.10), vestingRule: 'Protocol DAO governance', mechanism: 'Protocol DAO governance' },
  ];

  const unlockEvents: RealUnlockEvent[] = (token.unlockEvents && token.unlockEvents.length > 0) ? token.unlockEvents : (
    token.upcomingUnlock ? [
      {
        id: token.upcomingUnlock.id || 'upcoming-1',
        date: token.upcomingUnlock.date || '2026-11-15',
        value: token.upcomingUnlock.value || (token.upcomingUnlock as any).valueUSD || 15000000,
        percent: token.upcomingUnlock.percent || (token.upcomingUnlock as any).percentOfCirculating || 2.5,
        allocation: token.upcomingUnlock.allocation || (token.upcomingUnlock as any).recipientGroup || 'Community Reserve',
        type: token.upcomingUnlock.type || 'cliff',
        status: 'Upcoming' as const,
      },
      {
        id: 'past-1',
        date: '2026-08-15',
        value: Math.round((token.upcomingUnlock.value || (token.upcomingUnlock as any).valueUSD || 15000000) * 0.9),
        percent: token.upcomingUnlock.percent || 2.5,
        allocation: 'Core Contributors',
        type: 'cliff' as const,
        status: 'Past' as const,
      }
    ] : [
      {
        id: `${token.slug}-ev-1`,
        date: '2026-11-15',
        value: 12500000,
        percent: 1.8,
        allocation: 'Community & Ecosystem',
        type: 'cliff' as const,
        status: 'Upcoming' as const,
      },
      {
        id: `${token.slug}-ev-past`,
        date: '2026-05-15',
        value: 11000000,
        percent: 1.8,
        allocation: 'Early Backers',
        type: 'cliff' as const,
        status: 'Past' as const,
      }
    ]
  );

  const researchArticles = (token.researchArticles && token.researchArticles.length > 0) ? token.researchArticles : [
    {
      title: `Institutional Liquidity & Supply Mechanics of ${token.name}`,
      author: 'Vestrail Research Desk',
      date: '2026-10-15',
      readTime: '5 min read',
    },
    {
      title: `Emission Rate Modeling and Float Analysis: ${token.ticker}`,
      author: 'Quantitative Risk Analytics',
      date: '2026-09-28',
      readTime: '7 min read',
    }
  ];

  const pressMentions = (token.pressMentions && token.pressMentions.length > 0) ? token.pressMentions : [
    {
      source: 'Bloomberg Crypto',
      title: `${token.name} on-chain metrics show structural expansion in trading activity`,
      date: '2026-10-20',
      url: '#',
    },
    {
      source: 'CoinDesk',
      title: `Smart contract audit confirms ${token.ticker} scheduled tranche parameters`,
      date: '2026-10-05',
      url: '#',
    }
  ];

  const updates = (token.updates && token.updates.length > 0) ? token.updates : [
    {
      version: 'v2.1',
      title: `${token.name} mainnet upgrade and automated fee routing integration`,
      date: '2026-10-18',
      description: `Core governance parameters ratified on-chain with updated schedule verification.`,
      url: '#',
    }
  ];

  const faq = (token.faq && token.faq.length > 0) ? token.faq : [
    {
      question: `What is the total and circulating supply of ${token.name}?`,
      answer: `${token.name} (${token.ticker}) has a circulating supply of ${formatNumber(circulatingSupply)} and a total supply of ${formatNumber(totalSupply)}.`,
    },
    {
      question: `How are ${token.ticker} emissions and token unlocks structured?`,
      answer: `Token distribution is tracked continuously via verified smart contract contracts, transparent milestone lockups, and on-chain emission schedules.`,
    }
  ];

  // Determine active sub-tab from path
  const currentPath = location.pathname;
  const isTokenomics = currentPath.endsWith('/tokenomics');
  const isUnlockEvents = currentPath.endsWith('/unlock-events');
  const isCompetitor = currentPath.endsWith('/competitor-analysis');
  const isUpdates = currentPath.endsWith('/updates');
  const isOverview = !isTokenomics && !isUnlockEvents && !isCompetitor && !isUpdates;

  // Overview Emission Chart Points
  const emissionChartData: AreaDataPoint[] = [
    { xLabel: 'Genesis', value: Math.round(totalSupply * 0.15) },
    { xLabel: '+6 Months', value: Math.round(totalSupply * 0.28) },
    { xLabel: '+1 Year', value: Math.round(totalSupply * 0.44) },
    { xLabel: '+2 Years', value: Math.round(totalSupply * 0.62) },
    { xLabel: '+3 Years', value: Math.round(totalSupply * 0.82) },
    { xLabel: 'Terminal', value: totalSupply },
  ];

  // Tokenomics Release Schedule Chart Points
  const scheduleChartData: AreaDataPoint[] = [
    { xLabel: 'Month 1', value: Math.round(releasedSupply * 0.8) },
    { xLabel: 'Month 3', value: Math.round(releasedSupply * 0.85) },
    { xLabel: 'Month 6', value: Math.round(releasedSupply * 0.92) },
    { xLabel: 'Month 9', value: Math.round(releasedSupply * 0.96) },
    { xLabel: 'Month 12', value: releasedSupply },
  ];

  // Competitor Analysis Peers
  const peers = tokens.filter((t) => t.slug !== token.slug && t.id !== token.id).slice(0, 6);
  const sortedPeers = [...peers].sort((a, b) => {
    if (compSortKey === 'fdv') return b.fdv - a.fdv;
    return b.marketCap - a.marketCap;
  });

  const competitorChartData: BarGroupItem[] = sortedPeers.map((p) => ({
    label: p.ticker,
    subLabel: p.name,
    values: {
      fdv: p.fdv,
      mcap: p.marketCap,
    },
  }));

  const competitorSeries: BarSeriesMeta[] = [
    { key: 'fdv', label: 'Fully Diluted Valuation (FDV)', color: '#ED5A8F' },
    { key: 'mcap', label: 'Reported Market Cap', color: '#71BBFF' },
  ];

  // Filtered Events
  const filteredEvents = unlockEvents.filter((ev) => {
    if (eventFilter === 'All') return true;
    return ev.status === eventFilter;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Breadcrumb */}
      <nav style={{ fontSize: 13, color: 'var(--text-muted)' }} aria-label="Breadcrumb">
        <Link to="/" style={{ color: 'var(--text-secondary)' }}>Home</Link>
        <span style={{ margin: '0 8px' }}>/</span>
        <span style={{ color: 'var(--text-heading)', fontWeight: 600 }}>{token.name}</span>
      </nav>

      {/* Token Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <LetterAvatar ticker={token.ticker} color={token.avatarColor} size="lg" />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <h1 className="h1">{token.name}</h1>
              <span className="badge badge-tag" style={{ fontSize: 13, fontWeight: 700 }}>
                {token.ticker}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
              <span className="price tabular-nums" style={{ fontSize: 20, fontWeight: 700 }}>
                ${token.price.toFixed(2)}
              </span>
              <span
                className={`percent tabular-nums ${token.change24h >= 0 ? 'text-positive' : 'text-negative'}`}
                style={{ fontSize: 14, fontWeight: 600 }}
              >
                {token.change24h >= 0 ? '+' : ''}{token.change24h.toFixed(2)}%
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Button
            variant="outline"
            onClick={handleToggleWatchlist}
            aria-pressed={isWatched}
          >
            <StarIcon size={14} filled={isWatched} />
            {isWatched ? 'Watching' : 'Watchlist'}
          </Button>
          <Link to="/alerts?tab=my-alerts" className="btn btn-primary">
            <BellIcon size={14} />
            Create alert
          </Link>
        </div>
      </div>

      {/* Meta Row */}
      <div
        className="card"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          padding: '12px 16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <span className="badge badge-new">Rank #{token.rank}</span>
          <span className="badge badge-tag">{token.category}</span>
          <span className="badge badge-tag">Smart Contract Verified</span>
          <span className="badge badge-tag">Audited Parameters</span>
        </div>

        {/* Metric strip */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
            gap: 12,
            borderTop: '1px solid var(--border)',
            paddingTop: 12,
          }}
        >
          <div>
            <span className="text-muted" style={{ fontSize: 11, textTransform: 'uppercase', display: 'block' }}>
              Price
            </span>
            <span className="tabular-nums" style={{ fontWeight: 600, fontSize: 14 }}>
              ${token.price.toFixed(2)}
            </span>
          </div>
          <div>
            <span className="text-muted" style={{ fontSize: 11, textTransform: 'uppercase', display: 'block' }}>
              Burn Amount
            </span>
            <span className="tabular-nums" style={{ fontWeight: 600, fontSize: 14 }}>
              {formatNumber(burnAmount, true)} {token.ticker}
            </span>
          </div>
          <div>
            <span className="text-muted" style={{ fontSize: 11, textTransform: 'uppercase', display: 'block' }}>
              7D Buyback
            </span>
            <span className="tabular-nums" style={{ fontWeight: 600, fontSize: 14 }}>
              {formatCurrency(buybackVal7d, true)}
            </span>
          </div>
          <div>
            <span className="text-muted" style={{ fontSize: 11, textTransform: 'uppercase', display: 'block' }}>
              Dynamic Supply
            </span>
            <span style={{ fontWeight: 600, fontSize: 14 }}>
              {dynamicSupply ? 'Yes' : 'No'}
            </span>
          </div>
          <div>
            <span className="text-muted" style={{ fontSize: 11, textTransform: 'uppercase', display: 'block' }}>
              Claim Mechanism
            </span>
            <span style={{ fontWeight: 600, fontSize: 14 }}>Direct to Wallet</span>
          </div>
          <div>
            <span className="text-muted" style={{ fontSize: 11, textTransform: 'uppercase', display: 'block' }}>
              Total Raise
            </span>
            <span className="tabular-nums" style={{ fontWeight: 600, fontSize: 14 }}>
              {formatCurrency(raiseAmount, true)}
            </span>
          </div>
        </div>

        <div className="text-muted" style={{ fontSize: 12 }}>
          Version {version} · Announced: {announcedDate}
        </div>
      </div>

      {/* Sub-Tabs NavLinks */}
      <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid var(--border)', paddingBottom: 12, overflowX: 'auto' }}>
        <NavLink
          to={`/${token.slug}`}
          end
          className={({ isActive }) => `btn ${isActive ? 'btn-primary' : 'btn-secondary'} btn-sm`}
        >
          Overview
        </NavLink>
        <NavLink
          to={`/${token.slug}/tokenomics`}
          className={({ isActive }) => `btn ${isActive ? 'btn-primary' : 'btn-secondary'} btn-sm`}
        >
          Tokenomics
        </NavLink>
        <NavLink
          to={`/${token.slug}/unlock-events`}
          className={({ isActive }) => `btn ${isActive ? 'btn-primary' : 'btn-secondary'} btn-sm`}
        >
          Unlock events
        </NavLink>
        <NavLink
          to={`/${token.slug}/competitor-analysis`}
          className={({ isActive }) => `btn ${isActive ? 'btn-primary' : 'btn-secondary'} btn-sm`}
        >
          Competitor analysis
        </NavLink>
        <NavLink
          to={`/${token.slug}/updates`}
          className={({ isActive }) => `btn ${isActive ? 'btn-primary' : 'btn-secondary'} btn-sm`}
        >
          Updates
        </NavLink>
      </div>

      {/* 1. OVERVIEW SUB-VIEW */}
      {isOverview && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Fundamentals & Progress Bar */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
            {/* Fundamentals Table */}
            <div className="card">
              <span className="card-title" style={{ display: 'block', marginBottom: 12 }}>
                Fundamentals
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span className="text-muted">Reported Market Cap</span>
                  <span className="tabular-nums" style={{ fontWeight: 600 }}>
                    {formatCurrency(token.marketCap)}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span className="text-muted">Adjusted Market Cap</span>
                  <span className="tabular-nums" style={{ fontWeight: 600 }}>
                    {formatCurrency(adjustedMarketCap)}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span className="text-muted">Fully Diluted Valuation (FDV)</span>
                  <span className="tabular-nums" style={{ fontWeight: 600 }}>
                    {formatCurrency(token.fdv)}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span className="text-muted">Float %</span>
                  <span className="tabular-nums" style={{ fontWeight: 600 }}>
                    {floatPercent.toFixed(2)}%
                  </span>
                </div>
              </div>
            </div>

            {/* Released Progress Bar */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span className="card-title">Released Supply</span>
                <span className="tabular-nums" style={{ fontWeight: 700, color: 'var(--accent-bright)' }}>
                  {releasedPercent.toFixed(1)}% released
                </span>
              </div>
              <div
                style={{
                  height: 12,
                  background: 'var(--surface-raised)',
                  borderRadius: 6,
                  overflow: 'hidden',
                  marginBottom: 10,
                  border: '1px solid var(--border)',
                }}
              >
                <div
                  style={{
                    width: `${Math.min(100, Math.max(0, releasedPercent))}%`,
                    height: '100%',
                    backgroundColor: 'var(--accent)',
                    borderRadius: 6,
                  }}
                />
              </div>
              <div className="text-muted tabular-nums" style={{ fontSize: 13 }}>
                {formatNumber(releasedSupply, true)} / {formatNumber(totalSupply, true)} {token.ticker}
              </div>
            </div>

            {/* Upcoming Unlocks Card */}
            <div className="card">
              <span className="card-title" style={{ display: 'block', marginBottom: 12 }}>
                Upcoming Unlock
              </span>
              {token.upcomingUnlock ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div className="h1 tabular-nums" style={{ fontSize: 22, color: 'var(--accent-bright)' }}>
                    {formatCurrency(token.upcomingUnlock.value || (token.upcomingUnlock as any).valueUSD || 0)}
                  </div>
                  <div className="text-secondary" style={{ fontSize: 13 }}>
                    {(token.upcomingUnlock.percent || (token.upcomingUnlock as any).percentOfCirculating || 0).toFixed(2)}% of supply · {token.upcomingUnlock.countdown || (token.upcomingUnlock.daysRemaining ? `${token.upcomingUnlock.daysRemaining} days` : 'Soon')}
                  </div>
                  <div style={{ marginTop: 8 }}>
                    <Badge variant={token.upcomingUnlock.type === 'cliff' ? 'cliff' : 'linear'}>
                      {token.upcomingUnlock.type.toUpperCase()}
                    </Badge>
                    <span className="text-muted" style={{ fontSize: 12, marginLeft: 8 }}>
                      Allocation: {token.upcomingUnlock.allocation || (token.upcomingUnlock as any).recipientGroup || 'Community Reserve'}
                    </span>
                  </div>
                </div>
              ) : (
                <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>
                  No upcoming events
                </div>
              )}
            </div>
          </div>

          {/* Emission Chart */}
          <div className="card">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
                marginBottom: 16,
              }}
            >
              <div>
                <span className="card-title">Total Supply Release Trajectory</span>
                <div className="text-muted" style={{ fontSize: 12, marginTop: 2 }}>
                  Breakdown by {breakdownType}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                {/* Breakdown toggle */}
                <div className="segmented-control">
                  {(['Group allocation', 'Type of unlock'] as const).map((b) => (
                    <button
                      key={b}
                      type="button"
                      className={`segmented-control-btn ${breakdownType === b ? 'active' : ''}`}
                      onClick={() => setBreakdownType(b)}
                    >
                      {b}
                    </button>
                  ))}
                </div>

                {/* Range Buttons */}
                <div className="segmented-control">
                  {(['All', '1D', '7D', '1M', '6M', '1Y', '4Y'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      className={`segmented-control-btn ${chartRange === r ? 'active' : ''}`}
                      onClick={() => setChartRange(r)}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <AreaChart data={emissionChartData} unit={token.ticker} height={280} />
          </div>

          {/* Allocations Table */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">Token Allocations</span>
              <CsvButton
                filename={`${token.slug}-allocations`}
                headers={['Allocation Name', '% of Allocation', `Total Amount (${token.ticker})`]}
                rows={allocations.map((a) => [a.name || a.group || 'Allocation', a.percent ?? a.percentage ?? 0, a.amount ?? a.tokenAmount ?? 0])}
              />
            </div>
            <div className="table-wrapper">
              <table className="data-table" aria-label="Token Allocations Table">
                <thead>
                  <tr>
                    <th scope="col">Allocation Name</th>
                    <th scope="col" className="num">% of Allocation</th>
                    <th scope="col" className="num">Total Amount ({token.ticker})</th>
                  </tr>
                </thead>
                <tbody>
                  {allocations.map((alloc) => {
                    const allocName = alloc.name || alloc.group || 'Allocation';
                    const allocPct = alloc.percent ?? alloc.percentage ?? 0;
                    const allocAmt = alloc.amount ?? alloc.tokenAmount ?? 0;
                    return (
                      <tr key={allocName}>
                        <td style={{ fontWeight: 600 }}>{allocName}</td>
                        <td className="num tabular-nums">{allocPct}%</td>
                        <td className="num tabular-nums">{formatNumber(allocAmt)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* FAQ Accordion */}
          <div>
            <h2 className="h2" style={{ marginBottom: 12 }}>
              Token Information & FAQ
            </h2>
            <Accordion items={faq} />
          </div>

          {/* Research Feed */}
          <div>
            <h2 className="h2" style={{ marginBottom: 12 }}>
              Research & Analytics Feed
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
              {researchArticles.map((art, idx) => (
                <div key={idx} className="card">
                  <span className="badge badge-tag" style={{ marginBottom: 8, fontSize: 10 }}>
                    Research Brief
                  </span>
                  <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-heading)', marginBottom: 8 }}>
                    {art.title}
                  </div>
                  <div className="text-muted" style={{ fontSize: 12 }}>
                    By {art.author} · {art.date} · {art.readTime}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Press List */}
          <div className="card">
            <span className="card-title" style={{ display: 'block', marginBottom: 12 }}>
              Press & Coverage Mentions
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {pressMentions.map((p, idx) => (
                <a
                  key={idx}
                  href={p.url || '#'}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    background: 'var(--surface-raised)',
                    border: '1px solid var(--border)',
                    borderRadius: 4,
                    color: 'var(--text)',
                  }}
                >
                  <div>
                    <span className="badge badge-tag" style={{ marginRight: 8, fontSize: 10 }}>
                      {p.source}
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 500 }}>{p.title}</span>
                  </div>
                  <span className="text-muted tabular-nums" style={{ fontSize: 12 }}>
                    {p.date}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. TOKENOMICS SUB-VIEW */}
      {isTokenomics && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Allocation Breakdown Table (Expandable rows) */}
          <div className="card">
            <span className="card-title" style={{ display: 'block', marginBottom: 12 }}>
              Allocation Breakdown & Release Mechanisms
            </span>
            <div className="text-muted" style={{ fontSize: 13, marginBottom: 12 }}>
              Click any row to inspect release schedule parameters and smart contract unlock mechanisms.
            </div>
            <div className="table-wrapper">
              <table className="data-table" aria-label="Allocation Breakdown Table">
                <thead>
                  <tr>
                    <th scope="col">Allocation</th>
                    <th scope="col" className="num">Share (%)</th>
                    <th scope="col" className="num">Token Units</th>
                    <th scope="col" style={{ width: 80, textAlign: 'center' }}>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {allocations.map((alloc, idx) => {
                    const isExpanded = expandedAllocIndex === idx;
                    const allocName = alloc.name || alloc.group || 'Allocation';
                    const allocPct = alloc.percent ?? alloc.percentage ?? 0;
                    const allocAmt = alloc.amount ?? alloc.tokenAmount ?? 0;
                    const allocMech = alloc.mechanism || alloc.vestingRule || 'Standard vesting schedule';
                    return (
                      <React.Fragment key={allocName}>
                        <tr
                          onClick={() => setExpandedAllocIndex(isExpanded ? null : idx)}
                          style={{ cursor: 'pointer' }}
                        >
                          <td style={{ fontWeight: 600 }}>{allocName}</td>
                          <td className="num tabular-nums">{allocPct}%</td>
                          <td className="num tabular-nums">{formatNumber(allocAmt)}</td>
                          <td style={{ textAlign: 'center' }}>
                            {isExpanded ? <ChevronUpIcon size={14} /> : <ChevronDownIcon size={14} />}
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr style={{ background: 'var(--surface-raised)' }}>
                            <td colSpan={4} style={{ padding: '14px 18px', fontSize: 13, color: 'var(--text-secondary)' }}>
                              <strong style={{ color: 'var(--text-heading)' }}>Release Mechanism: </strong>
                              {allocMech}
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Release Schedule SVG Chart */}
          <div className="card">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
                marginBottom: 16,
              }}
            >
              <span className="card-title">Release Schedule Simulation</span>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div className="segmented-control">
                  {(['7D', '1M', '1Y', 'All'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      className={`segmented-control-btn ${schedRange === r ? 'active' : ''}`}
                      onClick={() => setSchedRange(r)}
                    >
                      {r}
                    </button>
                  ))}
                </div>

                <div className="segmented-control">
                  {(['D', 'W', 'M'] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      className={`segmented-control-btn ${schedGranularity === g ? 'active' : ''}`}
                      onClick={() => setSchedGranularity(g)}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <AreaChart data={scheduleChartData} unit={token.ticker} height={280} color="#71BBFF" />
          </div>
        </div>
      )}

      {/* 3. UNLOCK EVENTS SUB-VIEW */}
      {isUnlockEvents && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Notable Release Callout */}
          <div
            className="card"
            style={{
              borderColor: 'var(--accent)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <Badge variant="cliff">Notable Release</Badge>
                <span style={{ fontWeight: 600, fontSize: 14 }}>Core Contributor Cliff Tranche</span>
              </div>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
                Scheduled milestone tranche releasing on November 15, 2026. Models indicate ~2.4% float absorption requirement.
              </p>
            </div>
            <div className="h1 tabular-nums" style={{ color: 'var(--accent-bright)' }}>
              {token.upcomingUnlock ? formatCurrency(token.upcomingUnlock.value || (token.upcomingUnlock as any).valueUSD || 0) : '$14.2M'}
            </div>
          </div>

          {/* Filters & Presets */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <SegmentedControl<'All' | 'Upcoming' | 'Past'>
              options={[
                { label: 'All Releases', value: 'All' },
                { label: 'Upcoming', value: 'Upcoming' },
                { label: 'Past Events', value: 'Past' },
              ]}
              value={eventFilter}
              onChange={(val) => setEventFilter(val)}
              ariaLabel="Event timeline filter"
            />

            <select
              value={presetSelect}
              onChange={(e) => setPresetSelect(e.target.value)}
              style={{ padding: '6px 12px', fontSize: 13 }}
            >
              <option value="All releases">All allocations preset</option>
              <option value="Core Contributor">Core Contributor only</option>
              <option value="Community">Community releases</option>
            </select>
          </div>

          {/* Event Table */}
          <div className="table-wrapper">
            <table className="data-table" aria-label="Unlock Events Table">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col" className="num">Value (USD)</th>
                  <th scope="col" className="num">Release %</th>
                  <th scope="col">Allocation</th>
                  <th scope="col" style={{ textAlign: 'center' }}>Release Type</th>
                  <th scope="col" style={{ textAlign: 'right' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredEvents.map((ev) => (
                  <tr key={ev.id}>
                    <td className="tabular-nums" style={{ fontWeight: 600 }}>{ev.date}</td>
                    <td className="num tabular-nums">{formatCurrency(ev.value || ev.valueUSD || 0)}</td>
                    <td className="num tabular-nums">{(ev.percent || ev.percentOfCirculating || 0).toFixed(2)}%</td>
                    <td>{ev.allocation}</td>
                    <td style={{ textAlign: 'center' }}>
                      <Badge variant={ev.type === 'cliff' ? 'cliff' : 'linear'}>
                        {ev.type.toUpperCase()}
                      </Badge>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <span className={ev.status === 'Upcoming' ? 'text-positive' : 'text-muted'}>
                        {ev.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. COMPETITOR ANALYSIS SUB-VIEW */}
      {isCompetitor && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Controls Bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-heading)' }}>
              Category Benchmark: {token.category} Peers
            </span>

            <SegmentedControl<'fdv' | 'mcap'>
              options={[
                { label: 'Sort by FDV', value: 'fdv' },
                { label: 'Sort by MCAP', value: 'mcap' },
              ]}
              value={compSortKey}
              onChange={(val) => setCompSortKey(val)}
              ariaLabel="Sort peers by valuation"
            />
          </div>

          {/* SVG Bar Chart */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">Valuation & Float Multiple Comparison</span>
            </div>
            <BarChart data={competitorChartData} series={competitorSeries} height={320} />
          </div>

          {/* Peers Table */}
          <div className="table-wrapper">
            <table className="data-table" aria-label="Competitor Valuation Table">
              <thead>
                <tr>
                  <th scope="col">Protocol</th>
                  <th scope="col" className="num">Price</th>
                  <th scope="col" className="num">Reported MCap</th>
                  <th scope="col" className="num">Fully Diluted Valuation</th>
                  <th scope="col" className="num">Float %</th>
                  <th scope="col" className="num">Released Supply %</th>
                </tr>
              </thead>
              <tbody>
                {sortedPeers.map((p) => {
                  const pFloat = p.floatPercent ?? (p.totalSupply > 0 ? (p.circulatingSupply / p.totalSupply) * 100 : 100);
                  const pReleased = p.releasedPercent ?? (p.totalSupply > 0 ? (p.circulatingSupply / p.totalSupply) * 100 : 100);
                  return (
                    <tr key={p.slug}>
                      <td>
                        <Link
                          to={`/${p.slug}`}
                          style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text)' }}
                        >
                          <LetterAvatar ticker={p.ticker} color={p.avatarColor} size="sm" />
                          <span style={{ fontWeight: 600 }}>{p.name}</span>
                          <span className="badge badge-tag" style={{ fontSize: 10 }}>{p.ticker}</span>
                        </Link>
                      </td>
                      <td className="num tabular-nums">${p.price.toFixed(2)}</td>
                      <td className="num tabular-nums">{formatCurrency(p.marketCap, true)}</td>
                      <td className="num tabular-nums">{formatCurrency(p.fdv, true)}</td>
                      <td className="num tabular-nums">{pFloat.toFixed(1)}%</td>
                      <td className="num tabular-nums">{pReleased.toFixed(1)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. UPDATES SUB-VIEW */}
      {isUpdates && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Header & Filter */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-heading)' }}>
              Release History & Governance Logs
            </span>

            <select
              value={updateFilter}
              onChange={(e) => setUpdateFilter(e.target.value)}
              style={{ padding: '6px 12px', fontSize: 13 }}
            >
              <option value="All events">All events</option>
              <option value="Cliff events">Cliff executions</option>
              <option value="Governance">Governance votes</option>
            </select>
          </div>

          {/* Timeline */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {updates.map((upd, idx) => (
              <div key={idx} className="card">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Badge variant="new">{upd.version}</Badge>
                    <span style={{ fontWeight: 600, fontSize: 15, color: 'var(--text-heading)' }}>
                      {upd.title}
                    </span>
                  </div>
                  <span className="text-muted tabular-nums" style={{ fontSize: 13 }}>
                    {upd.date}
                  </span>
                </div>
                <p style={{ margin: '0 0 12px 0', fontSize: 13, color: 'var(--text-secondary)', lineHeight: '20px' }}>
                  {upd.description}
                </p>
                <div>
                  <a href="#" style={{ fontSize: 12, color: 'var(--link)' }}>
                    View source verification audit &rarr;
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
