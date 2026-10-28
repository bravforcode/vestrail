import { describe, it, expect } from 'vitest';
import type { RealToken, RealUnlockEvent, RealProtocolBuyback, RealMarketMaker } from '../types/crypto';
import type { RealStockCandidate, RealMarketPulse } from '../types/market';

describe('Real Data Type Contracts', () => {
  it('instantiates valid RealToken structure matching production schemas', () => {
    const unlock: RealUnlockEvent = {
      id: 'arb-unlock-1',
      date: '2026-11-16',
      daysRemaining: 18,
      amount: 92650000,
      valueUSD: 53737000,
      percentOfCirculating: 2.5,
      type: 'cliff',
      recipientGroup: 'Team, Advisors, and Investors',
    };

    const token: RealToken = {
      id: 'arbitrum',
      slug: 'arbitrum',
      symbol: 'ARB',
      ticker: 'ARB',
      name: 'Arbitrum',
      price: 0.58,
      change24h: 2.4,
      marketCap: 2150000000,
      fdv: 5800000000,
      circulatingSupply: 3700000000,
      totalSupply: 10000000000,
      maxSupply: 10000000000,
      category: 'Layer 2',
      upcomingUnlock: unlock,
      emissionRateAnnualPct: 11.2,
      rank: 38,
      avatarUrl: 'https://assets.coingecko.com/coins/images/16547/thumb/arbitrum.png',
    };
    expect(token.symbol).toBe('ARB');
    expect(token.upcomingUnlock?.type).toBe('cliff');
  });

  it('instantiates valid RealProtocolBuyback and RealMarketMaker', () => {
    const buyback: RealProtocolBuyback = {
      protocolId: 'hyperliquid',
      name: 'Hyperliquid',
      symbol: 'HYPE',
      category: 'Perpetuals',
      fee24h: 1200000,
      fee7d: 8400000,
      fee30d: 36000000,
      buybackRevenue30d: 36000000,
      burnOrTreasuryMechanism: '100% of trading fees burn/purchase HYPE',
      annualizedYieldPct: 18.4,
      change30dPct: 24.5,
      sourceAttribution: 'DefiLlama Fees & Revenue API',
    };
    expect(buyback.protocolId).toBe('hyperliquid');

    const mm: RealMarketMaker = {
      id: 'wintermute',
      name: 'Wintermute',
      type: 'Institutional Desk',
      grade: 'AAA',
      volume24hUSD: 4200000000,
      pairsTracked: 1450,
      primaryVenues: ['Binance', 'Bybit', 'Coinbase', 'Uniswap v3'],
      headquarters: 'London, UK / Singapore',
      complianceRating: 'SOC2 Type II / FCA Registered',
      avgSpreadBps: 2.1,
    };
    expect(mm.grade).toBe('AAA');
  });

  it('instantiates valid RealStockCandidate and RealMarketPulse', () => {
    const candidate: RealStockCandidate = {
      ticker: 'NVDA',
      name: 'NVIDIA Corporation',
      sector: 'Technology',
      price: 142.5,
      change_24h_pct: 3.2,
      strategies: ['Momentum Breakout', 'Volume Expansion'],
      confidence_score: 94,
      market_cap: 3500000000000,
      market_cap_tier: 'Mega',
      setup: {
        entry_price: 142.5,
        stop_loss: 136.8,
        target_price: 159.6,
        target_return_pct: 12.0,
        risk_reward_ratio: 3.0,
        atr_14: 3.8,
        risk_per_share: 5.7,
        reward_per_share: 17.1,
        max_shares_recommended: 175,
        dollar_risk: 997.5,
        position_value: 24937.5,
      },
      factors: {
        momentum_score: 95,
        trend_quality: 92,
        volume_confirmation: 88,
        volatility_squeeze: 84,
        fundamental_quality: 96,
      },
    };
    expect(candidate.ticker).toBe('NVDA');

    const pulse: RealMarketPulse = {
      indices: {
        SPY: { name: 'S&P 500 ETF', price: 580.5, change_pct: 0.45 },
        QQQ: { name: 'Invesco QQQ Trust', price: 505.2, change_pct: 0.8 },
        VIX: { name: 'CBOE Volatility Index', price: 15.2, change_pct: -3.2 },
        IWM: { name: 'Russell 2000 ETF', price: 220.1, change_pct: 0.1 },
      },
      scan_status: 'Completed',
      stocks_scanned: 1015,
      candidates_found: 12,
      top_opportunity: {
        ticker: 'NVDA',
        target_return_pct: 14.5,
        risk_reward_ratio: 2.8,
        strategy: 'Momentum Breakout',
      },
      active_signals: {
        total: 12,
        momentum: 6,
        earnings: 2,
        oversold: 3,
        quality: 1,
      },
      expected_return_avg: 9.8,
      win_rate_pct: 72.4,
      last_scan_time: '2026-10-28T18:00:00Z',
    };
    expect(pulse.stocks_scanned).toBe(1015);
  });
});
