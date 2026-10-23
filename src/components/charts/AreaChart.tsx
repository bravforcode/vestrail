import React, { useState } from 'react';
import { ChartTooltip } from '../common/ChartTooltip';
import { formatNumber } from '../../lib/formatters';

export interface AreaDataPoint {
  xLabel: string;
  value: number;
}

export interface AreaChartProps {
  data: AreaDataPoint[];
  color?: string;
  height?: number;
  unit?: string;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

export const AreaChart: React.FC<AreaChartProps> = ({
  data,
  color = '#ED5A8F',
  height = 260,
  unit = '',
  loading = false,
  error = null,
  onRetry,
}) => {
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
        No schedule data available
      </div>
    );
  }

  const values = data.map((d) => d.value);
  const minVal = 0;
  const maxVal = Math.max(...values, 100) * 1.05;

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
    const norm = (val - minVal) / (maxVal - minVal);
    return paddingTop + chartHeight * (1 - norm);
  };

  const linePoints = data.map((d, i) => `${getX(i)},${getY(d.value)}`).join(' ');
  const areaPoints = `${getX(0)},${paddingTop + chartHeight} ${linePoints} ${getX(
    data.length - 1
  )},${paddingTop + chartHeight}`;

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <div style={{ width: '100%', overflowX: 'auto' }}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          style={{ width: '100%', minWidth: 550, height }}
          onMouseLeave={() => setHoveredIdx(null)}
        >
          {/* Y Axis Gridlines */}
          {[0, 0.33, 0.66, 1].map((pct, i) => {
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
                  {formatNumber(val, true)}
                </text>
              </g>
            );
          })}

          {/* Area polygon */}
          <polygon
            points={areaPoints}
            fill={color}
            opacity="0.15"
          />

          {/* Top border line */}
          <polyline
            points={linePoints}
            fill="none"
            stroke={color}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data Points and interaction zones */}
          {data.map((d, i) => {
            const cx = getX(i);
            const cy = getY(d.value);
            const isHovered = hoveredIdx === i;

            return (
              <g key={i}>
                <rect
                  x={cx - 20}
                  y={paddingTop}
                  width={40}
                  height={chartHeight}
                  fill="transparent"
                  onMouseEnter={() => setHoveredIdx(i)}
                  style={{ cursor: 'pointer' }}
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHovered ? 5 : 3.5}
                  fill={color}
                  stroke="var(--surface)"
                  strokeWidth={1.5}
                />
                <text
                  x={cx}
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
          items={[
            {
              label: 'Released Supply',
              value: `${formatNumber(data[hoveredIdx].value, true)} ${unit}`.trim(),
              color,
            },
          ]}
        />
      )}
    </div>
  );
};
