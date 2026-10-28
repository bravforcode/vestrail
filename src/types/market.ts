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

export interface RealStockCandidate {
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

export interface CalculatedCandidate extends RealStockCandidate {
  calculated: CalculatedPosition;
}

export interface RealMarketPulse {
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
