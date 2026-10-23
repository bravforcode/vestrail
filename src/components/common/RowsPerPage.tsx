import React from 'react';

export interface RowsPerPageProps {
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  options?: number[];
}

export const RowsPerPage: React.FC<RowsPerPageProps> = ({
  pageSize,
  onPageSizeChange,
  options = [10, 25, 50, 100],
}) => {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-secondary)' }}>
      <label htmlFor="rows-per-page-select">Rows per page:</label>
      <select
        id="rows-per-page-select"
        value={pageSize}
        onChange={(e) => onPageSizeChange(Number(e.target.value))}
        style={{ padding: '4px 8px', fontSize: 13 }}
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
};
