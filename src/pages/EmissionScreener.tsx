import React, { useState, useMemo, useEffect, useRef } from 'react';
import { NavLink, Link, useSearchParams } from 'react-router-dom';
import { CATEGORIES } from '../types/crypto';
import type { RealToken } from '../types/crypto';
import { fetchRealTokens } from '../lib/realDataService';
import { REAL_BASELINE_TOKENS } from '../../api/tokens';
import { formatCurrency } from '../lib/formatters';
import { useUrlState, parseUrlParam, parseNumericParam } from '../lib/urlState';
import { readJson, writeJson } from '../lib/storage';
import { loadWatchlist } from '../lib/watchlist';
import { isSignedIn } from '../lib/session';
import { LetterAvatar } from '../components/common/LetterAvatar';
import { Badge } from '../components/common/Badge';
import { SegmentedControl } from '../components/common/SegmentedControl';
import { ChipRow } from '../components/common/ChipRow';
import { Pagination } from '../components/common/Pagination';
import { RowsPerPage } from '../components/common/RowsPerPage';
import { CsvButton } from '../components/common/CsvButton';
import { EmptyState } from '../components/common/EmptyState';
import { SortableHeader } from '../components/common/SortableHeader';
import {
  SearchIcon,
  StarIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  ArrowUpDownIcon,
} from '../components/common/Icons';

export const EmissionNavTabs: React.FC = () => {
  return (
    <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid var(--border)', paddingBottom: 12 }}>
      <NavLink
        to="/emission/crypto-market"
        className={({ isActive }) => `btn ${isActive ? 'btn-primary' : 'btn-secondary'} btn-sm`}
      >
        Crypto market emission
      </NavLink>
      <NavLink
        to="/emission/compare"
        className={({ isActive }) => `btn ${isActive ? 'btn-primary' : 'btn-secondary'} btn-sm`}
      >
        Compare emission
      </NavLink>
      <NavLink
        to="/emission/inflation"
        className={({ isActive }) => `btn ${isActive ? 'btn-primary' : 'btn-secondary'} btn-sm`}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
      >
        <span>Compare inflation</span>
        <Badge variant="new">NEW</Badge>
      </NavLink>
      <NavLink
        to="/emission/screener"
        className={({ isActive }) => `btn ${isActive ? 'btn-primary' : 'btn-secondary'} btn-sm`}
      >
        Emission screener
      </NavLink>
    </div>
  );
};

interface EmissionState extends Record<string, string | number> {
  category: string;
  watchlist: string;
  'unlock-type': string;
  'percentage-of-supply': string;
  allocation: string;
  q: string;
  page: number;
  'page-size': number;
  'sort-key': string;
  'sort-direction': string;
}

const DEFAULT_EMISSION_STATE: EmissionState = {
  category: 'All',
  watchlist: 'all',
  'unlock-type': 'Total',
  'percentage-of-supply': 'Circulating',
  allocation: 'All',
  q: '',
  page: 1,
  'page-size': 25,
  'sort-key': 'day7Val',
  'sort-direction': 'desc',
};

const DEFAULT_EMISSION_NUMERIC_KEYS = ['page', 'page-size'] as const;

function parseRestoredEmissionState(raw: unknown): Partial<EmissionState> | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (value !== undefined && value !== null) {
      params.set(key, String(value));
    }
  }
  const restored: Record<string, string | number> = {};
  for (const key of Object.keys(DEFAULT_EMISSION_STATE)) {
    if (params.has(key)) {
      if ((DEFAULT_EMISSION_NUMERIC_KEYS as readonly string[]).includes(key)) {
        restored[key] = parseNumericParam(params, key, DEFAULT_EMISSION_STATE[key] as number);
      } else {
        restored[key] = parseUrlParam(params, key, undefined, DEFAULT_EMISSION_STATE[key] as string);
      }
    }
  }
  return restored as Partial<EmissionState>;
}

export const EmissionScreener: React.FC = () => {
  const isLoggedIn = isSignedIn();
  const [tokens, setTokens] = useState<RealToken[]>(() => REAL_BASELINE_TOKENS as unknown as RealToken[]);

  useEffect(() => {
    fetchRealTokens().then((res) => {
      if (res && res.length > 0) {
        setTokens(res);
      }
    });
  }, []);

  const [searchParams] = useSearchParams();

  const [urlState, setUrlState] = useUrlState({
    defaults: DEFAULT_EMISSION_STATE,
    numericKeys: ['page', 'page-size'],
  });

  const restoredRef = useRef(false);
  const isFirstRender = useRef(true);

  // When the URL has no query parameters, restore the last state from 'ua.screener.emission'
  useEffect(() => {
    const hasQuery = Array.from(searchParams.keys()).length > 0;
    if (!hasQuery && !restoredRef.current) {
      restoredRef.current = true;
      const raw = readJson<unknown>('ua.screener.emission', null);
      const restored = parseRestoredEmissionState(raw);
      if (restored && Object.keys(restored).length > 0) {
        setUrlState(restored);
      }
    }
  }, []);

  // Save the state through writeJson each time it changes. Save only the keys the URL already uses.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      const hasQuery = Array.from(searchParams.keys()).length > 0;
      if (!hasQuery) {
        const raw = readJson<unknown>('ua.screener.emission', null);
        if (raw !== null) {
          return;
        }
      }
    }
    const stateToSave: Record<string, string | number> = {};
    for (const key of Object.keys(DEFAULT_EMISSION_STATE) as (keyof typeof DEFAULT_EMISSION_STATE)[]) {
      stateToSave[key] = urlState[key];
    }
    writeJson('ua.screener.emission', stateToSave);
  }, [urlState]);

  const {
    category,
    watchlist,
    'unlock-type': unlockType,
    'percentage-of-supply': percentageOfSupply,
    allocation,
    q,
    page,
    'page-size': pageSize,
    'sort-key': sortKey,
    'sort-direction': sortDirection,
  } = urlState;

  const chips = useMemo(() => ['All', ...CATEGORIES], []);

  // Filter and sort
  const filteredTokens = useMemo(() => {
    let list = [...tokens];

    if (watchlist === 'watchlist' && isLoggedIn) {
      const watched = loadWatchlist();
      list = list.filter((t) => watched.includes(t.slug));
    }

    if (category !== 'All') {
      list = list.filter((t) => t.category.toLowerCase() === category.toLowerCase());
    }

    if (q.trim()) {
      const cleanQ = q.trim().toLowerCase();
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(cleanQ) ||
          t.ticker.toLowerCase().includes(cleanQ) ||
          t.symbol.toLowerCase().includes(cleanQ)
      );
    }

    if (unlockType === 'Cliff') {
      list = list.filter((t) => t.upcomingUnlock?.type === 'cliff');
    } else if (unlockType === 'Linear') {
      list = list.filter((t) => t.upcomingUnlock?.type === 'linear');
    }

    // Sort
    list.sort((a, b) => {
      let aVal = 0;
      let bVal = 0;

      switch (sortKey) {
        case 'day1Val':
          aVal = a.windows?.day1?.value || 0;
          bVal = b.windows?.day1?.value || 0;
          break;
        case 'day1Pct':
          aVal = a.windows?.day1?.percent || 0;
          bVal = b.windows?.day1?.percent || 0;
          break;
        case 'day7Val':
          aVal = a.windows?.day7?.value || 0;
          bVal = b.windows?.day7?.value || 0;
          break;
        case 'day7Pct':
          aVal = a.windows?.day7?.percent || 0;
          bVal = b.windows?.day7?.percent || 0;
          break;
        case 'month1Val':
          aVal = a.windows?.month1?.value || 0;
          bVal = b.windows?.month1?.value || 0;
          break;
        case 'month1Pct':
          aVal = a.windows?.month1?.percent || 0;
          bVal = b.windows?.month1?.percent || 0;
          break;
        case 'month6Val':
          aVal = a.windows?.month6?.value || 0;
          bVal = b.windows?.month6?.value || 0;
          break;
        case 'month6Pct':
          aVal = a.windows?.month6?.percent || 0;
          bVal = b.windows?.month6?.percent || 0;
          break;
        case 'year1Val':
          aVal = a.windows?.year1?.value || 0;
          bVal = b.windows?.year1?.value || 0;
          break;
        case 'year1Pct':
          aVal = a.windows?.year1?.percent || 0;
          bVal = b.windows?.year1?.percent || 0;
          break;
        default:
          aVal = a.windows?.day7?.value || 0;
          bVal = b.windows?.day7?.value || 0;
      }

      if (sortDirection === 'asc') return aVal - bVal;
      return bVal - aVal;
    });

    return list;
  }, [tokens, watchlist, isLoggedIn, category, q, unlockType, sortKey, sortDirection]);

  const totalItems = filteredTokens.length;
  const totalPages = Math.ceil(totalItems / pageSize);
  const paginatedTokens = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredTokens.slice(start, start + pageSize);
  }, [filteredTokens, page, pageSize]);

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

  // CSV Export
  const csvHeaders = [
    'Project',
    'Ticker',
    '+1D %',
    '+1D Value',
    '+7D %',
    '+7D Value',
    '+1M %',
    '+1M Value',
    '+6M %',
    '+6M Value',
    '+1Y %',
    '+1Y Value',
  ];

  const csvRows = filteredTokens.map((t) => [
    t.name,
    t.ticker,
    t.windows?.day1?.percent || 0,
    t.windows?.day1?.value || 0,
    t.windows?.day7?.percent || 0,
    t.windows?.day7?.value || 0,
    t.windows?.month1?.percent || 0,
    t.windows?.month1?.value || 0,
    t.windows?.month6?.percent || 0,
    t.windows?.month6?.value || 0,
    t.windows?.year1?.percent || 0,
    t.windows?.year1?.value || 0,
  ]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Title block */}
      <div>
        <h1 className="h1">Emission Analysis</h1>
        <p className="text-secondary" style={{ marginTop: 4, fontSize: 15, margin: '4px 0 0 0' }}>
          Screen upcoming token emission tranches across multiple future time horizons.
        </p>
      </div>

      {/* Tabs */}
      <EmissionNavTabs />

      {/* Watchlist & Category Chips */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <StarIcon size={16} filled={watchlist === 'watchlist'} />
            <select
              value={watchlist}
              onChange={(e) => {
                const val = e.target.value;
                if (val === 'watchlist' && !isLoggedIn) {
                  setUrlState({ watchlist: 'watchlist' });
                } else {
                  setUrlState({ watchlist: val });
                }
              }}
              style={{ padding: '6px 10px', fontSize: 13 }}
              aria-label="Filter by watchlist"
            >
              <option value="all">All tokens</option>
              <option value="watchlist">My watchlist</option>
            </select>
          </div>

          <div style={{ flex: 1, minWidth: 260 }}>
            <ChipRow
              chips={chips}
              selected={category}
              onSelect={(cat) => setUrlState({ category: cat })}
            />
          </div>
        </div>

        {/* Watchlist prompt if logged out */}
        {watchlist === 'watchlist' && !isLoggedIn && (
          <div
            style={{
              padding: '10px 14px',
              backgroundColor: 'var(--surface-raised)',
              border: '1px solid var(--border)',
              borderRadius: 4,
              fontSize: 13,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span className="text-secondary">
              Sign in to sync and track your personalized token watchlist across all views.
            </span>
            <Link to="/auth/signin" className="btn btn-primary btn-sm">
              Sign in
            </Link>
          </div>
        )}

        {/* Controls Bar: Segmented controls, Allocation select, Search, CSV */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            {/* Unlock Type */}
            <SegmentedControl<'Total' | 'Cliff' | 'Linear'>
              options={[
                { label: 'Total', value: 'Total' },
                { label: 'Cliff', value: 'Cliff' },
                { label: 'Linear', value: 'Linear' },
              ]}
              value={unlockType as any}
              onChange={(val) => setUrlState({ 'unlock-type': val })}
              ariaLabel="Unlock type selection"
            />

            {/* Percentage of Supply */}
            <SegmentedControl<'Circulating' | 'Unlocked' | 'Supply 2035'>
              options={[
                { label: 'Circulating', value: 'Circulating' },
                { label: 'Unlocked', value: 'Unlocked' },
                { label: 'Supply 2035', value: 'Supply 2035' },
              ]}
              value={percentageOfSupply as any}
              onChange={(val) => setUrlState({ 'percentage-of-supply': val })}
              ariaLabel="Percentage of supply calculation basis"
            />

            {/* Allocation Dropdown */}
            <select
              value={allocation}
              onChange={(e) => setUrlState({ allocation: e.target.value })}
              style={{ padding: '6px 10px', fontSize: 13 }}
              aria-label="Filter supply by allocation"
            >
              <option value="All">All allocations</option>
              <option value="Community">Community & Ecosystem</option>
              <option value="Contributors">Core Contributors</option>
              <option value="Treasury">Treasury Reserve</option>
              <option value="Backers">Early Backers</option>
              <option value="Liquidity">Public Liquidity</option>
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ position: 'relative' }}>
              <SearchIcon size={14} className="header-search-icon" />
              <input
                type="search"
                placeholder="Search project..."
                value={q}
                onChange={(e) => setUrlState({ q: e.target.value })}
                style={{ paddingLeft: 32, height: 32, fontSize: 13, width: 180 }}
                aria-label="Search emission tokens"
              />
            </div>
            <CsvButton
              filename="emission-screener"
              headers={csvHeaders}
              rows={csvRows}
            />
          </div>
        </div>
      </div>

      {/* Screener Table */}
      <div className="table-wrapper">
        {paginatedTokens.length === 0 ? (
          <EmptyState
            title="No tokens match the emission criteria"
            description="Try changing the category or unlocking filter options."
          />
        ) : (
          <table className="data-table" aria-label="Token Emission Screener Table">
            <thead>
              <tr>
                <th scope="col" rowSpan={2} style={{ verticalAlign: 'bottom' }}>
                  Project
                </th>
                <th scope="colgroup" colSpan={2} style={{ textAlign: 'center', borderBottom: '1px solid var(--border)' }}>
                  +1 Day
                </th>
                <th scope="colgroup" colSpan={2} style={{ textAlign: 'center', borderBottom: '1px solid var(--border)' }}>
                  +7 Days
                </th>
                <th scope="colgroup" colSpan={2} style={{ textAlign: 'center', borderBottom: '1px solid var(--border)' }}>
                  +1 Month
                </th>
                <th scope="colgroup" colSpan={2} style={{ textAlign: 'center', borderBottom: '1px solid var(--border)' }}>
                  +6 Months
                </th>
                <th scope="colgroup" colSpan={2} style={{ textAlign: 'center', borderBottom: '1px solid var(--border)' }}>
                  +1 Year
                </th>
              </tr>
              <tr>
                {(
                  [
                    ['day1Pct', '%'],
                    ['day1Val', 'Value'],
                    ['day7Pct', '%'],
                    ['day7Val', 'Value'],
                    ['month1Pct', '%'],
                    ['month1Val', 'Value'],
                    ['month6Pct', '%'],
                    ['month6Val', 'Value'],
                    ['year1Pct', '%'],
                    ['year1Val', 'Value'],
                  ] as const
                ).map(([key, label]) => (
                  <SortableHeader
                    key={key}
                    label={label}
                    icon={getSortIcon(key)}
                    active={sortKey === key}
                    direction={sortDirection}
                    onSort={() => handleSort(key)}
                    className="num"
                  />
                ))}
              </tr>
            </thead>
            <tbody>
              {paginatedTokens.map((t) => (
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
                  <td className="num tabular-nums">{(t.windows?.day1?.percent || 0).toFixed(2)}%</td>
                  <td className="num tabular-nums">{formatCurrency(t.windows?.day1?.value || 0, true)}</td>
                  <td className="num tabular-nums">{(t.windows?.day7?.percent || 0).toFixed(2)}%</td>
                  <td className="num tabular-nums">{formatCurrency(t.windows?.day7?.value || 0, true)}</td>
                  <td className="num tabular-nums">{(t.windows?.month1?.percent || 0).toFixed(2)}%</td>
                  <td className="num tabular-nums">{formatCurrency(t.windows?.month1?.value || 0, true)}</td>
                  <td className="num tabular-nums">{(t.windows?.month6?.percent || 0).toFixed(2)}%</td>
                  <td className="num tabular-nums">{formatCurrency(t.windows?.month6?.value || 0, true)}</td>
                  <td className="num tabular-nums">{(t.windows?.year1?.percent || 0).toFixed(2)}%</td>
                  <td className="num tabular-nums">{formatCurrency(t.windows?.year1?.value || 0, true)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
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
        />
      </div>
    </div>
  );
};
