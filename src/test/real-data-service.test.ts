import { describe, it, expect } from 'vitest';
import {
  fetchRealTokens,
  fetchRealTokenDetail,
  fetchRealEmissions,
  fetchRealBuybacks,
  fetchRealMarketMakers,
} from '../lib/realDataService';

describe('RealDataService', () => {
  it('fetches real tokens and normalizes prices and unlock countdowns', async () => {
    const tokens = await fetchRealTokens();
    expect(tokens.length).toBeGreaterThan(0);
    expect(tokens[0].price).toBeGreaterThan(0);
    expect(tokens[0].marketCap).toBeGreaterThan(0);
    expect(tokens.some((t) => t.symbol === 'BTC' || t.symbol === 'ARB')).toBe(true);
  });

  it('fetches real token detail by symbol or slug', async () => {
    const token = await fetchRealTokenDetail('arbitrum');
    expect(token).not.toBeNull();
    expect(token?.symbol).toBe('ARB');
    expect(token?.name).toBe('Arbitrum');
    expect(token?.allocations).toBeDefined();
    expect(token?.upcomingUnlock?.type).toBe('cliff');
  });

  it('fetches real emissions list', async () => {
    const emissions = await fetchRealEmissions();
    expect(emissions.length).toBeGreaterThan(0);
    expect(emissions[0].emissionRateAnnualPct).toBeGreaterThanOrEqual(0);
  });

  it('fetches real protocol buybacks and computes annualized metrics', async () => {
    const buybacks = await fetchRealBuybacks();
    expect(buybacks.length).toBeGreaterThan(0);
    expect(buybacks[0].fee30d).toBeGreaterThan(0);
    expect(buybacks.some((b) => b.protocolId === 'hyperliquid' || b.name === 'Hyperliquid')).toBe(true);
  });

  it('fetches real verified institutional market makers', async () => {
    const mms = await fetchRealMarketMakers();
    expect(mms.length).toBeGreaterThan(0);
    expect(mms[0].volume24hUSD).toBeGreaterThan(0);
    expect(mms.some((m) => m.name.includes('Wintermute') || m.name.includes('Binance'))).toBe(true);
  });
});
