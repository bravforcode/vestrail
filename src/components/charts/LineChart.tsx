import React, { useState } from 'react';
import { ChartTooltip } from '../common/ChartTooltip';
import { formatNumber, formatPercent } from '../../lib/formatters';

export interface LineDataPoint {
  xLabel: string;
  values: Record<string, number>;
}

export interface LineSeriesMeta {
  key: string;
  label: string;
  color: string;
}

export interface LineChartProps {
  data: LineDataPoint[];
  series: LineSeriesMeta[];
  height?: number;
  isPercent?: boolean;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

export const LineChart: React.FC<LineChartProps> = ({
  data,
  series,
  height = 300,
  isPercent = false,
  loading = false,
  error = null,
  onRetry,
}) => {
  const [hiddenSeries, setHiddenSeries] = useState<Record<string, boolean>>({});
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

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
        No tokens selected or no data available
      </div>
    );
  }

  const toggleSeries = (key: string) => {
    setHiddenSeries((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const activeSeries = series.filter((s) => !hiddenSeries[s.key]);

  // Compute min/max
  let minVal = Infinity;
  let maxVal = -Infinity;

  data.forEach((d) => {
    activeSeries.forEach((s) => {
      const v = d.values[s.key];
      if (v !== undefined) {
        if (v < minVal) minVal = v;
        if (v > maxVal) maxVal = v;
      }
    });
  });

  if (minVal === Infinity) minVal = 0;
  if (maxVal === -Infinity || maxVal === minVal) maxVal = minVal + 10;
  // Pad minVal down a bit if >= 0
  minVal = Math.max(0, minVal * 0.9);
  maxVal = maxVal * 1.1;

  const width = 800;
  const paddingLeft = 60;
  const paddingRight = 30;
  const paddingTop = 20;
  const paddingBottom = 40;
  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const getX = (idx: number) => {
    if (data.length <= 1) return paddingLeft + chartWidth / 2;
    return paddingLeft + (idx / (data.length - 1)) * chartWidth;
  };

  const getY = (val: number) => {
    const range = maxVal - minVal;
    if (range === 0) return paddingTop + chartHeight / 2;
    const norm = (val - minVal) / range;
    return paddingTop + chartHeight * (1 - norm);
  };

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      {/* Legend */}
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
          onMouseLeave={() => setHoveredIdx(null)}
        >
          {/* Y Axis Gridlines */}
          {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => {
            const y = paddingTop + chartHeight * (1 - pct);
            const val = minVal + (maxVal - minVal) * pct;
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
                  {isPercent ? formatPercent(val) : formatNumber(val, true)}
                </text>
              </g>
            );
          })}

          {/* Series Lines */}
          {activeSeries.map((s) => {
            const points = data
              .map((d, i) => {
                const val = d.values[s.key];
                if (val === undefined) return null;
                return `${getX(i)},${getY(val)}`;
              })
              .filter(Boolean)
              .join(' ');

            return (
              <g key={s.key}>
                <polyline
                  fill="none"
                  stroke={s.color}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={points}
                />
                {data.map((d, i) => {
                  const val = d.values[s.key];
                  if (val === undefined) return null;
                  const cx = getX(i);
                  const cy = getY(val);
                  const isHovered = hoveredIdx === i;
                  return (
                    <circle
                      key={i}
                      cx={cx}
                      cy={cy}
                      r={isHovered ? 5 : 3.5}
                      fill={s.color}
                      stroke="var(--surface)"
                      strokeWidth={1.5}
                    />
                  );
                })}
              </g>
            );
          })}

          {/* X Axis Labels & Hover Zones */}
          {data.map((d, i) => {
            const x = getX(i);
            return (
              <g key={i}>
                <rect
                  x={x - 20}
                  y={paddingTop}
                  width={40}
                  height={chartHeight}
                  fill="transparent"
                  onMouseEnter={() => setHoveredIdx(i)}
                  style={{ cursor: 'pointer' }}
                />
                <text
                  x={x}
                  y={height - 12}
                  fill="var(--text-secondary)"
                  fontSize="11"
                  textAnchor="middle"
                >
                  {d.xLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {hoveredIdx !== null && (
        <ChartTooltip
          visible={true}
          x={140}
          y={40}
          title={data[hoveredIdx].xLabel}
          items={activeSeries.map((s) => ({
            label: s.label,
            value: isPercent
              ? formatPercent(data[hoveredIdx!].values[s.key] || 0)
              : formatNumber(data[hoveredIdx!].values[s.key] || 0, true),
            color: s.color,
          }))}
        />
      )}
    </div>
  );
};
