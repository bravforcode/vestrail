const currencyCompactFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 2,
});

const currencyStandardFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 4,
});

const numberCompactFormatter = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 2,
});

const numberStandardFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 2,
});

export function formatCurrency(val: number, compact = true): string {
  if (isNaN(val) || val === null || val === undefined) return '$0.00';
  if (compact && Math.abs(val) >= 1000) {
    return currencyCompactFormatter.format(val);
  }
  return currencyStandardFormatter.format(val);
}

export function formatNumber(val: number, compact = false): string {
  if (isNaN(val) || val === null || val === undefined) return '0';
  if (compact && Math.abs(val) >= 1000) {
    return numberCompactFormatter.format(val);
  }
  return numberStandardFormatter.format(val);
}

export function formatPercent(val: number, includeSign = false): string {
  if (isNaN(val) || val === null || val === undefined) return '0.00%';
  const formatted = val.toFixed(2) + '%';
  if (includeSign && val > 0) {
    return '+' + formatted;
  }
  return formatted;
}

export function formatDate(isoString: string): string {
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return isoString;
  }
}
