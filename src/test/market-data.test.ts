import { describe, it, expect, vi } from 'vitest';
import { normalizeMarkets, loadMarkets, CG_ATTRIBUTION } from '../lib/marketData';

const raw = [
  {
    id: 'arbitrum',
    symbol: 'arb',
    name: 'Arbitrum',
    market_cap_rank: 40,
    current_price: 1.2,
    market_cap: 1500000000,
    fully_diluted_valuation: 2000000000,
    total_volume: 300000000,
    circulating_supply: 1000000000,
    total_supply: 10000000000,
    max_supply: 10000000000,
    price_change_percentage_24h: -2.5,
  },
  { id: 'broken', symbol: 'bad' },
];

describe('normalizeMarkets', () => {
  it('maps CoinGecko fields and drops rows without a numeric price', () => {
    const rows = normalizeMarkets(raw);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      slug: 'arbitrum',
      ticker: 'ARB',
      name: 'Arbitrum',
      price: 1.2,
      marketCap: 1500000000,
      change24h: -2.5,
    });
  });

  it('returns an empty list for a non-array body', () => {
    expect(normalizeMarkets({ error: 'rate limited' })).toEqual([]);
  });
});

describe('loadMarkets', () => {
  it('reports an error and no rows when the request fails', async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new Error('network down'));
    const result = await loadMarkets(fetchImpl as unknown as typeof fetch, '/api/markets');
    expect(result.status).toBe('error');
    expect(result).not.toHaveProperty('rows');
  });

  it('returns rows with CoinGecko attribution when our API responds ok', async () => {
    const body = { status: 'ok', attribution: CG_ATTRIBUTION, rows: normalizeMarkets(raw) };
    const fetchImpl = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } }));
    const result = await loadMarkets(fetchImpl as unknown as typeof fetch, '/api/markets');
    expect(result.status).toBe('ok');
    if (result.status === 'ok') {
      expect(result.rows).toHaveLength(1);
      expect(result.attribution).toBe(CG_ATTRIBUTION);
    }
    expect(CG_ATTRIBUTION).toBe('Powered by CoinGecko');
  });

  it('treats a 502 from our API as an error with no rows', async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify({ status: 'error', reason: 'upstream' }), { status: 502 }));
    const result = await loadMarkets(fetchImpl as unknown as typeof fetch, '/api/markets');
    expect(result.status).toBe('error');
    expect(result).not.toHaveProperty('rows');
  });
});
