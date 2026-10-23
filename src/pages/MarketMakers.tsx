import React, { useState, useMemo } from 'react';
import { mockData } from '../data/mock';
import { formatCurrency } from '../lib/formatters';
import { useUrlState } from '../lib/urlState';
import { SegmentedControl } from '../components/common/SegmentedControl';
import { Button } from '../components/common/Button';
import { ChevronDownIcon, ChevronUpIcon } from '../components/common/Icons';

export const MarketMakers: React.FC = () => {
  const [urlState, setUrlState] = useUrlState({
    defaults: {
      board: 'performance',
      window: '30 days',
    },
  });

  const { board, window: timeWindow } = urlState;
  const [expandedRows, setExpandedRows] = useState<number[]>([]);

  const toggleRow = (rank: number) => {
    setExpandedRows((prev) =>
      prev.includes(rank) ? prev.filter((r) => r !== rank) : [...prev, rank]
    );
  };

  // Top 3 ranked MM
  const topThree = useMemo(() => mockData.marketMakers.slice(0, 3), []);

  const definitions = [
    {
      term: 'Composite Score',
      desc: 'Normalized multi-factor benchmark synthesizing order book liquidity depth, spread tightness, operational uptime, and quote stability across spot and derivative venues.',
    },
    {
      term: 'Trading KPI',
      desc: 'Operational fulfillment index measuring effective fill rates against targeted benchmark pricing within 50 basis points of mid-market.',
    },
    {
      term: 'Trust Index',
      desc: 'Verification rating assessing balance sheet transparency, regulatory compliance posture, and multi-year counterparty reputation.',
    },
    {
      term: 'Coverage Ratio',
      desc: 'Proportion of active tier-1 and decentralized venues supported with minimum committed quote sizes.',
    },
    {
      term: 'Uptime Reliability',
      desc: 'Percent of consecutive 5-minute epochs where market-making quotes are actively populated without downtime.',
    },
    {
      term: 'Integration Level',
      desc: 'Direct programmatic connectivity standard: FULL indicates bespoke low-latency FIX/WebSocket gateways, PARTIAL indicates standard REST interfaces, and NONE indicates OTC routing only.',
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div>
        <h1 className="h1">Market maker performance index</h1>
        <p className="text-secondary" style={{ marginTop: 4, fontSize: 15, margin: '4px 0 0 0' }}>
          Standardized benchmarking of institutional market making desks, liquidity depth, and execution uptime.
        </p>
      </div>

      {/* Board Tabs */}
      <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid var(--border)', paddingBottom: 12 }}>
        {[
          { id: 'performance', label: 'Performance Index' },
          { id: 'depth', label: 'Liquidity Depth' },
          { id: 'volume', label: 'Trading Volume' },
          { id: 'spread', label: 'Bid-Ask Spread' },
          { id: 'kpi', label: 'Execution KPI' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            className={`btn ${board === t.id ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            onClick={() => setUrlState({ board: t.id })}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Top Three Ranked List (No big number cards) */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Top Rated Desks ({timeWindow})</span>
          <span className="text-muted" style={{ fontSize: 12 }}>Multi-factor ranking</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {topThree.map((mm) => (
            <div
              key={mm.rank}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 12px',
                background: 'var(--surface-raised)',
                border: '1px solid var(--border)',
                borderRadius: 4,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    background: 'var(--surface)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: 12,
                    color: 'var(--accent-bright)',
                  }}
                >
                  #{mm.rank}
                </span>
                <div>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>{mm.name}</span>
                  <span className="badge badge-tag" style={{ marginLeft: 8, fontSize: 10 }}>
                    Grade {mm.grade}
                  </span>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span className="tabular-nums" style={{ fontWeight: 600, color: 'var(--accent-bright)', fontSize: 15 }}>
                  {mm.compositeScore.toFixed(1)} / 100
                </span>
                <span className="text-muted" style={{ fontSize: 12, display: 'block' }}>
                  KPI {mm.tradingKpi}% · Uptime {mm.uptime}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Window Segmented Control */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <SegmentedControl<'7 days' | '30 days' | '60 days'>
          options={[
            { label: '7 Days', value: '7 days' },
            { label: '30 Days', value: '30 days' },
            { label: '60 Days', value: '60 days' },
          ]}
          value={timeWindow as any}
          onChange={(val) => setUrlState({ window: val })}
          ariaLabel="Evaluation window selection"
        />
        <div className="text-muted" style={{ fontSize: 13 }}>
          Showing all 45 evaluated liquidity desks
        </div>
      </div>

      {/* Leaderboard Table (45 rows) */}
      <div className="table-wrapper">
        <table className="data-table" aria-label="Market Maker Leaderboard Table">
          <thead>
            <tr>
              <th scope="col" style={{ width: 60 }}>Rank</th>
              <th scope="col">Market Maker</th>
              <th scope="col" style={{ textAlign: 'center' }}>Grade</th>
              <th scope="col" className="num">Composite Score</th>
              <th scope="col" className="num">Trading KPI</th>
              <th scope="col" className="num">Trust</th>
              <th scope="col" className="num">Coverage</th>
              <th scope="col" className="num">Uptime</th>
              <th scope="col" style={{ textAlign: 'center' }}>Integration</th>
              <th scope="col" style={{ textAlign: 'center', width: 90 }}>Details</th>
            </tr>
          </thead>
          <tbody>
            {mockData.marketMakers.map((mm) => {
              const isExpanded = expandedRows.includes(mm.rank);
              return (
                <React.Fragment key={mm.rank}>
                  <tr>
                    <td className="tabular-nums text-muted" style={{ fontWeight: 600 }}>
                      #{mm.rank}
                    </td>
                    <td style={{ fontWeight: 600 }}>{mm.name}</td>
                    <td style={{ textAlign: 'center' }}>
                      <span
                        className={`badge ${
                          mm.grade.startsWith('A')
                            ? 'badge-new'
                            : mm.grade.startsWith('B')
                            ? 'badge-tag'
                            : 'badge-mock'
                        }`}
                      >
                        {mm.grade}
                      </span>
                    </td>
                    <td className="num tabular-nums" style={{ fontWeight: 600, color: 'var(--accent-bright)' }}>
                      {mm.compositeScore.toFixed(1)}
                    </td>
                    <td className="num tabular-nums">{mm.tradingKpi.toFixed(1)}%</td>
                    <td className="num tabular-nums">{mm.trust.toFixed(1)}%</td>
                    <td className="num tabular-nums">{mm.coverage.toFixed(1)}%</td>
                    <td className="num tabular-nums">{mm.uptime.toFixed(2)}%</td>
                    <td style={{ textAlign: 'center' }}>
                      <span
                        className={`badge ${
                          mm.integration === 'FULL'
                            ? 'badge-tag'
                            : mm.integration === 'PARTIAL'
                            ? 'badge-cliff'
                            : 'badge-mock'
                        }`}
                        style={{ fontSize: 10 }}
                      >
                        {mm.integration}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => toggleRow(mm.rank)}
                        aria-expanded={isExpanded}
                        aria-label={`Toggle details for ${mm.name}`}
                      >
                        {isExpanded ? <ChevronUpIcon size={12} /> : <ChevronDownIcon size={12} />}
                        {isExpanded ? 'Hide' : 'Details'}
                      </Button>
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr style={{ background: 'var(--surface-raised)' }}>
                      <td colSpan={10} style={{ padding: '16px 20px' }}>
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                            gap: 16,
                            fontSize: 13,
                          }}
                        >
                          <div>
                            <span className="text-muted" style={{ display: 'block', fontSize: 11, textTransform: 'uppercase' }}>
                              24h Volume Handled
                            </span>
                            <span className="tabular-nums" style={{ fontWeight: 600, fontSize: 15 }}>
                              {formatCurrency(mm.details.volume24h, true)}
                            </span>
                          </div>
                          <div>
                            <span className="text-muted" style={{ display: 'block', fontSize: 11, textTransform: 'uppercase' }}>
                              Trading Pairs Supported
                            </span>
                            <span className="tabular-nums" style={{ fontWeight: 600, fontSize: 15 }}>
                              {mm.details.pairsSupported} pairs
                            </span>
                          </div>
                          <div>
                            <span className="text-muted" style={{ display: 'block', fontSize: 11, textTransform: 'uppercase' }}>
                              Average Execution Latency
                            </span>
                            <span className="tabular-nums" style={{ fontWeight: 600, fontSize: 15 }}>
                              {mm.details.latencyAvgMs} ms
                            </span>
                          </div>
                          <div>
                            <span className="text-muted" style={{ display: 'block', fontSize: 11, textTransform: 'uppercase' }}>
                              Primary Jurisdiction
                            </span>
                            <span style={{ fontWeight: 600, fontSize: 15 }}>
                              {mm.details.headquarters}
                            </span>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Definitions in own words */}
      <div className="card">
        <h2 className="h2" style={{ marginBottom: 12 }}>
          Metric Definitions & Methodology
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
          {definitions.map((d) => (
            <div key={d.term}>
              <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-heading)' }}>
                {d.term}
              </div>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '4px 0 0 0', lineHeight: '18px' }}>
                {d.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
