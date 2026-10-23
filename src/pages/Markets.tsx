import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { loadMarkets, MarketRow, CG_ATTRIBUTION } from '../lib/marketData';
import { formatCurrency, formatNumber, formatPercent } from '../lib/formatters';
import { SortableHeader } from '../components/common/SortableHeader';
import { Pagination } from '../components/common/Pagination';
import { CsvButton } from '../components/common/CsvButton';
import { Skeleton } from '../components/common/Skeleton';
import { EmptyState } from '../components/common/EmptyState';
import { Badge } from '../components/common/Badge';
import { ArrowUpIcon, ArrowDownIcon, ArrowUpDownIcon } from '../components/common/Icons';

type SortKey = 'price' | 'marketCap' | 'fdv' | 'change24h';

export const Markets: React.FC = () => {
  const [data, setData] = useState<MarketRow[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);

    loadMarkets(fetch, '/api/markets')
      .then((result) => {
        if (!isMounted) return;
        if (result.status === 'ok') {
          setData(result.rows);
        } else {
          setError(result.reason);
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(err instanceof Error ? err.message : 'Error');
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDirection('desc');
    }
    setCurrentPage(1);
  };

  const getSortIcon = (key: SortKey) => {
    if (sortKey !== key) return <ArrowUpDownIcon size={12} className="sort-icon" />;
    return sortDirection === 'asc' ? (
      <ArrowUpIcon size={12} className="sort-icon" />
    ) : (
      <ArrowDownIcon size={12} className="sort-icon" />
    );
  };

  const sortedRows = useMemo(() => {
    if (!sortKey) return data;
    return [...data].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (aVal === null && bVal === null) return 0;
      if (aVal === null) return 1;
      if (bVal === null) return -1;
      return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
    });
  }, [data, sortKey, sortDirection]);

  const pageSize = 25;
  const totalPages = Math.ceil(sortedRows.length / pageSize);

  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedRows.slice(start, start + pageSize);
  }, [sortedRows, currentPage, pageSize]);

  const csvHeaders = [
    'Rank',
    'Token',
    'Ticker',
    'Price',
    'Market Cap',
    'FDV',
    '24h Volume',
    'Circulating',
    '24h Change',
  ];

  const csvRows = useMemo(() => {
    return paginatedRows.map((r) => [
      r.rank !== null ? r.rank : '',
      r.name,
      r.ticker,
      r.price,
      r.marketCap !== null ? r.marketCap : '',
      r.fdv !== null ? r.fdv : '',
      r.volume24h !== null ? r.volume24h : '',
      r.circulatingSupply !== null ? r.circulatingSupply : '',
      r.change24h !== null ? r.change24h : '',
    ]);
  }, [paginatedRows]);

  if (loading) {
    return (
      <div className="page-container" style={{ display: 'flex', flexDirection: 'column', gap: 24, padding: '24px 0' }}>
        <Skeleton height="32px" width="240px" />
        <Skeleton height="400px" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container" style={{ padding: '24px 0' }}>
        <div className="state-box" role="alert">
          <div className="state-desc">Market data is unavailable right now. Try again later.</div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container" style={{ display: 'flex', flexDirection: 'column', gap: 24, padding: '24px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="h1">Cryptocurrency Markets</h1>
          <p className="text-secondary" style={{ marginTop: 6, fontSize: 14 }}>
            Overview of cryptocurrency prices, market caps, and trading volume.
          </p>
        </div>
        <CsvButton filename="market-data" headers={csvHeaders} rows={csvRows} />
      </div>

      {sortedRows.length === 0 ? (
        <EmptyState
          title="No tokens found"
          description="No market data available at this time."
        />
      ) : (
        <>
          <div className="table-wrapper">
            <table className="data-table" aria-label="Cryptocurrency Markets Table">
              <thead>
                <tr>
                  <th scope="col" className="num">Rank</th>
                  <th scope="col">Token</th>
                  <SortableHeader
                    label="Price"
                    icon={getSortIcon('price')}
                    active={sortKey === 'price'}
                    direction={sortDirection}
                    onSort={() => handleSort('price')}
                    className="num"
                  />
                  <SortableHeader
                    label="Market cap"
                    icon={getSortIcon('marketCap')}
                    active={sortKey === 'marketCap'}
                    direction={sortDirection}
                    onSort={() => handleSort('marketCap')}
                    className="num"
                  />
                  <SortableHeader
                    label="FDV"
                    icon={getSortIcon('fdv')}
                    active={sortKey === 'fdv'}
                    direction={sortDirection}
                    onSort={() => handleSort('fdv')}
                    className="num"
                  />
                  <th scope="col" className="num">24h volume</th>
                  <th scope="col" className="num">Circulating</th>
                  <SortableHeader
                    label="24h change"
                    icon={getSortIcon('change24h')}
                    active={sortKey === 'change24h'}
                    direction={sortDirection}
                    onSort={() => handleSort('change24h')}
                    className="num"
                  />
                </tr>
              </thead>
              <tbody>
                {paginatedRows.map((r) => (
                  <tr key={r.slug}>
                    <td className="num tabular-nums">{r.rank !== null ? r.rank : '—'}</td>
                    <td>
                      <Link
                        to={`/${r.slug}`}
                        style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text)' }}
                      >
                        <span style={{ fontWeight: 600 }}>{r.name}</span>
                        <Badge variant="tag" className="ticker-badge">
                          {r.ticker}
                        </Badge>
                      </Link>
                    </td>
                    <td className="num price tabular-nums">
                      {r.price !== null && Number.isFinite(r.price)
                        ? formatCurrency(r.price, false)
                        : '—'}
                    </td>
                    <td className="num tabular-nums">
                      {r.marketCap !== null && Number.isFinite(r.marketCap)
                        ? formatCurrency(r.marketCap, true)
                        : '—'}
                    </td>
                    <td className="num tabular-nums">
                      {r.fdv !== null && Number.isFinite(r.fdv)
                        ? formatCurrency(r.fdv, true)
                        : '—'}
                    </td>
                    <td className="num tabular-nums">
                      {r.volume24h !== null && Number.isFinite(r.volume24h)
                        ? formatCurrency(r.volume24h, true)
                        : '—'}
                    </td>
                    <td className="num tabular-nums">
                      {r.circulatingSupply !== null && Number.isFinite(r.circulatingSupply)
                        ? formatNumber(r.circulatingSupply, true)
                        : '—'}
                    </td>
                    <td className="num tabular-nums">
                      {r.change24h !== null && Number.isFinite(r.change24h) ? (
                        <span className={r.change24h >= 0 ? 'text-positive' : 'text-negative'}>
                          {formatPercent(r.change24h, true)}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            totalItems={sortedRows.length}
            pageSize={pageSize}
          />
        </>
      )}

      <footer style={{ marginTop: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
        {CG_ATTRIBUTION}
      </footer>
    </div>
  );
};
