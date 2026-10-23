import React, { useState } from 'react';
import { ChartTooltip } from '../common/ChartTooltip';
import { formatCurrency } from '../../lib/formatters';

export interface BarGroupItem {
  label: string;
  subLabel?: string;
  values: Record<string, number>;
}

export interface BarSeriesMeta {
  key: string;
  label: string;
  color: string;
}

export interface BarChartProps {
  data: BarGroupItem[];
  series: BarSeriesMeta[];
  height?: number;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

export const BarChart: React.FC<BarChartProps> = ({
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
    item: BarGroupItem;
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

  if (!data.length || !series.length) {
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
        No comparison data available
      </div>
    );
  }

  const toggleSeries = (key: string) => {
    setHiddenSeries((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const activeSeries = series.filter((s) => !hiddenSeries[s.key]);

  let maxVal = 0;
  data.forEach((d) => {
    activeSeries.forEach((s) => {
      const v = d.values[s.key] || 0;
      if (v > maxVal) maxVal = v;
    });
  });
  if (maxVal === 0) maxVal = 1000;
  maxVal = maxVal * 1.1;

  const width = 800;
  const paddingLeft = 60;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 40;
  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const groupWidth = chartWidth / data.length;
  const numActive = Math.max(1, activeSeries.length);
  const singleBarWidth = Math.min(32, Math.max(8, (groupWidth * 0.7) / numActive));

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
                  borderRadius: 2,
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
          {/* Y Axis Gridlines */}
          {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => {
            const y = paddingTop + chartHeight * (1 - pct);
            const val = maxVal * pct;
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

          {/* Bar Groups */}
          {data.map((item, groupIdx) => {
            const groupCenter = paddingLeft + (groupIdx + 0.5) * groupWidth;
            const totalBarsWidth = activeSeries.length * singleBarWidth;
            const groupStartX = groupCenter - totalBarsWidth / 2;

            return (
              <g
                key={item.label}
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
                aria-label={`${item.label} metrics`}
                style={{ cursor: 'pointer' }}
              >
                {activeSeries.map((s, seriesIdx) => {
                  const val = item.values[s.key] || 0;
                  const barH = (val / maxVal) * chartHeight;
                  const barX = groupStartX + seriesIdx * singleBarWidth;
                  const barY = paddingTop + chartHeight - barH;

                  return (
                    <rect
                      key={s.key}
                      x={barX}
                      y={barY}
                      width={singleBarWidth - 2}
                      height={Math.max(0, barH)}
                      fill={s.color}
                      rx={2}
                      opacity={0.9}
                    />
                  );
                })}

                <text
                  x={groupCenter}
                  y={height - 14}
                  fill="var(--text-secondary)"
                  fontSize="11"
                  fontWeight="500"
                  textAnchor="middle"
                >
                  {item.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {hoveredInfo && (
        <ChartTooltip
          visible={true}
          x={140}
          y={40}
          title={hoveredInfo.item.label}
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
