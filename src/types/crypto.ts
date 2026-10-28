export const REAL_CATEGORIES = [
  'Layer 1',
  'Layer 2',
  'DeFi',
  'DEX',
  'Perpetuals',
  'AI & DePIN',
  'Oracles',
  'RWA',
  'Liquid Staking',
  'Infrastructure',
  'Gaming',
  'Meme',
] as const;

export const CATEGORIES = REAL_CATEGORIES;
export type RealCategory = (typeof REAL_CATEGORIES)[number] | string;
export type Category = RealCategory;

export interface RealUnlockEvent {
  id: string;
  date: string;
  daysRemaining?: number;
  days?: number;
  amount?: number;
  valueUSD?: number;
  value?: number;
  percentOfCirculating?: number;
  percent?: number;
  type: 'cliff' | 'linear';
  recipientGroup?: string;
  allocation?: string;
  status?: 'Upcoming' | 'Past';
  countdown?: string;
}

export interface RealTokenAllocation {
  group: string;
  name?: string;
  percentage: number;
  percent?: number;
  tokenAmount: number;
  amount?: number;
  unlockedAmount?: number;
  vestingRule?: string;
  mechanism?: string;
}

export interface RealToken {
  id: string;
  slug: string;
  symbol: string;
  ticker: string;
  name: string;
  price: number;
  change24h: number;
  marketCap: number;
  fdv: number;
  circulatingSupply: number;
  totalSupply: number;
  maxSupply: number | null;
  category: RealCategory;
  rank: number;
  avatarUrl?: string;
  avatarColor?: string;
  upcomingUnlock: RealUnlockEvent | null;
  emissionRateAnnualPct: number;
  next7dEmission?: {
    value: number;
    percent: number;
  };
  windows?: {
    day1: { percent: number; value: number };
    day7: { percent: number; value: number };
    month1: { percent: number; value: number };
    month6: { percent: number; value: number };
    year1: { percent: number; value: number };
  };
  buyback?: {
    val7d: number;
    change7d: number;
    val30d: number;
    change30d: number;
    percentReleasedSupply: number;
    totalValue: number;
    lastBuyback: string;
  };
  allocations?: RealTokenAllocation[];
  sparkline7d?: number[];
  description?: string;
  emissionHistory?: Array<{ date: string; cumulativeReleased: number; inflationRate: number }>;
  unlockEvents?: RealUnlockEvent[];
  researchArticles?: Array<{ title: string; author: string; date: string; readTime: string }>;
  pressMentions?: Array<{ source: string; title: string; date: string; url: string }>;
  updates?: Array<{ version: string; title: string; date: string; description: string; url: string }>;
  faq?: Array<{ question: string; answer: string }>;
  announcedDate?: string;
  raiseAmount?: number;
  releasedSupply?: number;
  adjustedMarketCap?: number;
  floatPercent?: number;
  releasedPercent?: number;
  burnAmount?: number;
  dynamicSupply?: boolean;
  version?: string;
}

export interface RealProtocolBuyback {
  protocolId: string;
  name: string;
  symbol: string;
  category: string;
  fee24h: number;
  fee7d: number;
  fee30d: number;
  buybackRevenue30d: number;
  burnOrTreasuryMechanism: string;
  annualizedYieldPct: number;
  change30dPct: number;
  sourceAttribution: string;
}

export interface RealMarketMaker {
  id: string;
  name: string;
  type: 'Institutional Desk' | 'Tier-1 Exchange' | 'DEX Liquidity Network';
  grade: 'AAA' | 'AA' | 'A' | 'BBB';
  volume24hUSD: number;
  pairsTracked: number;
  primaryVenues: string[];
  headquarters: string;
  complianceRating: string;
  avgSpreadBps: number;
  rank?: number;
  compositeScore?: number;
  tradingKpi?: number;
  trust?: number;
  coverage?: number;
  uptime?: number;
  integration?: 'FULL' | 'PARTIAL' | 'NONE';
  details?: {
    volume24h: number;
    pairsSupported: number;
    latencyAvgMs: number;
    headquarters: string;
  };
}
