import React, { useMemo, useState, useEffect } from 'react';
import type { RealToken } from '../types/crypto';
import { fetchRealTokens } from '../lib/realDataService';
import { REAL_BASELINE_TOKENS } from '../../api/tokens';
import { formatNumber } from '../lib/formatters';
import { useUrlState } from '../lib/urlState';
import { EmissionNavTabs } from './EmissionScreener';
import { LineChart, LineDataPoint, LineSeriesMeta } from '../components/charts/LineChart';
import { SegmentedControl } from '../components/common/SegmentedControl';
import { LetterAvatar } from '../components/common/LetterAvatar';
import { CloseIcon, SearchIcon } from '../components/common/Icons';

export const CompareEmission: React.FC = () => {
  const [tokens, setTokens] = useState<RealToken[]>(() => REAL_BASELINE_TOKENS as unknown as RealToken[]);

  useEffect(() => {
    fetchRealTokens().then((res) => {
      if (res && res.length > 0) {
        setTokens(res);
      }
    });
  }, []);

  const [urlState, setUrlState] = useUrlState({
    defaults: {
      range: 'month',
      tokens: 'arbitrum,sui,optimism',
    },
  });

  const { range, tokens: tokensParam } = urlState;
  const [searchQuery, setSearchQuery] = useState('');

  const selectedSlugs = useMemo(() => {
    return tokensParam.split(',').filter(Boolean).slice(0, 4);
  }, [tokensParam]);

  const selectedTokens: RealToken[] = useMemo(() => {
    return selectedSlugs
      .map((slug) => tokens.find((t) => t.slug === slug || t.symbol.toLowerCase() === slug.toLowerCase()))
      .filter((t): t is RealToken => t !== undefined);
  }, [tokens, selectedSlugs]);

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
    return tokens
      .filter(
        (t) =>
          !selectedSlugs.includes(t.slug) &&
          (t.name.toLowerCase().includes(clean) || t.ticker.toLowerCase().includes(clean) || t.symbol.toLowerCase().includes(clean))
      )
      .slice(0, 5);
  }, [tokens, searchQuery, selectedSlugs]);

  // Generate chart data based on selected range
  const { chartData, seriesMeta } = useMemo(() => {
    const colors = ['#ED5A8F', '#71BBFF', '#FFCD6B', '#34D399'];
    const series: LineSeriesMeta[] = selectedTokens.map((t, idx) => ({
      key: t.slug,
      label: `${t.name} (${t.ticker})`,
      color: colors[idx % colors.length],
    }));

    const xLabels =
      range === 'week'
        ? ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7']
        : range === 'month'
        ? ['Week 1', 'Week 2', 'Week 3', 'Week 4']
        : range === '6m'
        ? ['Month 1', 'Month 2', 'Month 3', 'Month 4', 'Month 5', 'Month 6']
        : ['Q1', 'Q2', 'Q3', 'Q4'];

    const data: LineDataPoint[] = xLabels.map((lbl, i) => {
      const values: Record<string, number> = {};
      selectedTokens.forEach((t) => {
        const factor = (i + 1) / xLabels.length;
        const baseSupply = t.circulatingSupply || 1000000;
        values[t.slug] = Math.round(baseSupply * (0.85 + factor * 0.15));
      });
      return {
        xLabel: lbl,
        values,
      };
    });

    return { chartData: data, seriesMeta: series };
  }, [selectedTokens, range]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Title */}
      <div>
        <h1 className="h1">Compare Emission</h1>
        <p className="text-secondary" style={{ marginTop: 4, fontSize: 15, margin: '4px 0 0 0' }}>
          Evaluate cumulative released supply trajectories across up to 4 selected protocols.
        </p>
      </div>

      {/* Tabs */}
      <EmissionNavTabs />

      {/* Token Selector & Search */}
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
                aria-label="Search token to compare"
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

      {/* Range controls & URL state indicator */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <SegmentedControl<'week' | 'month' | '6m' | '1y'>
          options={[
            { label: '1 Week', value: 'week' },
            { label: '1 Month', value: 'month' },
            { label: '6 Months', value: '6m' },
            { label: '1 Year', value: '1y' },
          ]}
          value={range as any}
          onChange={(val) => setUrlState({ range: val })}
          ariaLabel="Time range selection"
        />

        <div className="text-muted" style={{ fontSize: 12 }}>
          URL query: <code style={{ color: 'var(--text-secondary)' }}>range={range}&amp;tokens={tokensParam}</code>
        </div>
      </div>

      {/* Line Chart */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Cumulative Released Supply</span>
        </div>
        <LineChart data={chartData} series={seriesMeta} height={320} />
      </div>

      {/* Summary Table */}
      <div className="table-wrapper">
        <table className="data-table" aria-label="Comparison Summary Table">
          <thead>
            <tr>
              <th scope="col">Protocol</th>
              <th scope="col" className="num">Total Supply</th>
              <th scope="col" className="num">Currently Released</th>
              <th scope="col" className="num">Released %</th>
              <th scope="col" className="num">Final Projection ({range})</th>
            </tr>
          </thead>
          <tbody>
            {selectedTokens.map((t) => {
              const releasedSupply = t.releasedSupply ?? t.circulatingSupply;
              const releasedPercent = t.releasedPercent ?? (t.totalSupply > 0 ? (releasedSupply / t.totalSupply) * 100 : 100);
              return (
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
                  <td className="num tabular-nums">{formatNumber(t.totalSupply, true)}</td>
                  <td className="num tabular-nums">{formatNumber(releasedSupply, true)}</td>
                  <td className="num tabular-nums">{releasedPercent.toFixed(1)}%</td>
                  <td className="num tabular-nums" style={{ fontWeight: 600, color: 'var(--accent-bright)' }}>
                    {formatNumber(releasedSupply * 1.05, true)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
