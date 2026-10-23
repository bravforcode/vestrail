import { describe, it, expect } from 'vitest';
import { formatAlertThreshold } from '../lib/alerts';

describe('formatAlertThreshold', () => {
  it('wraps a bare dollar amount in the unlock phrase', () => {
    expect(formatAlertThreshold('unlock_7d', '5M')).toBe('Unlock > $5M in 7 days');
  });

  it('wraps a bare dollar amount in the buyback phrase', () => {
    expect(formatAlertThreshold('buyback_threshold', '5M')).toBe('30D Buyback > $5M');
  });

  it('accepts a leading ">" or "$" without doubling them', () => {
    expect(formatAlertThreshold('buyback_threshold', '> $5M')).toBe('30D Buyback > $5M');
  });

  it('keeps a percentage as a percentage for emission alerts', () => {
    expect(formatAlertThreshold('emission_threshold', '1.5%')).toBe('Next 7D Emission > 1.5%');
  });

  it('keeps input that already names the metric as typed', () => {
    expect(formatAlertThreshold('unlock_7d', 'Next 7D > $5M')).toBe('Next 7D > $5M');
  });

  it('returns null for blank input so the caller can use its default', () => {
    expect(formatAlertThreshold('unlock_7d', '   ')).toBeNull();
  });
});
