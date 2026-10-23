import React from 'react';
import { DownloadIcon } from './Icons';
import { Button } from './Button';
import { downloadCsv, generateCsv } from '../../lib/csv';

export interface CsvButtonProps {
  filename: string;
  headers: string[];
  rows: (string | number | null | undefined)[][];
  label?: string;
  className?: string;
}

export const CsvButton: React.FC<CsvButtonProps> = ({
  filename,
  headers,
  rows,
  label = 'Export CSV',
  className = '',
}) => {
  const handleExport = () => {
    const csv = generateCsv(headers, rows);
    downloadCsv(filename, csv);
  };

  return (
    <Button
      variant="secondary"
      size="sm"
      className={className}
      onClick={handleExport}
      title="Export table data to CSV file"
    >
      <DownloadIcon size={14} />
      {label}
    </Button>
  );
};
