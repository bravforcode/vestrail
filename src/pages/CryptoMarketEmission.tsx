import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES } from '../types/crypto';
import type { RealToken } from '../types/crypto';
import { fetchRealTokens } from '../lib/realDataService';
import { REAL_BASELINE_TOKENS } from '../../api/tokens';
import { formatCurrency } from '../lib/formatters';
import { useUrlState } from '../lib/urlState';
import { EmissionNavTabs } from './EmissionScreener';
import { ChipRow } from '../components/common/ChipRow';
import { SegmentedControl } from '../components/common/SegmentedControl';
import { StackedBarChart, StackedBarItem, SeriesMeta } from '../components/charts/StackedBarChart';
import { LetterAvatar } from '../components/common/LetterAvatar';
import { Pagination } from '../components/common/Pagination';
import { RowsPerPage } from '../components/common/RowsPerPage';
import { CsvButton } from '../components/common/CsvButton';

export const CryptoMarketEmission: React.FC = () => {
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
      category: 'All',
      'unlock-type': 'Total',
      interval: 'Week',
      page: 1,
      'page-size': 25,
    },
    numericKeys: ['page', 'page-size'],
  });

  const {
    category,
    'unlock-type': unlockType,
    interval,
    page,
    'page-size': pageSize,
  } = urlState;

  const chips = useMemo(() => ['All', ...CATEGORIES], []);

  // Filter tokens by category
  const filteredTokens = useMemo(() => {
    let list = [...tokens];
    if (category !== 'All') {
      list = list.filter((t) => t.category.toLowerCase() === category.toLowerCase());
    }
    return list;
  }, [tokens, category]);

  // Stacked Bar Data (Top 6 tokens + Others)
  const { chartData, seriesMeta } = useMemo(() => {
    const top6 = filteredTokens.slice(0, 6);
    const others = filteredTokens.slice(6);

    const colors = [
      '#ED5A8F',
      '#71BBFF',
      '#FFCD6B',
      '#34D399',
      '#A78BFA',
      '#FF6955',
      '#64748B', // Others
    ];

    const series: SeriesMeta[] = [
      ...top6.map((t, i) => ({
        key: t.slug,
        label: t.ticker,
        color: colors[i],
      })),
      {
        key: 'others',
        label: 'Others',
        color: colors[6],
      },
    ];

    const periods =
      interval === 'Week'
        ? ['Week 1', 'Week 2', 'Week 3', 'Week 4']
        : interval === 'Month'
        ? ['Month 1', 'Month 2', 'Month 3', 'Month 4']
        : interval === '2 months'
        ? ['Bi-Month 1', 'Bi-Month 2', 'Bi-Month 3']
        : ['H1 2026', 'H2 2026', 'H1 2027'];

    const data: StackedBarItem[] = periods.map((p, pIdx) => {
      const values: Record<string, number> = {};
      const multiplier = (pIdx + 1) * 0.9;

      top6.forEach((t) => {
        values[t.slug] = Math.round((t.next7dEmission?.value || 0) * multiplier);
      });

      const othersSum = others.reduce(
        (sum, t) => sum + Math.round((t.next7dEmission?.value || 0) * 0.15 * multiplier),
        0
      );
      values['others'] = othersSum;

      return {
        period: p,
        values,
      };
    });

    return { chartData: data, seriesMeta: series };
  }, [filteredTokens, interval]);

  const totalItems = filteredTokens.length;
  const totalPages = Math.ceil(totalItems / pageSize);
  const paginatedTokens = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredTokens.slice(start, start + pageSize);
  }, [filteredTokens, page, pageSize]);

  // CSV Export
  const csvHeaders = [
    'Project',
    'Ticker',
    'This Week (% of Circulating)',
    'This Week Value',
    'This Month (% of Circulating)',
    'This Month Value',
  ];

  const csvRows = filteredTokens.map((t) => [
    t.name,
    t.ticker,
    t.next7dEmission?.percent || 0,
    t.next7dEmission?.value || 0,
    ((t.next7dEmission?.percent || 0) * 3.8).toFixed(2),
    Math.round((t.next7dEmission?.value || 0) * 3.8),
  ]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Title */}
      <div>
        <h1 className="h1">Crypto Market Emission</h1>
        <p className="text-secondary" style={{ marginTop: 4, fontSize: 15, margin: '4px 0 0 0' }}>
          Aggregate macroeconomic supply distribution curves and scheduled float growth across sectors.
        </p>
      </div>

      {/* Tabs */}
      <EmissionNavTabs />

      {/* Category Chips */}
      <ChipRow
        chips={chips}
        selected={category}
        onSelect={(cat) => setUrlState({ category: cat })}
      />

      {/* Controls Bar: Unlock Type & Interval */}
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

          <SegmentedControl<'Week' | 'Month' | '2 months' | '6 months'>
            options={[
              { label: 'Week', value: 'Week' },
              { label: 'Month', value: 'Month' },
              { label: '2 months', value: '2 months' },
              { label: '6 months', value: '6 months' },
            ]}
            value={interval as any}
            onChange={(val) => setUrlState({ interval: val })}
            ariaLabel="Interval selection"
          />
        </div>

        <CsvButton
          filename="crypto-market-emission"
          headers={csvHeaders}
          rows={csvRows}
        />
      </div>

      {/* Stacked Bar SVG Chart */}
      <div className="card">
        <div className="card-header">
          <div>
            <span className="card-title">Projected Emission Volume</span>
            <div className="text-muted" style={{ fontSize: 12, marginTop: 2 }}>
              Top 6 protocols broken out; remaining protocols aggregated under "Others"
            </div>
          </div>
        </div>
        <StackedBarChart data={chartData} series={seriesMeta} height={320} />
      </div>

      {/* Table */}
      <div className="table-wrapper">
        <table className="data-table" aria-label="Crypto Market Emission Breakdown Table">
          <thead>
            <tr>
              <th scope="col" rowSpan={2} style={{ verticalAlign: 'bottom' }}>
                Project
              </th>
              <th scope="colgroup" colSpan={2} style={{ textAlign: 'center', borderBottom: '1px solid var(--border)' }}>
                This Week
              </th>
              <th scope="colgroup" colSpan={2} style={{ textAlign: 'center', borderBottom: '1px solid var(--border)' }}>
                This Month
              </th>
            </tr>
            <tr>
              <th scope="col" className="num">% of Cir.</th>
              <th scope="col" className="num">Value</th>
              <th scope="col" className="num">% of Cir.</th>
              <th scope="col" className="num">Value</th>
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
                <td className="num tabular-nums">{(t.next7dEmission?.percent || 0).toFixed(2)}%</td>
                <td className="num tabular-nums">{formatCurrency(t.next7dEmission?.value || 0, true)}</td>
                <td className="num tabular-nums">{((t.next7dEmission?.percent || 0) * 3.8).toFixed(2)}%</td>
                <td className="num tabular-nums">
                  {formatCurrency((t.next7dEmission?.value || 0) * 3.8, true)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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
