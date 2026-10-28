export type AlertKind = 'unlock_7d' | 'emission_threshold' | 'buyback_threshold';

export interface AlertItem {
  id: string;
  tokenSlug: string;
  tokenTicker: string;
  type: AlertKind;
  threshold: string;
  channel: 'email' | 'push';
  lastFired: string;
  paused: boolean;
}

export const REAL_ALERTS_SEED: AlertItem[] = [
  {
    id: 'seed-sol',
    tokenSlug: 'solana',
    tokenTicker: 'SOL',
    type: 'unlock_7d',
    threshold: 'Unlock > $100M in 7 days',
    channel: 'email',
    lastFired: 'Never',
    paused: false,
  },
  {
    id: 'seed-sui',
    tokenSlug: 'sui',
    tokenTicker: 'SUI',
    type: 'unlock_7d',
    threshold: 'Unlock > $100M in 7 days',
    channel: 'push',
    lastFired: 'Never',
    paused: false,
  },
  {
    id: 'seed-arb',
    tokenSlug: 'arbitrum',
    tokenTicker: 'ARB',
    type: 'emission_threshold',
    threshold: 'Next 7D Emission > 2.0% supply',
    channel: 'email',
    lastFired: 'Never',
    paused: false,
  },
  {
    id: 'seed-eth',
    tokenSlug: 'ethereum',
    tokenTicker: 'ETH',
    type: 'buyback_threshold',
    threshold: '30D Buyback > $50,000,000',
    channel: 'email',
    lastFired: 'Never',
    paused: false,
  },
];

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
