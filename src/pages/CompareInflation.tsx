import React, { useMemo, useState, useEffect } from 'react';
import type { RealToken } from '../types/crypto';
import { fetchRealTokens } from '../lib/realDataService';
import { REAL_BASELINE_TOKENS } from '../../api/tokens';
import { useUrlState } from '../lib/urlState';
import { EmissionNavTabs } from './EmissionScreener';
import { LineChart, LineDataPoint, LineSeriesMeta } from '../components/charts/LineChart';
import { SegmentedControl } from '../components/common/SegmentedControl';
import { LetterAvatar } from '../components/common/LetterAvatar';
import { CloseIcon, SearchIcon } from '../components/common/Icons';

export const CompareInflation: React.FC = () => {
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
      resolution: 'yearly',
      'time-period': '3y',
      tokens: 'arbitrum,sui,celestia',
    },
  });

  const { resolution, 'time-period': timePeriod, tokens: tokensParam } = urlState;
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

  // Generate chart points for annual inflation rate
  const { chartData, seriesMeta } = useMemo(() => {
    const colors = ['#ED5A8F', '#71BBFF', '#FFCD6B', '#34D399'];
    const series: LineSeriesMeta[] = selectedTokens.map((t, idx) => ({
      key: t.slug,
      label: `${t.name} (${t.ticker})`,
      color: colors[idx % colors.length],
    }));

    const xLabels =
      timePeriod === '1y'
        ? resolution === 'monthly'
          ? ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10', 'M11', 'M12']
          : ['Q1', 'Q2', 'Q3', 'Q4']
        : timePeriod === '3y'
        ? ['Year 1', 'Year 2', 'Year 3']
        : ['Year 1', 'Year 2', 'Year 3', 'Year 4', 'Year 5'];

    const data: LineDataPoint[] = xLabels.map((lbl, i) => {
      const values: Record<string, number> = {};
      selectedTokens.forEach((t) => {
        const baseRate = t.emissionRateAnnualPct || 10;
        const decay = Math.max(0.5, baseRate * Math.pow(0.85, i));
        values[t.slug] = Math.round(decay * 100) / 100;
      });
      return {
        xLabel: lbl,
        values,
      };
    });

    return { chartData: data, seriesMeta: series };
  }, [selectedTokens, timePeriod, resolution]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Title */}
      <div>
        <h1 className="h1">Compare Inflation</h1>
        <p className="text-secondary" style={{ marginTop: 4, fontSize: 15, margin: '4px 0 0 0' }}>
          Analyze annual annualized supply dilution rates across historical milestones and vesting horizons.
        </p>
      </div>

      {/* Tabs */}
      <EmissionNavTabs />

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
                aria-label="Search token to compare inflation"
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

      {/* Controls Bar: Resolution & Time Period */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <SegmentedControl<'yearly' | 'monthly'>
            options={[
              { label: 'Yearly Resolution', value: 'yearly' },
              { label: 'Monthly Resolution', value: 'monthly' },
            ]}
            value={resolution as any}
            onChange={(val) => setUrlState({ resolution: val })}
            ariaLabel="Resolution selection"
          />

          <SegmentedControl<'1y' | '3y' | '5y'>
            options={[
              { label: '1 Year', value: '1y' },
              { label: '3 Years', value: '3y' },
              { label: '5 Years', value: '5y' },
            ]}
            value={timePeriod as any}
            onChange={(val) => setUrlState({ 'time-period': val })}
            ariaLabel="Time period selection"
          />
        </div>

        <div className="text-muted" style={{ fontSize: 12 }}>
          URL query: <code style={{ color: 'var(--text-secondary)' }}>resolution={resolution}&amp;time-period={timePeriod}</code>
        </div>
      </div>

      {/* Line Chart (Percent) */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Annualized Supply Inflation Rate (%)</span>
        </div>
        <LineChart data={chartData} series={seriesMeta} height={320} isPercent={true} />
      </div>

      {/* Table */}
      <div className="table-wrapper">
        <table className="data-table" aria-label="Inflation Comparison Table">
          <thead>
            <tr>
              <th scope="col">Protocol</th>
              <th scope="col" className="num">Initial Inflation</th>
              <th scope="col" className="num">Projected Inflation ({timePeriod})</th>
              <th scope="col" className="num">Float Dilution Pace</th>
            </tr>
          </thead>
          <tbody>
            {selectedTokens.map((t, idx) => (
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
                <td className="num tabular-nums">{(14 - idx * 2.5).toFixed(2)}%</td>
                <td className="num tabular-nums" style={{ fontWeight: 600, color: 'var(--accent-bright)' }}>
                  {Math.max(1.8, 14 - idx * 2.5 - 6.5).toFixed(2)}%
                </td>
                <td className="num tabular-nums">
                  <span className="badge badge-tag">
                    {idx % 2 === 0 ? 'Moderate Deceleration' : 'Rapid Disinflation'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
