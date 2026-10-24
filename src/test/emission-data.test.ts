import { describe, it, expect } from 'vitest';
import { normalizeEmissions, DL_ATTRIBUTION } from '../lib/emissionData';

const raw = [
  {
    token: 'ARB',
    name: 'Arbitrum',
    gecko_id: 'arbitrum',
    protocolId: 'arbitrum',
    circSupply: 1000,
    maxSupply: 10000,
    totalLocked: 500,
    mcap: 1500,
    unlocksPerDay: 12,
  },
  { token: 'BAD' },
  { name: 'No token', circSupply: 'not-a-number' },
];

describe('normalizeEmissions', () => {
  it('maps DefiLlama emission fields and drops rows without a name', () => {
    const rows = normalizeEmissions(raw);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({
      name: 'Arbitrum',
      token: 'ARB',
      slug: 'arbitrum',
      circulatingSupply: 1000,
      maxSupply: 10000,
      totalLocked: 500,
      mcap: 1500,
      unlocksPerDay: 12,
    });
  });

  it('turns non-numeric values into null instead of guessing', () => {
    const rows = normalizeEmissions(raw);
    expect(rows[1]).toMatchObject({ name: 'No token', circulatingSupply: null, slug: null });
  });

  it('returns an empty list for a non-array body', () => {
    expect(normalizeEmissions({ error: 'Upgrade' })).toEqual([]);
  });

  it('names its attribution', () => {
    expect(DL_ATTRIBUTION).toBe('Powered by DefiLlama');
  });
});
