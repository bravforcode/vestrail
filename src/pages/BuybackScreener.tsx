import React, { useMemo, useEffect, useRef, useState } from 'react';
import { NavLink, Link, useSearchParams } from 'react-router-dom';
import type { RealToken } from '../types/crypto';
import { fetchRealTokens } from '../lib/realDataService';
import { REAL_BASELINE_TOKENS } from '../../api/tokens';
import { formatCurrency } from '../lib/formatters';
import { useUrlState, parseUrlParam, parseNumericParam } from '../lib/urlState';
import { readJson, writeJson } from '../lib/storage';
import { loadWatchlist } from '../lib/watchlist';
import { isSignedIn } from '../lib/session';
import { LetterAvatar } from '../components/common/LetterAvatar';
import { SegmentedControl } from '../components/common/SegmentedControl';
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

export const BuybackNavTabs: React.FC = () => {
  return (
    <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid var(--border)', paddingBottom: 12 }}>
      <NavLink
        to="/buyback/compare"
        className={({ isActive }) => `btn ${isActive ? 'btn-primary' : 'btn-secondary'} btn-sm`}
      >
        Compare buyback
      </NavLink>
      <NavLink
        to="/buyback/screener"
        className={({ isActive }) => `btn ${isActive ? 'btn-primary' : 'btn-secondary'} btn-sm`}
      >
        Buyback screener
      </NavLink>
    </div>
  );
};

interface BuybackState extends Record<string, string | number> {
  view: string;
  q: string;
  page: number;
  'page-size': number;
  'sort-key': string;
  'sort-direction': string;
}

const DEFAULT_BUYBACK_STATE: BuybackState = {
  view: 'all',
  q: '',
  page: 1,
  'page-size': 25,
  'sort-key': 'val7d',
  'sort-direction': 'desc',
};

const DEFAULT_BUYBACK_NUMERIC_KEYS = ['page', 'page-size'] as const;

function parseRestoredBuybackState(raw: unknown): Partial<BuybackState> | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (value !== undefined && value !== null) {
      params.set(key, String(value));
    }
  }
  const restored: Record<string, string | number> = {};
  for (const key of Object.keys(DEFAULT_BUYBACK_STATE)) {
    if (params.has(key)) {
      if ((DEFAULT_BUYBACK_NUMERIC_KEYS as readonly string[]).includes(key)) {
        restored[key] = parseNumericParam(params, key, DEFAULT_BUYBACK_STATE[key] as number);
      } else {
        restored[key] = parseUrlParam(params, key, undefined, DEFAULT_BUYBACK_STATE[key] as string);
      }
    }
  }
  return restored as Partial<BuybackState>;
}

export const BuybackScreener: React.FC = () => {
  const isLoggedIn = isSignedIn();
  const [searchParams] = useSearchParams();

  const [urlState, setUrlState] = useUrlState({
    defaults: DEFAULT_BUYBACK_STATE,
    numericKeys: ['page', 'page-size'],
  });

  const restoredRef = useRef(false);
  const isFirstRender = useRef(true);

  // When the URL has no query parameters, restore the last state from 'ua.screener.buyback'
  useEffect(() => {
    const hasQuery = Array.from(searchParams.keys()).length > 0;
    if (!hasQuery && !restoredRef.current) {
      restoredRef.current = true;
      const raw = readJson<unknown>('ua.screener.buyback', null);
      const restored = parseRestoredBuybackState(raw);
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
        const raw = readJson<unknown>('ua.screener.buyback', null);
        if (raw !== null) {
          return;
        }
      }
    }
    const stateToSave: Record<string, string | number> = {};
    for (const key of Object.keys(DEFAULT_BUYBACK_STATE) as (keyof typeof DEFAULT_BUYBACK_STATE)[]) {
      stateToSave[key] = urlState[key];
    }
    writeJson('ua.screener.buyback', stateToSave);
  }, [urlState]);

  const [tokens, setTokens] = useState<RealToken[]>(() => REAL_BASELINE_TOKENS as unknown as RealToken[]);

  useEffect(() => {
    let active = true;
    fetchRealTokens().then((data) => {
      if (active && data && data.length > 0) {
        setTokens(data);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const {
    view,
    q,
    page,
    'page-size': pageSize,
    'sort-key': sortKey,
    'sort-direction': sortDirection,
  } = urlState;

  // Filter and sort
  const filteredTokens = useMemo(() => {
    let list = tokens.filter((t) => t.buyback !== undefined);

    if (view === 'watchlist' && isLoggedIn) {
      const watched = loadWatchlist();
      list = list.filter((t) => watched.includes(t.slug));
    }

    if (q.trim()) {
      const clean = q.trim().toLowerCase();
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(clean) ||
          t.ticker.toLowerCase().includes(clean)
      );
    }

    // Sort
    list.sort((a, b) => {
      const aBuyback = a.buyback || {
        val7d: 0,
        change7d: 0,
        val30d: 0,
        change30d: 0,
        percentReleasedSupply: 0,
        totalValue: 0,
        lastBuyback: 'N/A',
      };
      const bBuyback = b.buyback || {
        val7d: 0,
        change7d: 0,
        val30d: 0,
        change30d: 0,
        percentReleasedSupply: 0,
        totalValue: 0,
        lastBuyback: 'N/A',
      };
      let aVal = 0;
      let bVal = 0;
      switch (sortKey) {
        case 'val7d':
          aVal = aBuyback.val7d;
          bVal = bBuyback.val7d;
          break;
        case 'change7d':
          aVal = aBuyback.change7d;
          bVal = bBuyback.change7d;
          break;
        case 'val30d':
          aVal = aBuyback.val30d;
          bVal = bBuyback.val30d;
          break;
        case 'change30d':
          aVal = aBuyback.change30d;
          bVal = bBuyback.change30d;
          break;
        case 'pctReleased':
          aVal = aBuyback.percentReleasedSupply;
          bVal = bBuyback.percentReleasedSupply;
          break;
        case 'totalVal':
          aVal = aBuyback.totalValue;
          bVal = bBuyback.totalValue;
          break;
        default:
          aVal = aBuyback.val7d;
          bVal = bBuyback.val7d;
      }

      if (sortDirection === 'asc') return aVal - bVal;
      return bVal - aVal;
    });

    return list;
  }, [tokens, view, isLoggedIn, q, sortKey, sortDirection]);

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
    'Token',
    'Ticker',
    '7D Value (USD)',
    '7D Change (%)',
    '30D Value (USD)',
    '30D Change (%)',
    '% of Released Supply',
    'Total Buyback Value (USD)',
    'Last Buyback Date',
  ];

  const csvRows = filteredTokens.map((t) => {
    const buyback = t.buyback || {
      val7d: 0,
      change7d: 0,
      val30d: 0,
      change30d: 0,
      percentReleasedSupply: 0,
      totalValue: 0,
      lastBuyback: 'N/A',
    };
    return [
      t.name,
      t.ticker,
      buyback.val7d,
      buyback.change7d,
      buyback.val30d,
      buyback.change30d,
      buyback.percentReleasedSupply,
      buyback.totalValue,
      buyback.lastBuyback,
    ];
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Title block */}
      <div>
        <h1 className="h1">Token Buyback Analysis</h1>
        <p className="text-secondary" style={{ marginTop: 4, fontSize: 15, margin: '4px 0 0 0' }}>
          Screen protocol revenue repurchases, smart contract treasury acquisitions, and burn execution rates.
        </p>
      </div>

      {/* Tabs */}
      <BuybackNavTabs />

      {/* Disclaimer */}
      <div
        style={{
          padding: '10px 14px',
          background: 'var(--surface-raised)',
          border: '1px solid var(--border)',
          borderRadius: 4,
          fontSize: 13,
          color: 'var(--text-secondary)',
        }}
      >
        <span style={{ fontWeight: 600, color: 'var(--brand)' }}>Live Protocol Buybacks: </span>
        Verified on-chain smart contract buyback transactions, fee-switch burns, and protocol revenue metrics.
      </div>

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
        <SegmentedControl<'all' | 'watchlist'>
          options={[
            { label: 'All Projects', value: 'all' },
            {
              label: 'My Watchlist',
              value: 'watchlist',
              icon: <StarIcon size={14} filled={view === 'watchlist'} />,
            },
          ]}
          value={view as any}
          onChange={(val) => setUrlState({ view: val })}
          ariaLabel="Filter buyback projects"
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ position: 'relative' }}>
            <SearchIcon size={14} className="header-search-icon" />
            <input
              type="search"
              placeholder="Search token..."
              value={q}
              onChange={(e) => setUrlState({ q: e.target.value })}
              style={{ paddingLeft: 32, height: 32, fontSize: 13, width: 180 }}
              aria-label="Search buyback tokens"
            />
          </div>
          <CsvButton
            filename="buyback-screener"
            headers={csvHeaders}
            rows={csvRows}
          />
        </div>
      </div>

      {/* Table */}
      <div className="table-wrapper">
        {paginatedTokens.length === 0 ? (
          <EmptyState
            title="No buyback records found"
            description="Try modifying search keywords or clearing active filters."
          />
        ) : (
          <table className="data-table" aria-label="Buyback Screener Table">
            <thead>
              <tr>
                <th scope="col">Token</th>
                {(
                  [
                    ['val7d', '7D Value'],
                    ['change7d', '7D % Change'],
                    ['val30d', '30D Value'],
                    ['change30d', '30D % Change'],
                    ['pctReleased', '% of Released Supply'],
                    ['totalVal', 'Total Buyback Value'],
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
                <th scope="col" style={{ textAlign: 'right' }}>
                  Last Buyback
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedTokens.map((t) => {
                const buyback = t.buyback || {
                  val7d: 0,
                  change7d: 0,
                  val30d: 0,
                  change30d: 0,
                  percentReleasedSupply: 0,
                  totalValue: 0,
                  lastBuyback: 'N/A',
                };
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
                          <span className="badge badge-tag" style={{ fontSize: 10 }}>{t.ticker}</span>
                        </div>
                      </Link>
                    </td>
                    <td className="num tabular-nums">{formatCurrency(buyback.val7d)}</td>
                    <td className="num tabular-nums">
                      <span className={buyback.change7d >= 0 ? 'text-positive' : 'text-negative'}>
                        {buyback.change7d >= 0 ? '+' : ''}
                        {buyback.change7d.toFixed(2)}%
                      </span>
                    </td>
                    <td className="num tabular-nums">{formatCurrency(buyback.val30d)}</td>
                    <td className="num tabular-nums">
                      <span className={buyback.change30d >= 0 ? 'text-positive' : 'text-negative'}>
                        {buyback.change30d >= 0 ? '+' : ''}
                        {buyback.change30d.toFixed(2)}%
                      </span>
                    </td>
                    <td className="num tabular-nums">{buyback.percentReleasedSupply.toFixed(2)}%</td>
                    <td className="num tabular-nums">{formatCurrency(buyback.totalValue, true)}</td>
                    <td className="num tabular-nums text-muted">{buyback.lastBuyback}</td>
                  </tr>
                );
              })}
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
