import React, { useMemo, useState } from 'react';
import { mockData, TokenData } from '../data/mock';
import { formatCurrency } from '../lib/formatters';
import { useUrlState } from '../lib/urlState';
import { BuybackNavTabs } from './BuybackScreener';
import { BarChart, BarGroupItem, BarSeriesMeta } from '../components/charts/BarChart';
import { LetterAvatar } from '../components/common/LetterAvatar';
import { CloseIcon, SearchIcon } from '../components/common/Icons';

export const CompareBuyback: React.FC = () => {
  const [urlState, setUrlState] = useUrlState({
    defaults: {
      tokens: 'aetheris,chronogrid,nexuspoint,solsticechain',
    },
  });

  const { tokens: tokensParam } = urlState;
  const [searchQuery, setSearchQuery] = useState('');

  const selectedSlugs = useMemo(() => {
    return tokensParam.split(',').filter(Boolean).slice(0, 4);
  }, [tokensParam]);

  const selectedTokens: TokenData[] = useMemo(() => {
    return selectedSlugs
      .map((slug) => mockData.tokens.find((t) => t.slug === slug))
      .filter((t): t is TokenData => t !== undefined);
  }, [selectedSlugs]);

  const addToken = (slug: string) => {
    if (selectedSlugs.length < 4 && !selectedSlugs.includes(slug)) {
      const next = [...selectedSlugs, slug].join(',');
      setUrlState({ tokens: next });
      setSearchQuery('');
    }
  };

  const removeToken = (slug: string) => {
    const next = selectedSlugs.filter((s) => s !== slug).join(',');
    setUrlState({ tokens: next });
  };

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const clean = searchQuery.trim().toLowerCase();
    return mockData.tokens
      .filter(
        (t) =>
          !selectedSlugs.includes(t.slug) &&
          (t.name.toLowerCase().includes(clean) || t.ticker.toLowerCase().includes(clean))
      )
      .slice(0, 5);
  }, [searchQuery, selectedSlugs]);

  // Chart Data: Bar chart of 30D buyback value
  const { chartData, seriesMeta } = useMemo(() => {
    const series: BarSeriesMeta[] = [
      { key: 'val30d', label: '30D Buyback Volume', color: '#ED5A8F' },
      { key: 'val7d', label: '7D Buyback Volume', color: '#71BBFF' },
    ];

    const data: BarGroupItem[] = selectedTokens.map((t) => ({
      label: t.name,
      subLabel: t.ticker,
      values: {
        val30d: t.buyback.val30d,
        val7d: t.buyback.val7d,
      },
    }));

    return { chartData: data, seriesMeta: series };
  }, [selectedTokens]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Title */}
      <div>
        <h1 className="h1">Compare Token Buybacks</h1>
        <p className="text-secondary" style={{ marginTop: 4, fontSize: 15, margin: '4px 0 0 0' }}>
          Side-by-side evaluation of 30-day and 7-day cumulative repurchase volumes and treasury dynamics.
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
        <span style={{ fontWeight: 600, color: 'var(--amber)' }}>Disclaimer: </span>
        Mock data. Figures are illustrative and not for trading decisions.
      </div>

      {/* Token Selector */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-heading)' }}>
              Selected Tokens ({selectedTokens.length}/4):
            </span>
            {selectedTokens.map((t) => (
              <span
                key={t.slug}
                className="chip active"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <LetterAvatar ticker={t.ticker} color={t.avatarColor} size="sm" />
                <span>{t.name}</span>
                <button
                  type="button"
                  onClick={() => removeToken(t.slug)}
                  style={{ border: 'none', background: 'transparent', padding: 0, cursor: 'pointer', color: 'inherit' }}
                  aria-label={`Remove ${t.name}`}
                >
                  <CloseIcon size={12} />
                </button>
              </span>
            ))}
          </div>

          {selectedTokens.length < 4 && (
            <div style={{ position: 'relative', width: 240 }}>
              <SearchIcon size={14} className="header-search-icon" />
              <input
                type="search"
                placeholder="Add token..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ paddingLeft: 32, height: 32, fontSize: 13, width: '100%' }}
                aria-label="Search token to compare buybacks"
              />
              {searchResults.length > 0 && (
                <div className="header-search-results">
                  {searchResults.map((t) => (
                    <button
                      key={t.slug}
                      type="button"
                      className="header-search-item"
                      style={{ width: '100%', textAlign: 'left', background: 'transparent' }}
                      onClick={() => addToken(t.slug)}
                    >
                      <LetterAvatar ticker={t.ticker} color={t.avatarColor} size="sm" />
                      <span style={{ fontSize: 13, fontWeight: 600 }}>{t.name}</span>
                      <span className="badge badge-tag" style={{ fontSize: 10 }}>{t.ticker}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bar Chart */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Buyback Volume Comparison</span>
        </div>
        <BarChart data={chartData} series={seriesMeta} height={320} />
      </div>

      {/* Table */}
      <div className="table-wrapper">
        <table className="data-table" aria-label="Buyback Comparison Values Table">
          <thead>
            <tr>
              <th scope="col">Protocol</th>
              <th scope="col" className="num">7D Value</th>
              <th scope="col" className="num">7D % Change</th>
              <th scope="col" className="num">30D Value</th>
              <th scope="col" className="num">30D % Change</th>
              <th scope="col" className="num">Total Cumulative Buyback</th>
            </tr>
          </thead>
          <tbody>
            {selectedTokens.map((t) => (
              <tr key={t.slug}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <LetterAvatar ticker={t.ticker} color={t.avatarColor} size="sm" />
                    <div>
                      <div style={{ fontWeight: 600 }}>{t.name}</div>
                      <span className="badge badge-tag" style={{ fontSize: 10 }}>{t.ticker}</span>
                    </div>
                  </div>
                </td>
                <td className="num tabular-nums">{formatCurrency(t.buyback.val7d)}</td>
                <td className="num tabular-nums">
                  <span className={t.buyback.change7d >= 0 ? 'text-positive' : 'text-negative'}>
                    {t.buyback.change7d >= 0 ? '+' : ''}
                    {t.buyback.change7d.toFixed(2)}%
                  </span>
                </td>
                <td className="num tabular-nums">{formatCurrency(t.buyback.val30d)}</td>
                <td className="num tabular-nums">
                  <span className={t.buyback.change30d >= 0 ? 'text-positive' : 'text-negative'}>
                    {t.buyback.change30d >= 0 ? '+' : ''}
                    {t.buyback.change30d.toFixed(2)}%
                  </span>
                </td>
                <td className="num tabular-nums" style={{ fontWeight: 600 }}>
                  {formatCurrency(t.buyback.totalValue, true)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
