import React, { useState } from 'react';
import { ChartTooltip } from '../common/ChartTooltip';
import { formatCurrency } from '../../lib/formatters';

export interface StackedBarItem {
  period: string; // e.g. "Week 1", "Week 2", ...
  values: Record<string, number>; // ticker -> value
}

export interface SeriesMeta {
  key: string;
  label: string;
  color: string;
}

export interface StackedBarChartProps {
  data: StackedBarItem[];
  series: SeriesMeta[];
  height?: number;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

export const StackedBarChart: React.FC<StackedBarChartProps> = ({
  data,
  series,
  height = 300,
  loading = false,
  error = null,
  onRetry,
}) => {
  const [hiddenSeries, setHiddenSeries] = useState<Record<string, boolean>>({});
  const [hoveredInfo, setHoveredInfo] = useState<{
    x: number;
    y: number;
    item: StackedBarItem;
  } | null>(null);

  if (loading) {
    return (
      <div
        style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        className="skeleton"
        aria-busy="true"
      />
    );
  }

  if (error) {
    return (
      <div
        style={{
          height,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
        }}
        role="alert"
      >
        <span style={{ color: 'var(--coral)' }}>{error}</span>
        {onRetry && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
            Retry
          </button>
        )}
      </div>
    );
  }

  if (!data.length) {
    return (
      <div
        style={{
          height,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--text-muted)',
        }}
      >
        No chart data available
      </div>
    );
  }

  const toggleSeries = (key: string) => {
    setHiddenSeries((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const activeSeries = series.filter((s) => !hiddenSeries[s.key]);

  // Compute max stacked height
  let maxStack = 0;
  data.forEach((d) => {
    let sum = 0;
    activeSeries.forEach((s) => {
      sum += d.values[s.key] || 0;
    });
    if (sum > maxStack) maxStack = sum;
  });
  if (maxStack === 0) maxStack = 1000;

  const width = 800;
  const paddingLeft = 60;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 40;
  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const barWidth = Math.min(48, Math.max(16, (chartWidth / data.length) * 0.6));

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      {/* Legend buttons */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
          marginBottom: 16,
          alignItems: 'center',
        }}
        role="group"
        aria-label="Chart series visibility"
      >
        {series.map((s) => {
          const isVisible = !hiddenSeries[s.key];
          return (
            <button
              key={s.key}
              type="button"
              className="btn btn-secondary btn-sm"
              style={{
                opacity: isVisible ? 1 : 0.4,
                borderColor: isVisible ? s.color : 'var(--border)',
                padding: '4px 10px',
              }}
              aria-pressed={isVisible}
              onClick={() => toggleSeries(s.key)}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: s.color,
                  display: 'inline-block',
                }}
              />
              <span>{s.label}</span>
            </button>
          );
        })}
      </div>

      <div style={{ width: '100%', overflowX: 'auto' }}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          style={{ width: '100%', minWidth: 600, height }}
          onMouseLeave={() => setHoveredInfo(null)}
        >
          {/* Y Axis gridlines and labels */}
          {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => {
            const y = paddingTop + chartHeight * (1 - pct);
            const val = maxStack * pct;
            return (
              <g key={i}>
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={width - paddingRight}
                  y2={y}
                  stroke="var(--border)"
                  strokeDasharray="4 4"
                  strokeWidth="1"
                />
                <text
                  x={paddingLeft - 8}
                  y={y + 4}
                  fill="var(--text-muted)"
                  fontSize="11"
                  textAnchor="end"
                  className="tabular-nums"
                >
                  {formatCurrency(val, true)}
                </text>
              </g>
            );
          })}

          {/* Bars */}
          {data.map((item, idx) => {
            const groupX =
              paddingLeft + (idx + 0.5) * (chartWidth / data.length) - barWidth / 2;
            let currentY = paddingTop + chartHeight;

            return (
              <g
                key={item.period}
                onMouseEnter={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setHoveredInfo({
                    x: rect.left,
                    y: rect.top,
                    item,
                  });
                }}
                tabIndex={0}
                role="img"
                aria-label={`${item.period} emission data`}
                style={{ cursor: 'pointer' }}
              >
                {activeSeries.map((s) => {
                  const val = item.values[s.key] || 0;
                  const barH = (val / maxStack) * chartHeight;
                  const barY = currentY - barH;
                  currentY = barY;

                  return (
                    <rect
                      key={s.key}
                      x={groupX}
                      y={barY}
                      width={barWidth}
                      height={Math.max(0, barH)}
                      fill={s.color}
                      rx={2}
                      opacity={0.9}
                    />
                  );
                })}

                {/* X Axis period label */}
                <text
                  x={groupX + barWidth / 2}
                  y={height - 12}
                  fill="var(--text-secondary)"
                  fontSize="12"
                  textAnchor="middle"
                >
                  {item.period}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {hoveredInfo && (
        <ChartTooltip
          visible={true}
          x={120}
          y={40}
          title={hoveredInfo.item.period}
          items={activeSeries.map((s) => ({
            label: s.label,
            value: formatCurrency(hoveredInfo.item.values[s.key] || 0),
            color: s.color,
          }))}
        />
      )}
    </div>
  );
};
