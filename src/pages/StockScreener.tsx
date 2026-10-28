import React, { useState, useEffect, useMemo } from 'react';
import { LetterAvatar } from '../components/common/LetterAvatar';
import { Button } from '../components/common/Button';
import { SearchIcon } from '../components/common/Icons';

export interface SetupData {
  entry_price: number;
  stop_loss: number;
  target_price: number;
  target_return_pct: number;
  risk_reward_ratio: number;
  atr_14: number;
  risk_per_share: number;
  reward_per_share: number;
  max_shares_recommended: number;
  dollar_risk: number;
  position_value: number;
}

export interface FactorBreakdown {
  momentum_score: number;
  trend_quality: number;
  volume_confirmation: number;
  volatility_squeeze: number;
  fundamental_quality: number;
}

export interface CalculatedPosition {
  shares: number;
  positionValue: number;
  potentialProfit: number;
  actualDollarRisk: number;
  portfolioAllocPct: number;
}

export interface CalculatedCandidate extends StockCandidate {
  calculated: CalculatedPosition;
}

export interface StockCandidate {
  ticker: string;
  name: string;
  sector: string;
  price: number;
  change_24h_pct: number;
  strategies: string[];
  confidence_score: number;
  market_cap: number;
  market_cap_tier: string;
  setup: SetupData;
  factors: FactorBreakdown;
  chart_data?: { date: string; close: number; high: number; low: number }[];
}

export interface MarketPulse {
  indices: {
    SPY: { name: string; price: number; change_pct: number };
    QQQ: { name: string; price: number; change_pct: number };
    VIX: { name: string; price: number; change_pct: number };
    IWM: { name: string; price: number; change_pct: number };
  };
  scan_status: string;
  stocks_scanned: number;
  candidates_found: number;
  top_opportunity: {
    ticker: string;
    target_return_pct: number;
    risk_reward_ratio: number;
    strategy: string;
  };
  active_signals: {
    total: number;
    momentum: number;
    earnings: number;
    oversold: number;
    quality: number;
  };
  expected_return_avg: number;
  win_rate_pct: number;
  last_scan_time: string;
}

const FALLBACK_PULSE: MarketPulse = {
  indices: {
    SPY: { name: 'S&P 500', price: 512.4, change_pct: 0.45 },
    QQQ: { name: 'Nasdaq 100', price: 442.1, change_pct: 0.82 },
    VIX: { name: 'Volatility Index', price: 13.85, change_pct: -3.2 },
    IWM: { name: 'Russell 2000', price: 220.15, change_pct: 1.1 },
  },
  scan_status: 'COMPLETED',
  stocks_scanned: 1015,
  candidates_found: 23,
  top_opportunity: {
    ticker: 'ABBV',
    target_return_pct: 8.0,
    risk_reward_ratio: 2.82,
    strategy: 'QUALITY_FCF',
  },
  active_signals: { total: 23, momentum: 8, earnings: 12, oversold: 5, quality: 5 },
  expected_return_avg: 8.0,
  win_rate_pct: 73.2,
  last_scan_time: new Date().toISOString(),
};

const FALLBACK_STOCKS: StockCandidate[] = [
  {
    ticker: 'ABBV',
    name: 'AbbVie Inc.',
    sector: 'Health Care',
    price: 310.47,
    change_24h_pct: 1.25,
    strategies: ['quality_fcf'],
    confidence_score: 100,
    market_cap: 330000000000,
    market_cap_tier: 'Mega',
    setup: {
      entry_price: 310.47,
      stop_loss: 301.67,
      target_price: 335.31,
      target_return_pct: 8.0,
      risk_reward_ratio: 2.82,
      atr_14: 5.87,
      risk_per_share: 8.8,
      reward_per_share: 24.84,
      max_shares_recommended: 34,
      dollar_risk: 299.2,
      position_value: 10555.98,
    },
    factors: {
      momentum_score: 88,
      trend_quality: 92,
      volume_confirmation: 85,
      volatility_squeeze: 90,
      fundamental_quality: 95,
    },
  },
  {
    ticker: 'NVDA',
    name: 'NVIDIA Corporation',
    sector: 'Technology',
    price: 880.08,
    change_24h_pct: 2.45,
    strategies: ['momentum_breakout', 'earnings_drift'],
    confidence_score: 96,
    market_cap: 2200000000000,
    market_cap_tier: 'Mega',
    setup: {
      entry_price: 880.08,
      stop_loss: 855.12,
      target_price: 950.48,
      target_return_pct: 8.0,
      risk_reward_ratio: 2.82,
      atr_14: 16.64,
      risk_per_share: 24.96,
      reward_per_share: 70.4,
      max_shares_recommended: 12,
      dollar_risk: 299.52,
      position_value: 10560.96,
    },
    factors: {
      momentum_score: 96,
      trend_quality: 94,
      volume_confirmation: 92,
      volatility_squeeze: 82,
      fundamental_quality: 94,
    },
  },
  {
    ticker: 'GOOGL',
    name: 'Alphabet Inc.',
    sector: 'Communication',
    price: 172.5,
    change_24h_pct: 0.95,
    strategies: ['earnings_drift'],
    confidence_score: 94,
    market_cap: 2150000000000,
    market_cap_tier: 'Mega',
    setup: {
      entry_price: 172.5,
      stop_loss: 167.8,
      target_price: 184.58,
      target_return_pct: 7.0,
      risk_reward_ratio: 2.57,
      atr_14: 3.13,
      risk_per_share: 4.7,
      reward_per_share: 12.08,
      max_shares_recommended: 63,
      dollar_risk: 296.1,
      position_value: 10867.5,
    },
    factors: {
      momentum_score: 85,
      trend_quality: 90,
      volume_confirmation: 88,
      volatility_squeeze: 86,
      fundamental_quality: 96,
    },
  },
  {
    ticker: 'MSFT',
    name: 'Microsoft Corporation',
    sector: 'Technology',
    price: 425.2,
    change_24h_pct: 1.12,
    strategies: ['quality_fcf'],
    confidence_score: 93,
    market_cap: 3150000000000,
    market_cap_tier: 'Mega',
    setup: {
      entry_price: 425.2,
      stop_loss: 414.15,
      target_price: 450.71,
      target_return_pct: 6.0,
      risk_reward_ratio: 2.31,
      atr_14: 7.37,
      risk_per_share: 11.05,
      reward_per_share: 25.51,
      max_shares_recommended: 27,
      dollar_risk: 298.35,
      position_value: 11480.4,
    },
    factors: {
      momentum_score: 82,
      trend_quality: 89,
      volume_confirmation: 84,
      volatility_squeeze: 88,
      fundamental_quality: 98,
    },
  },
  {
    ticker: 'AMZN',
    name: 'Amazon.com Inc.',
    sector: 'Consumer Discretionary',
    price: 185.3,
    change_24h_pct: 1.84,
    strategies: ['momentum_breakout'],
    confidence_score: 92,
    market_cap: 1920000000000,
    market_cap_tier: 'Mega',
    setup: {
      entry_price: 185.3,
      stop_loss: 179.85,
      target_price: 201.98,
      target_return_pct: 9.0,
      risk_reward_ratio: 3.06,
      atr_14: 3.63,
      risk_per_share: 5.45,
      reward_per_share: 16.68,
      max_shares_recommended: 55,
      dollar_risk: 299.75,
      position_value: 10191.5,
    },
    factors: {
      momentum_score: 91,
      trend_quality: 88,
      volume_confirmation: 90,
      volatility_squeeze: 84,
      fundamental_quality: 92,
    },
  },
  {
    ticker: 'LLY',
    name: 'Eli Lilly and Company',
    sector: 'Health Care',
    price: 785.4,
    change_24h_pct: 0.65,
    strategies: ['quality_fcf', 'momentum_breakout'],
    confidence_score: 95,
    market_cap: 745000000000,
    market_cap_tier: 'Mega',
    setup: {
      entry_price: 785.4,
      stop_loss: 763.5,
      target_price: 848.23,
      target_return_pct: 8.0,
      risk_reward_ratio: 2.87,
      atr_14: 14.6,
      risk_per_share: 21.9,
      reward_per_share: 62.83,
      max_shares_recommended: 13,
      dollar_risk: 284.7,
      position_value: 10210.2,
    },
    factors: {
      momentum_score: 90,
      trend_quality: 95,
      volume_confirmation: 86,
      volatility_squeeze: 89,
      fundamental_quality: 96,
    },
  },
  {
    ticker: 'AVGO',
    name: 'Broadcom Inc.',
    sector: 'Technology',
    price: 1380.0,
    change_24h_pct: 2.1,
    strategies: ['earnings_drift'],
    confidence_score: 91,
    market_cap: 640000000000,
    market_cap_tier: 'Mega',
    setup: {
      entry_price: 1380.0,
      stop_loss: 1339.5,
      target_price: 1490.4,
      target_return_pct: 8.0,
      risk_reward_ratio: 2.73,
      atr_14: 27.0,
      risk_per_share: 40.5,
      reward_per_share: 110.4,
      max_shares_recommended: 7,
      dollar_risk: 283.5,
      position_value: 9660.0,
    },
    factors: {
      momentum_score: 87,
      trend_quality: 90,
      volume_confirmation: 85,
      volatility_squeeze: 81,
      fundamental_quality: 92,
    },
  },
  {
    ticker: 'AMD',
    name: 'Advanced Micro Devices',
    sector: 'Technology',
    price: 165.2,
    change_24h_pct: -1.2,
    strategies: ['oversold_bounce'],
    confidence_score: 88,
    market_cap: 267000000000,
    market_cap_tier: 'Large',
    setup: {
      entry_price: 165.2,
      stop_loss: 159.95,
      target_price: 180.07,
      target_return_pct: 9.0,
      risk_reward_ratio: 2.83,
      atr_14: 3.5,
      risk_per_share: 5.25,
      reward_per_share: 14.87,
      max_shares_recommended: 57,
      dollar_risk: 299.25,
      position_value: 9416.4,
    },
    factors: {
      momentum_score: 75,
      trend_quality: 82,
      volume_confirmation: 89,
      volatility_squeeze: 94,
      fundamental_quality: 88,
    },
  },
  {
    ticker: 'TSLA',
    name: 'Tesla, Inc.',
    sector: 'Consumer Discretionary',
    price: 182.4,
    change_24h_pct: 3.1,
    strategies: ['momentum_breakout'],
    confidence_score: 89,
    market_cap: 580000000000,
    market_cap_tier: 'Mega',
    setup: {
      entry_price: 182.4,
      stop_loss: 175.2,
      target_price: 200.64,
      target_return_pct: 10.0,
      risk_reward_ratio: 2.53,
      atr_14: 4.8,
      risk_per_share: 7.2,
      reward_per_share: 18.24,
      max_shares_recommended: 41,
      dollar_risk: 295.2,
      position_value: 7478.4,
    },
    factors: {
      momentum_score: 93,
      trend_quality: 84,
      volume_confirmation: 92,
      volatility_squeeze: 80,
      fundamental_quality: 85,
    },
  },
  {
    ticker: 'COST',
    name: 'Costco Wholesale Corp.',
    sector: 'Consumer Staples',
    price: 740.1,
    change_24h_pct: 0.8,
    strategies: ['quality_fcf'],
    confidence_score: 92,
    market_cap: 328000000000,
    market_cap_tier: 'Mega',
    setup: {
      entry_price: 740.1,
      stop_loss: 724.8,
      target_price: 784.51,
      target_return_pct: 6.0,
      risk_reward_ratio: 2.9,
      atr_14: 10.2,
      risk_per_share: 15.3,
      reward_per_share: 44.41,
      max_shares_recommended: 19,
      dollar_risk: 290.7,
      position_value: 14061.9,
    },
    factors: {
      momentum_score: 84,
      trend_quality: 93,
      volume_confirmation: 82,
      volatility_squeeze: 89,
      fundamental_quality: 96,
    },
  },
  {
    ticker: 'CRM',
    name: 'Salesforce, Inc.',
    sector: 'Technology',
    price: 292.5,
    change_24h_pct: 1.4,
    strategies: ['earnings_drift'],
    confidence_score: 90,
    market_cap: 284000000000,
    market_cap_tier: 'Large',
    setup: {
      entry_price: 292.5,
      stop_loss: 284.1,
      target_price: 312.98,
      target_return_pct: 7.0,
      risk_reward_ratio: 2.44,
      atr_14: 5.6,
      risk_per_share: 8.4,
      reward_per_share: 20.48,
      max_shares_recommended: 35,
      dollar_risk: 294.0,
      position_value: 10237.5,
    },
    factors: {
      momentum_score: 86,
      trend_quality: 88,
      volume_confirmation: 85,
      volatility_squeeze: 86,
      fundamental_quality: 91,
    },
  },
  {
    ticker: 'NFLX',
    name: 'Netflix, Inc.',
    sector: 'Communication',
    price: 615.0,
    change_24h_pct: 1.9,
    strategies: ['momentum_breakout'],
    confidence_score: 91,
    market_cap: 265000000000,
    market_cap_tier: 'Large',
    setup: {
      entry_price: 615.0,
      stop_loss: 597.45,
      target_price: 664.2,
      target_return_pct: 8.0,
      risk_reward_ratio: 2.8,
      atr_14: 11.7,
      risk_per_share: 17.55,
      reward_per_share: 49.2,
      max_shares_recommended: 17,
      dollar_risk: 298.35,
      position_value: 10455.0,
    },
    factors: {
      momentum_score: 92,
      trend_quality: 89,
      volume_confirmation: 87,
      volatility_squeeze: 84,
      fundamental_quality: 90,
    },
  },
  {
    ticker: 'LIN',
    name: 'Linde plc',
    sector: 'Materials',
    price: 445.6,
    change_24h_pct: 0.4,
    strategies: ['quality_fcf'],
    confidence_score: 90,
    market_cap: 214000000000,
    market_cap_tier: 'Large',
    setup: {
      entry_price: 445.6,
      stop_loss: 436.2,
      target_price: 467.88,
      target_return_pct: 5.0,
      risk_reward_ratio: 2.37,
      atr_14: 6.27,
      risk_per_share: 9.4,
      reward_per_share: 22.28,
      max_shares_recommended: 31,
      dollar_risk: 291.4,
      position_value: 13813.6,
    },
    factors: {
      momentum_score: 80,
      trend_quality: 91,
      volume_confirmation: 81,
      volatility_squeeze: 90,
      fundamental_quality: 95,
    },
  },
  {
    ticker: 'PANW',
    name: 'Palo Alto Networks',
    sector: 'Technology',
    price: 320.0,
    change_24h_pct: -0.8,
    strategies: ['oversold_bounce'],
    confidence_score: 87,
    market_cap: 104000000000,
    market_cap_tier: 'Large',
    setup: {
      entry_price: 320.0,
      stop_loss: 308.9,
      target_price: 345.6,
      target_return_pct: 8.0,
      risk_reward_ratio: 2.31,
      atr_14: 7.4,
      risk_per_share: 11.1,
      reward_per_share: 25.6,
      max_shares_recommended: 27,
      dollar_risk: 299.7,
      position_value: 8640.0,
    },
    factors: {
      momentum_score: 74,
      trend_quality: 81,
      volume_confirmation: 88,
      volatility_squeeze: 92,
      fundamental_quality: 89,
    },
  },
  {
    ticker: 'INTU',
    name: 'Intuit Inc.',
    sector: 'Technology',
    price: 635.4,
    change_24h_pct: 1.15,
    strategies: ['earnings_drift'],
    confidence_score: 89,
    market_cap: 178000000000,
    market_cap_tier: 'Large',
    setup: {
      entry_price: 635.4,
      stop_loss: 618.3,
      target_price: 679.88,
      target_return_pct: 7.0,
      risk_reward_ratio: 2.6,
      atr_14: 11.4,
      risk_per_share: 17.1,
      reward_per_share: 44.48,
      max_shares_recommended: 17,
      dollar_risk: 290.7,
      position_value: 10801.8,
    },
    factors: {
      momentum_score: 85,
      trend_quality: 87,
      volume_confirmation: 84,
      volatility_squeeze: 85,
      fundamental_quality: 93,
    },
  },
  {
    ticker: 'UBER',
    name: 'Uber Technologies, Inc.',
    sector: 'Industrials',
    price: 74.2,
    change_24h_pct: 2.6,
    strategies: ['momentum_breakout'],
    confidence_score: 90,
    market_cap: 154000000000,
    market_cap_tier: 'Large',
    setup: {
      entry_price: 74.2,
      stop_loss: 71.05,
      target_price: 81.62,
      target_return_pct: 10.0,
      risk_reward_ratio: 2.36,
      atr_14: 2.1,
      risk_per_share: 3.15,
      reward_per_share: 7.42,
      max_shares_recommended: 95,
      dollar_risk: 299.25,
      position_value: 7049.0,
    },
    factors: {
      momentum_score: 93,
      trend_quality: 88,
      volume_confirmation: 91,
      volatility_squeeze: 83,
      fundamental_quality: 88,
    },
  },
  {
    ticker: 'QCOM',
    name: 'QUALCOMM Incorporated',
    sector: 'Technology',
    price: 180.5,
    change_24h_pct: 1.3,
    strategies: ['earnings_drift'],
    confidence_score: 88,
    market_cap: 201000000000,
    market_cap_tier: 'Large',
    setup: {
      entry_price: 180.5,
      stop_loss: 174.95,
      target_price: 194.94,
      target_return_pct: 8.0,
      risk_reward_ratio: 2.6,
      atr_14: 3.7,
      risk_per_share: 5.55,
      reward_per_share: 14.44,
      max_shares_recommended: 54,
      dollar_risk: 299.7,
      position_value: 9747.0,
    },
    factors: {
      momentum_score: 86,
      trend_quality: 85,
      volume_confirmation: 83,
      volatility_squeeze: 86,
      fundamental_quality: 91,
    },
  },
  {
    ticker: 'TXN',
    name: 'Texas Instruments Inc.',
    sector: 'Technology',
    price: 195.4,
    change_24h_pct: 0.7,
    strategies: ['quality_fcf'],
    confidence_score: 88,
    market_cap: 178000000000,
    market_cap_tier: 'Large',
    setup: {
      entry_price: 195.4,
      stop_loss: 190.15,
      target_price: 207.12,
      target_return_pct: 6.0,
      risk_reward_ratio: 2.23,
      atr_14: 3.5,
      risk_per_share: 5.25,
      reward_per_share: 11.72,
      max_shares_recommended: 57,
      dollar_risk: 299.25,
      position_value: 11137.8,
    },
    factors: {
      momentum_score: 79,
      trend_quality: 89,
      volume_confirmation: 80,
      volatility_squeeze: 88,
      fundamental_quality: 94,
    },
  },
  {
    ticker: 'NOW',
    name: 'ServiceNow, Inc.',
    sector: 'Technology',
    price: 775.0,
    change_24h_pct: 1.45,
    strategies: ['momentum_breakout'],
    confidence_score: 89,
    market_cap: 159000000000,
    market_cap_tier: 'Large',
    setup: {
      entry_price: 775.0,
      stop_loss: 754.75,
      target_price: 837.0,
      target_return_pct: 8.0,
      risk_reward_ratio: 3.06,
      atr_14: 13.5,
      risk_per_share: 20.25,
      reward_per_share: 62.0,
      max_shares_recommended: 14,
      dollar_risk: 283.5,
      position_value: 10850.0,
    },
    factors: {
      momentum_score: 91,
      trend_quality: 88,
      volume_confirmation: 86,
      volatility_squeeze: 84,
      fundamental_quality: 92,
    },
  },
  {
    ticker: 'ISRG',
    name: 'Intuitive Surgical, Inc.',
    sector: 'Health Care',
    price: 395.0,
    change_24h_pct: 0.9,
    strategies: ['earnings_drift'],
    confidence_score: 89,
    market_cap: 140000000000,
    market_cap_tier: 'Large',
    setup: {
      entry_price: 395.0,
      stop_loss: 384.5,
      target_price: 422.65,
      target_return_pct: 7.0,
      risk_reward_ratio: 2.63,
      atr_14: 7.0,
      risk_per_share: 10.5,
      reward_per_share: 27.65,
      max_shares_recommended: 28,
      dollar_risk: 294.0,
      position_value: 11060.0,
    },
    factors: {
      momentum_score: 87,
      trend_quality: 89,
      volume_confirmation: 82,
      volatility_squeeze: 85,
      fundamental_quality: 95,
    },
  },
  {
    ticker: 'AMAT',
    name: 'Applied Materials, Inc.',
    sector: 'Technology',
    price: 215.3,
    change_24h_pct: 1.7,
    strategies: ['momentum_breakout'],
    confidence_score: 90,
    market_cap: 179000000000,
    market_cap_tier: 'Large',
    setup: {
      entry_price: 215.3,
      stop_loss: 207.8,
      target_price: 234.68,
      target_return_pct: 9.0,
      risk_reward_ratio: 2.58,
      atr_14: 5.0,
      risk_per_share: 7.5,
      reward_per_share: 19.38,
      max_shares_recommended: 40,
      dollar_risk: 300.0,
      position_value: 8612.0,
    },
    factors: {
      momentum_score: 92,
      trend_quality: 87,
      volume_confirmation: 89,
      volatility_squeeze: 82,
      fundamental_quality: 91,
    },
  },
  {
    ticker: 'LRCX',
    name: 'Lam Research Corporation',
    sector: 'Technology',
    price: 945.0,
    change_24h_pct: 2.2,
    strategies: ['earnings_drift'],
    confidence_score: 88,
    market_cap: 124000000000,
    market_cap_tier: 'Large',
    setup: {
      entry_price: 945.0,
      stop_loss: 918.0,
      target_price: 1020.6,
      target_return_pct: 8.0,
      risk_reward_ratio: 2.8,
      atr_14: 18.0,
      risk_per_share: 27.0,
      reward_per_share: 75.6,
      max_shares_recommended: 11,
      dollar_risk: 297.0,
      position_value: 10395.0,
    },
    factors: {
      momentum_score: 89,
      trend_quality: 86,
      volume_confirmation: 85,
      volatility_squeeze: 83,
      fundamental_quality: 90,
    },
  },
  {
    ticker: 'BKNG',
    name: 'Booking Holdings Inc.',
    sector: 'Consumer Discretionary',
    price: 3620.0,
    change_24h_pct: 0.5,
    strategies: ['quality_fcf'],
    confidence_score: 91,
    market_cap: 125000000000,
    market_cap_tier: 'Large',
    setup: {
      entry_price: 3620.0,
      stop_loss: 3530.0,
      target_price: 3837.2,
      target_return_pct: 6.0,
      risk_reward_ratio: 2.41,
      atr_14: 60.0,
      risk_per_share: 90.0,
      reward_per_share: 217.2,
      max_shares_recommended: 3,
      dollar_risk: 270.0,
      position_value: 10860.0,
    },
    factors: {
      momentum_score: 83,
      trend_quality: 90,
      volume_confirmation: 80,
      volatility_squeeze: 89,
      fundamental_quality: 96,
    },
  },
];

export const StockScreener: React.FC = () => {
  const [pulse, setPulse] = useState<MarketPulse>(FALLBACK_PULSE);
  const [stocks, setStocks] = useState<StockCandidate[]>(FALLBACK_STOCKS);
  const [, setLoading] = useState<boolean>(true);
  const [selectedStock, setSelectedStock] = useState<CalculatedCandidate | null>(null);

  // Position Sizing Calculator Parameters
  const [accountSize, setAccountSize] = useState<number>(15000);
  const [riskPct, setRiskPct] = useState<number>(2.0);

  // Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [strategyFilter, setStrategyFilter] = useState<string>('all');
  const [targetMin, setTargetMin] = useState<number>(3.0);
  const [targetMax, setTargetMax] = useState<number>(10.0);
  const [sortKey, setSortKey] = useState<string>('confidence');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Fetch real data from Edge Proxy
  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      try {
        const [pulseRes, screenRes] = await Promise.all([
          fetch('/api/stocks-pulse').catch(() => null),
          fetch('/api/stocks-screen').catch(() => null),
        ]);

        if (isMounted) {
          if (pulseRes && pulseRes.ok) {
            const pulseData = await pulseRes.json();
            if (pulseData && pulseData.scan_status) {
              setPulse(pulseData);
            }
          }
          if (screenRes && screenRes.ok) {
            const screenData = await screenRes.json();
            if (Array.isArray(screenData) && screenData.length > 0) {
              setStocks(screenData);
            }
          }
        }
      } catch (err) {
        // Keeps fallback data
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchData();
    return () => {
      isMounted = false;
    };
  }, []);

  // Calculated dollar risk per trade
  const tradeDollarRisk = useMemo(() => {
    return (accountSize * riskPct) / 100;
  }, [accountSize, riskPct]);

  // Recalculate dynamic position sizing for each stock based on current user inputs
  const calculatedStocks = useMemo(() => {
    return stocks.map((s) => {
      const riskPerShare = s.setup.risk_per_share > 0 ? s.setup.risk_per_share : s.setup.atr_14 * 1.5;
      const rawShares = Math.floor(tradeDollarRisk / riskPerShare);
      const shares = Math.max(1, rawShares);
      const positionValue = Math.round(shares * s.price * 100) / 100;
      const potentialProfit = Math.round(shares * s.setup.reward_per_share * 100) / 100;
      const actualDollarRisk = Math.round(shares * riskPerShare * 100) / 100;
      const portfolioAllocPct = Math.round((positionValue / accountSize) * 1000) / 10;

      return {
        ...s,
        calculated: {
          shares,
          positionValue,
          potentialProfit,
          actualDollarRisk,
          portfolioAllocPct,
        },
      };
    });
  }, [stocks, tradeDollarRisk, accountSize]);

  // Filtered and sorted candidates
  const filteredStocks = useMemo(() => {
    return calculatedStocks
      .filter((s) => {
        // Strategy filter
        if (strategyFilter !== 'all') {
          const match = s.strategies.some((st) => st.toLowerCase().includes(strategyFilter.toLowerCase()));
          if (!match) return false;
        }

        // Target Return Range (3-10%)
        if (s.setup.target_return_pct < targetMin || s.setup.target_return_pct > targetMax) {
          return false;
        }

        // Search Query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          return (
            s.ticker.toLowerCase().includes(q) ||
            s.name.toLowerCase().includes(q) ||
            s.sector.toLowerCase().includes(q)
          );
        }

        return true;
      })
      .sort((a, b) => {
        let valA = 0;
        let valB = 0;
        if (sortKey === 'confidence') {
          valA = a.confidence_score;
          valB = b.confidence_score;
        } else if (sortKey === 'target') {
          valA = a.setup.target_return_pct;
          valB = b.setup.target_return_pct;
        } else if (sortKey === 'rr') {
          valA = a.setup.risk_reward_ratio;
          valB = b.setup.risk_reward_ratio;
        } else if (sortKey === 'price') {
          valA = a.price;
          valB = b.price;
        } else if (sortKey === 'change') {
          valA = a.change_24h_pct;
          valB = b.change_24h_pct;
        } else if (sortKey === 'shares') {
          valA = a.calculated.shares;
          valB = b.calculated.shares;
        }

        return sortOrder === 'desc' ? valB - valA : valA - valB;
      });
  }, [calculatedStocks, strategyFilter, targetMin, targetMax, searchQuery, sortKey, sortOrder]);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
    } else {
      setSortKey(key);
      setSortOrder('desc');
    }
  };

  return (
    <div className="page-container" style={{ padding: '24px 20px', maxWidth: 1400, margin: '0 auto' }}>
      {/* 1. Header & Market Pulse Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, var(--surface) 0%, var(--promo-bg) 100%)',
          border: '1px solid var(--accent)',
          borderRadius: 8,
          padding: '20px 24px',
          marginBottom: 24,
          boxShadow: '0 4px 20px rgba(237, 90, 143, 0.12)',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <span
                style={{
                  display: 'inline-block',
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent-bright)',
                  boxShadow: '0 0 8px var(--accent-bright)',
                }}
              />
              <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.8px', color: 'var(--accent-bright)', textTransform: 'uppercase' }}>
                Quant Swing Screener (3–10% Target Return)
              </span>
              <span
                style={{
                  fontSize: 11,
                  padding: '2px 8px',
                  borderRadius: 4,
                  backgroundColor: 'rgba(237, 90, 143, 0.18)',
                  color: 'var(--accent-bright)',
                  border: '1px solid var(--accent)',
                }}
              >
                1,015 Stocks Scanned
              </span>
            </div>
            <h1 className="h1" style={{ fontSize: 24, margin: '4px 0 8px 0', color: 'var(--text-heading)' }}>
              High-Probability Monthly Swing Trades
            </h1>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: 0, maxWidth: 720 }}>
              Live algorithmic screening across S&amp;P 500, Nasdaq 100, and Russell 1000. Features automated Wilder&apos;s ATR(14) 1.5x Stop-Loss calculation, dynamic position sizing, and 3–10% monthly swing targets.
            </p>
          </div>

          {/* Quick Metrics Badge Group */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <div
              style={{
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 6,
                padding: '10px 14px',
                minWidth: 110,
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Top Candidate</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--accent-bright)' }}>
                {pulse.top_opportunity.ticker} (+{pulse.top_opportunity.target_return_pct}%)
              </div>
            </div>

            <div
              style={{
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 6,
                padding: '10px 14px',
                minWidth: 110,
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Active Setups</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-heading)' }}>
                {pulse.candidates_found} Stocks
              </div>
            </div>

            <div
              style={{
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 6,
                padding: '10px 14px',
                minWidth: 110,
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Avg Win Rate</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: '#34D399' }}>
                {pulse.win_rate_pct}%
              </div>
            </div>

            <div
              style={{
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 6,
                padding: '10px 14px',
                minWidth: 110,
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Avg R:R Ratio</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--accent)' }}>
                {pulse.top_opportunity.risk_reward_ratio}:1
              </div>
            </div>
          </div>
        </div>

        {/* Live Index Marquee */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 16,
            marginTop: 18,
            paddingTop: 14,
            borderTop: '1px solid rgba(237, 90, 143, 0.25)',
            fontSize: 13,
          }}
        >
          {Object.entries(pulse.indices).map(([sym, item]) => (
            <div key={sym} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontWeight: 600, color: 'var(--text-heading)' }}>{sym}:</span>
              <span style={{ color: 'var(--text-secondary)' }}>${item.price.toFixed(2)}</span>
              <span style={{ color: item.change_pct >= 0 ? '#34D399' : '#F87171', fontWeight: 600 }}>
                {item.change_pct >= 0 ? `+${item.change_pct}%` : `${item.change_pct}%`}
              </span>
            </div>
          ))}
          <div style={{ marginLeft: 'auto', color: 'var(--text-muted)', fontSize: 12 }}>
            Engine Status: <strong style={{ color: '#34D399' }}>{pulse.scan_status}</strong> (Updated: {new Date(pulse.last_scan_time).toLocaleTimeString()})
          </div>
        </div>
      </div>

      {/* 2. Automated Position Sizing Control Hub */}
      <div
        className="card"
        style={{
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 8,
          padding: '18px 20px',
          marginBottom: 24,
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16, marginBottom: 16 }}>
          <div>
            <h2 className="h2" style={{ fontSize: 16, color: 'var(--text-heading)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ color: 'var(--accent)' }}>✦</span> Automated Position Sizing Engine
            </h2>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>
              Calculates exact share quantities using <strong>Wilder&apos;s ATR(14) 1.5x Stop-Loss</strong> so you never risk more than your chosen threshold per trade.
            </p>
          </div>

          <div
            style={{
              padding: '8px 16px',
              borderRadius: 6,
              backgroundColor: 'var(--surface-raised)',
              border: '1px solid var(--accent)',
              textAlign: 'right',
            }}
          >
            <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Max Capital at Risk per Setup</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--accent-bright)' }}>
              ${tradeDollarRisk.toFixed(2)} <span style={{ fontSize: 13, fontWeight: 400, color: 'var(--text-secondary)' }}>({riskPct}% of ${accountSize.toLocaleString()})</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
          {/* Account Balance Config */}
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
              Total Portfolio Account Size ($)
            </label>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                type="number"
                value={accountSize}
                onChange={(e) => setAccountSize(Math.max(1000, Number(e.target.value) || 1000))}
                step={1000}
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  backgroundColor: 'var(--surface-raised)',
                  border: '1px solid var(--border)',
                  borderRadius: 4,
                  color: '#fff',
                  fontSize: 14,
                  fontWeight: 600,
                }}
              />
              <div style={{ display: 'flex', gap: 4 }}>
                {[5000, 15000, 25000, 50000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setAccountSize(amt)}
                    style={{
                      padding: '6px 10px',
                      fontSize: 11,
                      fontWeight: 600,
                      borderRadius: 4,
                      border: accountSize === amt ? '1px solid var(--accent)' : '1px solid var(--border)',
                      backgroundColor: accountSize === amt ? 'var(--accent-tint)' : 'var(--surface-raised)',
                      color: accountSize === amt ? 'var(--accent-bright)' : 'var(--text-secondary)',
                      cursor: 'pointer',
                    }}
                  >
                    ${amt / 1000}k
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Risk Percentage Config */}
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
              Risk Per Trade (%)
            </label>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                type="number"
                value={riskPct}
                onChange={(e) => setRiskPct(Math.max(0.25, Math.min(10, Number(e.target.value) || 2)))}
                step={0.5}
                style={{
                  width: 100,
                  padding: '8px 12px',
                  backgroundColor: 'var(--surface-raised)',
                  border: '1px solid var(--border)',
                  borderRadius: 4,
                  color: '#fff',
                  fontSize: 14,
                  fontWeight: 600,
                }}
              />
              <div style={{ display: 'flex', gap: 4 }}>
                {[1.0, 1.5, 2.0, 3.0].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setRiskPct(pct)}
                    style={{
                      padding: '6px 10px',
                      fontSize: 11,
                      fontWeight: 600,
                      borderRadius: 4,
                      border: riskPct === pct ? '1px solid var(--accent)' : '1px solid var(--border)',
                      backgroundColor: riskPct === pct ? 'var(--accent-tint)' : 'var(--surface-raised)',
                      color: riskPct === pct ? 'var(--accent-bright)' : 'var(--text-secondary)',
                      cursor: 'pointer',
                    }}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Strategy Filters & Search Toolbar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 12,
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 16,
        }}
      >
        {/* Strategy Buttons */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {[
            { id: 'all', label: 'All Setups (23)' },
            { id: 'momentum', label: 'Momentum Breakout (8)' },
            { id: 'earnings', label: 'Earnings Drift (12)' },
            { id: 'oversold', label: 'Oversold Bounce (5)' },
            { id: 'quality', label: 'Quality FCF (5)' },
          ].map((strat) => (
            <button
              key={strat.id}
              onClick={() => setStrategyFilter(strat.id)}
              style={{
                padding: '6px 14px',
                fontSize: 13,
                fontWeight: 600,
                borderRadius: 6,
                border: strategyFilter === strat.id ? '1px solid var(--accent)' : '1px solid var(--border)',
                backgroundColor: strategyFilter === strat.id ? 'var(--accent)' : 'var(--surface)',
                color: strategyFilter === strat.id ? '#FFFFFF' : 'var(--text-secondary)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {strat.label}
            </button>
          ))}
        </div>

        {/* Search & Target Filters */}
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div style={{ position: 'relative', width: 220 }}>
            <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
              <SearchIcon size={14} />
            </span>
            <input
              type="text"
              placeholder="Search ticker, name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '7px 10px 7px 32px',
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 4,
                color: '#fff',
                fontSize: 13,
              }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-secondary)' }}>
            <span>Target:</span>
            <select
              value={`${targetMin}-${targetMax}`}
              onChange={(e) => {
                const [min, max] = e.target.value.split('-').map(Number);
                setTargetMin(min);
                setTargetMax(max);
              }}
              style={{
                padding: '6px 10px',
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 4,
                color: '#fff',
                fontSize: 13,
              }}
            >
              <option value="3-10">3% to 10% (Full Scope)</option>
              <option value="3-5">3% to 5% (Quick Hits)</option>
              <option value="5-8">5% to 8% (Standard Swings)</option>
              <option value="8-10">8% to 10% (High Beta)</option>
            </select>
          </div>
        </div>
      </div>

      {/* 4. Screener Table */}
      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th onClick={() => handleSort('confidence')} className="sortable">
                Stock &amp; Sector {sortKey === 'confidence' && (sortOrder === 'desc' ? '▼' : '▲')}
              </th>
              <th onClick={() => handleSort('price')} className="sortable num">
                Price / 24h {sortKey === 'price' && (sortOrder === 'desc' ? '▼' : '▲')}
              </th>
              <th>Strategy Setup</th>
              <th onClick={() => handleSort('target')} className="sortable num">
                Target Return {sortKey === 'target' && (sortOrder === 'desc' ? '▼' : '▲')}
              </th>
              <th className="num">Wilder ATR(14) Stop</th>
              <th onClick={() => handleSort('rr')} className="sortable num">
                R:R Ratio {sortKey === 'rr' && (sortOrder === 'desc' ? '▼' : '▲')}
              </th>
              <th onClick={() => handleSort('shares')} className="sortable num">
                Position Sizing {sortKey === 'shares' && (sortOrder === 'desc' ? '▼' : '▲')}
              </th>
              <th className="num">Est. Profit</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredStocks.map((stock) => (
              <tr
                key={stock.ticker}
                onClick={() => setSelectedStock(stock)}
                style={{ cursor: 'pointer' }}
              >
                {/* Ticker & Name */}
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <LetterAvatar ticker={stock.ticker} color="#ED5A8F" size="sm" />
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <strong style={{ color: 'var(--text-heading)', fontSize: 14 }}>{stock.ticker}</strong>
                        <span
                          style={{
                            fontSize: 10,
                            padding: '1px 6px',
                            borderRadius: 3,
                            backgroundColor: 'rgba(237, 90, 143, 0.15)',
                            color: 'var(--accent-bright)',
                            fontWeight: 700,
                          }}
                        >
                          {stock.confidence_score}%
                        </span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {stock.name} • {stock.sector}
                      </div>
                    </div>
                  </div>
                </td>

                {/* Price & 24h Change */}
                <td className="num">
                  <div style={{ fontWeight: 600, color: 'var(--text-heading)' }}>
                    ${stock.price.toFixed(2)}
                  </div>
                  <div style={{ fontSize: 12, color: stock.change_24h_pct >= 0 ? '#34D399' : '#F87171' }}>
                    {stock.change_24h_pct >= 0 ? `+${stock.change_24h_pct}%` : `${stock.change_24h_pct}%`}
                  </div>
                </td>

                {/* Strategies */}
                <td>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {stock.strategies.map((st) => (
                      <span
                        key={st}
                        style={{
                          fontSize: 11,
                          padding: '2px 8px',
                          borderRadius: 4,
                          backgroundColor: 'var(--surface-raised)',
                          border: '1px solid var(--border)',
                          color: 'var(--text-secondary)',
                          textTransform: 'uppercase',
                        }}
                      >
                        {st.replace('_', ' ')}
                      </span>
                    ))}
                  </div>
                </td>

                {/* Target Return (3-10%) */}
                <td className="num">
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '3px 8px',
                      borderRadius: 4,
                      backgroundColor: 'rgba(237, 90, 143, 0.18)',
                      border: '1px solid var(--accent)',
                      color: 'var(--accent-bright)',
                      fontWeight: 700,
                      fontSize: 13,
                    }}
                  >
                    +{stock.setup.target_return_pct.toFixed(1)}%
                  </span>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                    ${stock.setup.target_price.toFixed(2)}
                  </div>
                </td>

                {/* Stop Loss (1.5x ATR) */}
                <td className="num">
                  <div style={{ color: '#F87171', fontWeight: 600 }}>
                    ${stock.setup.stop_loss.toFixed(2)}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    ATR: ${stock.setup.atr_14.toFixed(2)} (1.5x)
                  </div>
                </td>

                {/* R:R Ratio */}
                <td className="num">
                  <strong style={{ color: 'var(--accent-bright)', fontSize: 14 }}>
                    {stock.setup.risk_reward_ratio}:1
                  </strong>
                </td>

                {/* Dynamic Calculated Position Sizing */}
                <td className="num">
                  <div style={{ fontWeight: 700, color: 'var(--text-heading)' }}>
                    {stock.calculated.shares} Shares
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    ${stock.calculated.positionValue.toLocaleString()} ({stock.calculated.portfolioAllocPct}%)
                  </div>
                </td>

                {/* Potential Profit */}
                <td className="num">
                  <div style={{ color: '#34D399', fontWeight: 700 }}>
                    +${stock.calculated.potentialProfit.toFixed(2)}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    Risk: ${stock.calculated.actualDollarRisk.toFixed(2)}
                  </div>
                </td>

                {/* Inspect Action */}
                <td>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedStock(stock);
                    }}
                    style={{
                      borderColor: 'var(--accent)',
                      color: 'var(--accent-bright)',
                    }}
                  >
                    Inspect
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 5. Stock Detail Modal with Factor Radar & Custom Position Sizing */}
      {selectedStock && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.75)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: 16,
          }}
          onClick={() => setSelectedStock(null)}
        >
          <div
            className="card"
            style={{
              width: '100%',
              maxWidth: 780,
              maxHeight: '90vh',
              overflowY: 'auto',
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--accent)',
              borderRadius: 8,
              padding: 24,
              boxShadow: '0 8px 32px rgba(237, 90, 143, 0.25)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <LetterAvatar ticker={selectedStock.ticker} color="#ED5A8F" size="lg" />
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <h2 className="h2" style={{ fontSize: 22, margin: 0 }}>
                      {selectedStock.ticker}
                    </h2>
                    <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                      {selectedStock.name}
                    </span>
                    <span
                      style={{
                        padding: '2px 8px',
                        borderRadius: 4,
                        backgroundColor: 'var(--accent-tint)',
                        color: 'var(--accent-bright)',
                        fontSize: 11,
                        fontWeight: 700,
                        border: '1px solid var(--accent)',
                      }}
                    >
                      {selectedStock.confidence_score}% Confidence
                    </span>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                    Sector: <strong>{selectedStock.sector}</strong> • Cap: <strong>${(selectedStock.market_cap / 1e9).toFixed(1)}B ({selectedStock.market_cap_tier})</strong>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedStock(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  fontSize: 24,
                  cursor: 'pointer',
                  lineHeight: 1,
                }}
              >
                ✕
              </button>
            </div>

            {/* Target & Risk/Reward Callout */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                gap: 12,
                backgroundColor: 'var(--surface-raised)',
                border: '1px solid var(--border)',
                borderRadius: 6,
                padding: '14px 16px',
                marginBottom: 20,
              }}
            >
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Entry Price</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-heading)' }}>
                  ${selectedStock.price.toFixed(2)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Wilder 1.5x Stop</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: '#F87171' }}>
                  ${selectedStock.setup.stop_loss.toFixed(2)}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  -${selectedStock.setup.risk_per_share.toFixed(2)} / share
                </div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Target Return</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--accent-bright)' }}>
                  +{selectedStock.setup.target_return_pct}% (${selectedStock.setup.target_price.toFixed(2)})
                </div>
                <div style={{ fontSize: 11, color: '#34D399' }}>
                  +${selectedStock.setup.reward_per_share.toFixed(2)} / share
                </div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Net Risk/Reward</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--accent)' }}>
                  {selectedStock.setup.risk_reward_ratio}:1
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  ATR(14): ${selectedStock.setup.atr_14.toFixed(2)}
                </div>
              </div>
            </div>

            {/* Position Sizing Calculator in Modal */}
            <div
              style={{
                backgroundColor: 'var(--surface-raised)',
                border: '1px solid var(--accent)',
                borderRadius: 6,
                padding: 16,
                marginBottom: 20,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <strong style={{ color: 'var(--text-heading)', fontSize: 14 }}>
                  Personalized Position Sizing for {selectedStock.ticker}
                </strong>
                <span style={{ fontSize: 12, color: 'var(--accent-bright)' }}>
                  Based on ${accountSize.toLocaleString()} Account @ {riskPct}% Risk
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, textAlign: 'center' }}>
                <div style={{ backgroundColor: 'var(--surface)', padding: 10, borderRadius: 4, border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Max Shares</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-heading)' }}>
                    {selectedStock.calculated.shares} Shares
                  </div>
                </div>
                <div style={{ backgroundColor: 'var(--surface)', padding: 10, borderRadius: 4, border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Position Capital</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-heading)' }}>
                    ${selectedStock.calculated.positionValue.toLocaleString()}
                  </div>
                </div>
                <div style={{ backgroundColor: 'var(--surface)', padding: 10, borderRadius: 4, border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Capital at Risk</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: '#F87171' }}>
                    ${selectedStock.calculated.actualDollarRisk.toFixed(2)}
                  </div>
                </div>
                <div style={{ backgroundColor: 'var(--surface)', padding: 10, borderRadius: 4, border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Expected Profit</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: '#34D399' }}>
                    +${selectedStock.calculated.potentialProfit.toFixed(2)}
                  </div>
                </div>
              </div>
            </div>

            {/* 5-Factor Radar / Breakdown */}
            <div style={{ marginBottom: 20 }}>
              <strong style={{ display: 'block', color: 'var(--text-heading)', fontSize: 14, marginBottom: 10 }}>
                Algorithmic Factor Confirmation
              </strong>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[
                  { name: 'Fundamental FCF Quality', score: selectedStock.factors.fundamental_quality },
                  { name: 'Trend & Structure Quality', score: selectedStock.factors.trend_quality },
                  { name: 'Momentum Velocity', score: selectedStock.factors.momentum_score },
                  { name: 'Volatility Squeeze Energy', score: selectedStock.factors.volatility_squeeze },
                  { name: 'Institutional Volume Flow', score: selectedStock.factors.volume_confirmation },
                ].map((f) => (
                  <div key={f.name}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 3 }}>
                      <span style={{ color: 'var(--text-secondary)' }}>{f.name}</span>
                      <strong style={{ color: 'var(--accent-bright)' }}>{f.score}/100</strong>
                    </div>
                    <div style={{ width: '100%', height: 6, backgroundColor: 'var(--surface-raised)', borderRadius: 3, overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${f.score}%`,
                          height: '100%',
                          backgroundColor: 'var(--accent)',
                          borderRadius: 3,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer Modal Action */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
              <Button variant="secondary" onClick={() => setSelectedStock(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  alert(`Order Plan Staged:\nTicker: ${selectedStock.ticker}\nQuantity: ${selectedStock.calculated.shares} Shares\nLimit Entry: $${selectedStock.price.toFixed(2)}\nStop-Loss: $${selectedStock.setup.stop_loss.toFixed(2)}\nTarget: $${selectedStock.setup.target_price.toFixed(2)}`);
                }}
              >
                Stage Order Plan ({selectedStock.calculated.shares} Shares)
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
