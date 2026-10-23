import { createPrng } from '../lib/prng';

export const CATEGORIES = [
  'Perpetuals',
  'Derivatives',
  'DeFi',
  'RWA',
  'Layer 1',
  'Layer 2',
  'AI',
  'DePIN',
  'Meme',
  'Liquid staking',
  'Zero knowledge',
  'Bridge',
  'Infrastructure',
  'CEX',
  'Gaming',
  'NFT',
  'Oracles',
  'DEX',
  'Lending',
  'Privacy',
  'SocialFi',
  'Modularity',
  'Data availability',
  'Account abstraction',
  'Custody',
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface TokenAllocation {
  name: string;
  percent: number;
  amount: number;
  mechanism: string;
}

export interface UnlockEvent {
  id: string;
  date: string;
  value: number;
  percent: number;
  allocation: string;
  type: 'cliff' | 'linear';
  status: 'Upcoming' | 'Past';
}

export interface TokenData {
  slug: string;
  name: string;
  ticker: string;
  avatarColor: string;
  category: Category;
  rank: number;
  price: number;
  change24h: number;
  marketCap: number;
  adjustedMarketCap: number;
  fdv: number;
  floatPercent: number;
  totalSupply: number;
  circulatingSupply: number;
  releasedSupply: number;
  releasedPercent: number;
  burnAmount: number;
  dynamicSupply: boolean;
  raiseAmount: number;
  version: string;
  announcedDate: string;
  upcomingUnlock: {
    date: string;
    countdown: string;
    days: number;
    value: number;
    percent: number;
    type: 'cliff' | 'linear';
    allocation: string;
  } | null;
  next7dEmission: {
    value: number;
    percent: number;
  };
  windows: {
    day1: { percent: number; value: number };
    day7: { percent: number; value: number };
    month1: { percent: number; value: number };
    month6: { percent: number; value: number };
    year1: { percent: number; value: number };
  };
  buyback: {
    val7d: number;
    change7d: number;
    val30d: number;
    change30d: number;
    percentReleasedSupply: number;
    totalValue: number;
    lastBuyback: string;
  };
  allocations: TokenAllocation[];
  emissionHistory: Array<{ date: string; cumulativeReleased: number; inflationRate: number }>;
  unlockEvents: UnlockEvent[];
  researchArticles: Array<{ title: string; author: string; date: string; readTime: string }>;
  pressMentions: Array<{ source: string; title: string; date: string; url: string }>;
  updates: Array<{ version: string; title: string; date: string; description: string; url: string }>;
  faq: Array<{ question: string; answer: string }>;
}

export interface MarketMaker {
  rank: number;
  name: string;
  grade: 'AAA' | 'AA' | 'A' | 'BBB' | 'BB' | 'CCC';
  compositeScore: number;
  tradingKpi: number;
  trust: number;
  coverage: number;
  uptime: number;
  integration: 'FULL' | 'PARTIAL' | 'NONE';
  details: {
    volume24h: number;
    pairsSupported: number;
    latencyAvgMs: number;
    headquarters: string;
  };
}

export interface AlertItem {
  id: string;
  tokenSlug: string;
  tokenTicker: string;
  type: 'unlock_7d' | 'emission_threshold' | 'buyback_threshold';
  threshold: string;
  channel: 'email' | 'push';
  lastFired: string;
  paused: boolean;
}

// 60 strictly invented token names and tickers
const INVENTED_TOKENS = [
  { name: 'Aetheris', ticker: 'AETH', slug: 'aetheris' },
  { name: 'Vortexia', ticker: 'VRTX', slug: 'vortexia' },
  { name: 'Luminae', ticker: 'LUMN', slug: 'luminae' },
  { name: 'ChronoGrid', ticker: 'CHRN', slug: 'chronogrid' },
  { name: 'NexusPoint', ticker: 'NXPT', slug: 'nexuspoint' },
  { name: 'ZephyrNet', ticker: 'ZEPH', slug: 'zephyrnet' },
  { name: 'SolsticeChain', ticker: 'SLST', slug: 'solsticechain' },
  { name: 'KromaMesh', ticker: 'KROM', slug: 'kromamesh' },
  { name: 'HyperionLedger', ticker: 'HYPR', slug: 'hyperionledger' },
  { name: 'NebulaProtocol', ticker: 'NEBL', slug: 'nebulaprotocol' },
  { name: 'QuantisCore', ticker: 'QNTS', slug: 'quantiscore' },
  { name: 'SynthiaNetwork', ticker: 'SNTH', slug: 'synthianetwork' },
  { name: 'Astraflex', ticker: 'ASTR', slug: 'astraflex' },
  { name: 'PulseWave', ticker: 'PLSW', slug: 'pulsewave' },
  { name: 'CobaltChain', ticker: 'CBLT', slug: 'cobaltchain' },
  { name: 'ZenithOrbit', ticker: 'ZNTH', slug: 'zenithorbit' },
  { name: 'Eclipson', ticker: 'ECLP', slug: 'eclipson' },
  { name: 'Orbitron', ticker: 'ORBN', slug: 'orbitron' },
  { name: 'Prismata', ticker: 'PRSM', slug: 'prismata' },
  { name: 'Fluxtron', ticker: 'FLUX', slug: 'fluxtron' },
  { name: 'Miragetech', ticker: 'MRGE', slug: 'miragetech' },
  { name: 'Apexia', ticker: 'APEX', slug: 'apexia' },
  { name: 'TitanMesh', ticker: 'TTNM', slug: 'titanmesh' },
  { name: 'HorizonLabs', ticker: 'HRZN', slug: 'horizonlabs' },
  { name: 'CipherFlow', ticker: 'CPHR', slug: 'cipherflow' },
  { name: 'CatalystX', ticker: 'CTLY', slug: 'catalystx' },
  { name: 'VeloceLayer', ticker: 'VLCE', slug: 'velocelayer' },
  { name: 'Aurorix', ticker: 'AURX', slug: 'aurorix' },
  { name: 'IgnisNode', ticker: 'IGNS', slug: 'ignisnode' },
  { name: 'SentryScale', ticker: 'SNTR', slug: 'sentryscale' },
  { name: 'ValkyrieNet', ticker: 'VLKY', slug: 'valkyrienet' },
  { name: 'OnyxLedger', ticker: 'ONXL', slug: 'onyxledger' },
  { name: 'HelixGrid', ticker: 'HLXG', slug: 'helixgrid' },
  { name: 'MatrixShift', ticker: 'MTRX', slug: 'matrixshift' },
  { name: 'PolarisSync', ticker: 'PLRS', slug: 'polarissync' },
  { name: 'Vectoria', ticker: 'VCTR', slug: 'vectoria' },
  { name: 'Novaprime', ticker: 'NVPR', slug: 'novaprime' },
  { name: 'TerranMesh', ticker: 'TRNM', slug: 'terranmesh' },
  { name: 'PyreFlow', ticker: 'PYRF', slug: 'pyreflow' },
  { name: 'GlyphaGrid', ticker: 'GLPH', slug: 'glyphagrid' },
  { name: 'QuasarNet', ticker: 'QSRN', slug: 'quasarnet' },
  { name: 'SpectraChain', ticker: 'SPCT', slug: 'spectrachain' },
  { name: 'AegisVault', ticker: 'AEGV', slug: 'aegisvault' },
  { name: 'SentinelProtocol', ticker: 'SNTL', slug: 'sentinelprotocol' },
  { name: 'ArchonMatrix', ticker: 'ARCH', slug: 'archonmatrix' },
  { name: 'BastionGuard', ticker: 'BSTN', slug: 'bastionguard' },
  { name: 'Dynamix', ticker: 'DYNX', slug: 'dynamix' },
  { name: 'FusionShard', ticker: 'FUSN', slug: 'fusionshard' },
  { name: 'KinetixCore', ticker: 'KNTX', slug: 'kinetixcore' },
  { name: 'MeridianPoint', ticker: 'MRDN', slug: 'meridianpoint' },
  { name: 'OsmixProtocol', ticker: 'OSMX', slug: 'osmixprotocol' },
  { name: 'StratumWave', ticker: 'STRW', slug: 'stratumwave' },
  { name: 'TesseractX', ticker: 'TSRX', slug: 'tesseractx' },
  { name: 'UmbraShield', ticker: 'UMBR', slug: 'umbrashield' },
  { name: 'VesperChain', ticker: 'VSPR', slug: 'vesperchain' },
  { name: 'Warpgate', ticker: 'WRPG', slug: 'warpgate' },
  { name: 'XenonFlow', ticker: 'XNFW', slug: 'xenonflow' },
  { name: 'Yieldan', ticker: 'YLDN', slug: 'yieldan' },
  { name: 'ZirconSync', ticker: 'ZRCS', slug: 'zirconsync' },
  { name: 'Avenix', ticker: 'AVNX', slug: 'avenix' },
];

const PALETTE_COLORS = [
  '#ED5A8F', // accent
  '#FF69A0', // accent-bright
  '#71BBFF', // link
  '#FFCD6B', // amber
  '#FF6955', // coral
  '#FFE459', // yellow
  '#A78BFA', // purple
  '#34D399', // emerald
  '#38BDF8', // sky
];

export function generateMockDataset(seed = 133742) {
  const rnd = createPrng(seed);

  const tokens: TokenData[] = INVENTED_TOKENS.map((item, idx) => {
    const category = CATEGORIES[Math.floor(rnd() * CATEGORIES.length)];
    const avatarColor = PALETTE_COLORS[idx % PALETTE_COLORS.length];
    const price = Math.round((rnd() * 85 + 0.15) * 100) / 100;
    const change24h = Math.round((rnd() * 24 - 10) * 100) / 100;
    const totalSupply = Math.round((rnd() * 800000000 + 100000000) / 1000) * 1000;
    const releasedPercent = Math.round((rnd() * 65 + 20) * 10) / 10;
    const releasedSupply = Math.round((totalSupply * (releasedPercent / 100)));
    const circulatingSupply = Math.round(releasedSupply * (0.8 + rnd() * 0.15));
    const marketCap = Math.round(circulatingSupply * price);
    const adjustedMarketCap = Math.round(marketCap * (0.92 + rnd() * 0.05));
    const fdv = Math.round(totalSupply * price);
    const floatPercent = Math.round((circulatingSupply / totalSupply) * 10000) / 100;

    const hasUpcoming = idx % 8 !== 0; // Token 8, 16, etc. have no upcoming unlock (empty state test)
    const upcomingDays = Math.floor(rnd() * 28) + 1;
    const upcomingHours = Math.floor(rnd() * 23);
    const upcomingPercent = Math.round((rnd() * 4.5 + 0.3) * 100) / 100;
    const upcomingValue = Math.round(totalSupply * (upcomingPercent / 100) * price);
    const upcomingType: 'cliff' | 'linear' = rnd() > 0.4 ? 'cliff' : 'linear';

    const next7dPct = Math.round((rnd() * 2.8 + 0.1) * 100) / 100;
    const next7dVal = Math.round(totalSupply * (next7dPct / 100) * price);

    const allocations: TokenAllocation[] = [
      {
        name: 'Community & Ecosystem',
        percent: 40,
        amount: Math.round(totalSupply * 0.4),
        mechanism: 'Linear monthly distribution over 48 months following network milestone verification.',
      },
      {
        name: 'Core Contributors',
        percent: 22,
        amount: Math.round(totalSupply * 0.22),
        mechanism: '12-month cliff followed by 36-month linear daily vesting schedule.',
      },
      {
        name: 'Treasury Reserve',
        percent: 18,
        amount: Math.round(totalSupply * 0.18),
        mechanism: 'Governance controlled unlock contingent upon DAO proposal voting rounds.',
      },
      {
        name: 'Early Backers',
        percent: 12,
        amount: Math.round(totalSupply * 0.12),
        mechanism: '6-month cliff with quarterly distribution tranches across 2 years.',
      },
      {
        name: 'Public Liquidity',
        percent: 8,
        amount: Math.round(totalSupply * 0.08),
        mechanism: '100% unlocked at genesis to initialize primary automated market maker pools.',
      },
    ];

    // Generate historical emission points for charts
    const emissionHistory = [
      { date: '2025-05', cumulativeReleased: Math.round(totalSupply * 0.25), inflationRate: 14.2 },
      { date: '2025-07', cumulativeReleased: Math.round(totalSupply * 0.33), inflationRate: 11.8 },
      { date: '2025-09', cumulativeReleased: Math.round(totalSupply * 0.42), inflationRate: 9.5 },
      { date: '2025-11', cumulativeReleased: Math.round(totalSupply * 0.51), inflationRate: 7.9 },
      { date: '2026-01', cumulativeReleased: Math.round(totalSupply * 0.60), inflationRate: 6.4 },
      { date: '2026-03', cumulativeReleased: Math.round(totalSupply * (releasedPercent / 100)), inflationRate: 5.1 },
    ];

    // Generate unlock events
    const unlockEvents: UnlockEvent[] = [
      {
        id: `${item.slug}-ev-1`,
        date: '2026-11-15',
        value: Math.round(upcomingValue * 1.1),
        percent: upcomingPercent,
        allocation: 'Core Contributors',
        type: 'cliff',
        status: 'Upcoming',
      },
      {
        id: `${item.slug}-ev-2`,
        date: '2026-12-01',
        value: Math.round(upcomingValue * 0.8),
        percent: Math.round(upcomingPercent * 0.7 * 100) / 100,
        allocation: 'Early Backers',
        type: 'linear',
        status: 'Upcoming',
      },
      {
        id: `${item.slug}-ev-3`,
        date: '2027-01-10',
        value: Math.round(upcomingValue * 1.4),
        percent: Math.round(upcomingPercent * 1.2 * 100) / 100,
        allocation: 'Community & Ecosystem',
        type: 'cliff',
        status: 'Upcoming',
      },
      {
        id: `${item.slug}-ev-4`,
        date: '2026-08-15',
        value: Math.round(upcomingValue * 0.95),
        percent: upcomingPercent,
        allocation: 'Core Contributors',
        type: 'cliff',
        status: 'Past',
      },
      {
        id: `${item.slug}-ev-5`,
        date: '2026-05-15',
        value: Math.round(upcomingValue * 0.9),
        percent: upcomingPercent,
        allocation: 'Early Backers',
        type: 'cliff',
        status: 'Past',
      },
    ];

    return {
      slug: item.slug,
      name: item.name,
      ticker: item.ticker,
      avatarColor,
      category,
      rank: idx + 1,
      price,
      change24h,
      marketCap,
      adjustedMarketCap,
      fdv,
      floatPercent,
      totalSupply,
      circulatingSupply,
      releasedSupply,
      releasedPercent,
      burnAmount: Math.round(totalSupply * 0.04),
      dynamicSupply: idx % 3 === 0,
      raiseAmount: Math.round((rnd() * 45 + 5) * 1000000),
      version: '1.2.0',
      announcedDate: '2024-03-14',
      upcomingUnlock: hasUpcoming
        ? {
            date: `2026-11-${String(upcomingDays).padStart(2, '0')}`,
            countdown: `${upcomingDays}d ${upcomingHours}h`,
            days: upcomingDays,
            value: upcomingValue,
            percent: upcomingPercent,
            type: upcomingType,
            allocation: allocations[idx % allocations.length].name,
          }
        : null,
      next7dEmission: {
        value: next7dVal,
        percent: next7dPct,
      },
      windows: {
        day1: {
          percent: Math.round((rnd() * 0.25 + 0.01) * 100) / 100,
          value: Math.round(price * totalSupply * 0.001 * (rnd() + 0.5)),
        },
        day7: {
          percent: next7dPct,
          value: next7dVal,
        },
        month1: {
          percent: Math.round((next7dPct * 3.8) * 100) / 100,
          value: Math.round(next7dVal * 3.8),
        },
        month6: {
          percent: Math.round((next7dPct * 18.5) * 100) / 100,
          value: Math.round(next7dVal * 18.5),
        },
        year1: {
          percent: Math.round((next7dPct * 32.0) * 100) / 100,
          value: Math.round(next7dVal * 32.0),
        },
      },
      buyback: {
        val7d: Math.round(rnd() * 2500000 + 100000),
        change7d: Math.round((rnd() * 40 - 15) * 100) / 100,
        val30d: Math.round(rnd() * 9500000 + 800000),
        change30d: Math.round((rnd() * 50 - 20) * 100) / 100,
        percentReleasedSupply: Math.round((rnd() * 1.8 + 0.1) * 100) / 100,
        totalValue: Math.round(rnd() * 32000000 + 4000000),
        lastBuyback: '2026-10-18',
      },
      allocations,
      emissionHistory,
      unlockEvents,
      researchArticles: [
        {
          title: `Supply Schedule Dynamics and Liquidity Profiling for ${item.name}`,
          author: 'Vestrail Research Desk',
          date: '2026-10-12',
          readTime: '6 min read',
        },
        {
          title: `Vesting Acceleration Assessment & Float Expansion Notes`,
          author: 'Vestrail Quantitative Team',
          date: '2026-09-28',
          readTime: '4 min read',
        },
        {
          title: `Cross-Ecosystem Market Maker Velocity Report`,
          author: 'Vestrail Analytics Lab',
          date: '2026-09-14',
          readTime: '8 min read',
        },
      ],
      pressMentions: [
        {
          source: 'Protocol Dispatch',
          title: `${item.name} completes epoch release audit with zero discrepancies`,
          date: '2026-10-04',
          url: '#',
        },
        {
          source: 'Ledger Chronicle',
          title: `Governance proposal ratified: revised secondary vesting parameters for ${item.ticker}`,
          date: '2026-09-19',
          url: '#',
        },
        {
          source: 'Vestrail Wire',
          title: `Quarterly float expansion metrics updated across regional liquidity hubs`,
          date: '2026-08-30',
          url: '#',
        },
      ],
      updates: [
        {
          version: 'v1.2.0',
          title: 'Emission schedule realignment and dynamic parameter enforcement',
          date: '2026-10-01',
          description: 'Updated release pace to accommodate quarterly governance voting recommendations.',
          url: '#',
        },
        {
          version: 'v1.1.0',
          title: 'Core contributor vesting cliff execution',
          date: '2026-06-15',
          description: 'Scheduled first tranche cliff distribution completed according to genesis whitepaper.',
          url: '#',
        },
        {
          version: 'v1.0.0',
          title: 'Genesis deployment and liquidity bootstrapping',
          date: '2025-10-10',
          description: 'Initial token generation event and primary pool provisioning.',
          url: '#',
        },
      ],
      faq: [
        {
          question: `What is the total supply schedule for ${item.name}?`,
          answer: `The maximum supply is capped at ${totalSupply.toLocaleString()} ${item.ticker}. Approximately ${releasedPercent}% has been minted and released to date across core buckets.`,
        },
        {
          question: `How are cliff vs linear unlocks distributed?`,
          answer: `Early allocations and contributor rewards follow a 12-month cliff followed by continuous linear distributions calculated per second.`,
        },
        {
          question: `Who executes the scheduled buybacks?`,
          answer: `Protocol revenue generated through sequencer operations and transaction fees is periodically routed to programmatic market buybacks and treasury reserves.`,
        },
      ],
    };
  });

  // 45 Market Makers
  const MM_NAMES = [
    'Borealis Liquidity Systems',
    'Chronos Capital Labs',
    'Meridian Flow Technologies',
    'Vanguard Algorithmic Markets',
    'Solstice Quantitative',
    'Prism Market Solutions',
    'Kroma Delta Holdings',
    'Nova Capital Execution',
    'Aegis Liquidity Partners',
    'Hyperion Flow Group',
    'Zephyr Digital Trading',
    'Archon Quantitative Desk',
    'Vectoria Market Services',
    'Polaris Depth Capital',
    'Dynamix Liquid Markets',
    'Cobalt Global Flow',
    'Stratum Execution Desk',
    'Tesseract Market Makers',
    'Umbra Quantitative Lab',
    'Vesper Asset Liquidity',
    'Apex Alpha Trading',
    'Mirage Flow Capital',
    'Sentry Market Infrastructure',
    'Valkyrie High Frequency',
    'Onyx Liquidity Desk',
    'Helix Algorithmic Group',
    'Matrix Depth Systems',
    'Pyre Capital Solutions',
    'Quasar Market Execution',
    'Spectra Trading Desk',
    'Bastion Quantitative Partners',
    'Fusion Depth Partners',
    'Kinetix Flow Labs',
    'Osmix Market Makers',
    'Warpgate Alpha Trading',
    'Xenon Liquidity Network',
    'Yieldan Flow Management',
    'Zircon Execution Services',
    'Avenix Capital Desk',
    'Luminae Depth Labs',
    'Astraflex Market Engine',
    'PulseWave Quantitative',
    'Orbitron Global Flow',
    'Fluxtron Algorithmic Desk',
    'Titan Depth Capital',
  ];

  const marketMakers: MarketMaker[] = MM_NAMES.map((name, idx) => {
    const grades: ('AAA' | 'AA' | 'A' | 'BBB' | 'BB' | 'CCC')[] = ['AAA', 'AA', 'A', 'BBB', 'BB', 'CCC'];
    const gradeIdx = Math.min(Math.floor(idx / 8), 5);
    const grade = grades[gradeIdx];
    const compositeScore = Math.round((99 - idx * 0.85 + (rnd() * 0.4 - 0.2)) * 10) / 10;
    const tradingKpi = Math.round((98 - idx * 0.8 + (rnd() * 0.6 - 0.3)) * 10) / 10;
    const trust = Math.round((99.5 - idx * 0.5) * 10) / 10;
    const coverage = Math.round((98 - idx * 0.7) * 10) / 10;
    const uptime = Math.round((99.95 - idx * 0.04) * 100) / 100;
    const integrations: ('FULL' | 'PARTIAL' | 'NONE')[] = ['FULL', 'FULL', 'PARTIAL', 'FULL', 'PARTIAL', 'NONE'];
    const integration = integrations[idx % integrations.length];

    return {
      rank: idx + 1,
      name,
      grade,
      compositeScore,
      tradingKpi,
      trust,
      coverage,
      uptime,
      integration,
      details: {
        volume24h: Math.round((280000000 - idx * 4500000) * (0.8 + rnd() * 0.4)),
        pairsSupported: Math.max(12, 140 - idx * 2),
        latencyAvgMs: Math.round((4.2 + idx * 0.35) * 10) / 10,
        headquarters: ['Zurich, CH', 'Singapore, SG', 'London, UK', 'New York, US', 'Tokyo, JP'][idx % 5],
      },
    };
  });

  const alertsSeed: AlertItem[] = [
    {
      id: 'alert-1',
      tokenSlug: 'aetheris',
      tokenTicker: 'AETH',
      type: 'unlock_7d',
      threshold: 'Unlock > $10M in 7 days',
      channel: 'email',
      lastFired: '2026-10-15',
      paused: false,
    },
    {
      id: 'alert-2',
      tokenSlug: 'luminae',
      tokenTicker: 'LUMN',
      type: 'emission_threshold',
      threshold: 'Next 7D Emission > 1.5% supply',
      channel: 'push',
      lastFired: '2026-10-08',
      paused: false,
    },
    {
      id: 'alert-3',
      tokenSlug: 'chronogrid',
      tokenTicker: 'CHRN',
      type: 'buyback_threshold',
      threshold: '30D Buyback > $5M',
      channel: 'email',
      lastFired: '2026-09-30',
      paused: true,
    },
  ];

  const trendingTokens = tokens.slice(0, 10);

  const homeFaq = [
    {
      question: 'How are token unlock projections calculated?',
      answer: 'Projections aggregate scheduled smart contract vesting events, documented multi-year allocations, and verified public foundation disclosure schedules.',
    },
    {
      question: 'What constitutes a cliff unlock vs linear vesting?',
      answer: 'Cliff unlocks release a substantial lump sum at a discrete calendar milestone, whereas linear vesting continuously distributes tokens block-by-block or day-by-day.',
    },
    {
      question: 'How does supply float impact secondary market liquidity?',
      answer: 'A low circulating float relative to fully diluted valuation frequently leads to heightened volatility when scheduled tranches unlock into circulating exchange pools.',
    },
    {
      question: 'How frequently are buyback metrics indexed?',
      answer: 'On-chain buyback and burn transactions are tracked across designated treasury and burner contract addresses with real-time verification and periodic reconciliation.',
    },
    {
      question: 'What methodology determines market maker grading?',
      answer: 'The index evaluates order book depth, average spread consistency, latency responsiveness, and 24-hour uptime metrics across leading spot and perpetual venues.',
    },
  ];

  return {
    tokens,
    marketMakers,
    alertsSeed,
    trendingTokens,
    homeFaq,
  };
}

// Global deterministic singleton instance
export const mockData = generateMockDataset(133742);

export function getTokenBySlug(slug: string): TokenData | undefined {
  return mockData.tokens.find((t) => t.slug.toLowerCase() === slug.toLowerCase());
}

export function searchTokens(query: string): TokenData[] {
  const clean = query.trim().toLowerCase();
  if (!clean) return mockData.tokens;
  return mockData.tokens.filter(
    (t) => t.name.toLowerCase().includes(clean) || t.ticker.toLowerCase().includes(clean)
  );
}
