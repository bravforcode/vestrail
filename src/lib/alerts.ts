export type AlertKind = 'unlock_7d' | 'emission_threshold' | 'buyback_threshold';

// A value with no metric name: "5M", "$5M", "> 5M", "1.5%".
const BARE_AMOUNT = /^(>\s*)?\$?\d[\d.,]*\s*(%|[KMB])?$/i;

/**
 * Turns a bare threshold such as "5M" into the same phrasing the seeded alerts use.
 * Input that already names the metric is kept as typed. Returns null for blank input.
 */
export function formatAlertThreshold(type: AlertKind, raw: string): string | null {
  const text = raw.trim();
  if (!text) return null;
  if (!BARE_AMOUNT.test(text)) return text;

  const amount = text.replace(/^>\s*/, '').replace(/^\$/, '');
  if (type === 'emission_threshold') return `Next 7D Emission > ${amount}`;

  const dollars = amount.endsWith('%') ? amount : `$${amount}`;
  return type === 'unlock_7d' ? `Unlock > ${dollars} in 7 days` : `30D Buyback > ${dollars}`;
}
