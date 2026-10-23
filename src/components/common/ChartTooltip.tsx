import React from 'react';

export interface ChartTooltipProps {
  visible: boolean;
  x: number;
  y: number;
  title: string;
  items: { label: string; value: string; color?: string }[];
}

export const ChartTooltip: React.FC<ChartTooltipProps> = ({
  visible,
  x,
  y,
  title,
  items,
}) => {
  if (!visible) return null;

  return (
    <div
      className="chart-tooltip"
      style={{
        left: x + 12,
        top: y - 10,
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: 4, color: 'var(--text-heading)' }}>
        {title}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {items.map((it, idx) => (
          <div
            key={idx}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {it.color && (
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 2,
                    backgroundColor: it.color,
                    display: 'inline-block',
                  }}
                />
              )}
              <span style={{ color: 'var(--text-secondary)' }}>{it.label}:</span>
            </div>
            <span style={{ fontWeight: 600 }} className="tabular-nums">
              {it.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
