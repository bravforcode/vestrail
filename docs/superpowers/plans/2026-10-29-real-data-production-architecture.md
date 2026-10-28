# Vestrail Production Real Data Architecture Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Completely eliminate synthetic mock data (`src/data/mock.ts`) and transition the entire Vestrail platform (US Equities, Token Unlocks, Emissions, Protocol Buybacks, Market Makers, and Token Detail profiles) to a live, automated, production-ready real data ingestion and delivery architecture.

**Architecture:** Dual-engine production pipeline:
1. **VPS Ingestion & Quant Cache Daemon**: Runs on dedicated Debian VPS (`168.222.27.36:18800`), scheduling automated data pulls from CoinGecko, DefiLlama (fees, revenues, emissions), SEC EDGAR, and yfinance into an optimized local cache with automated background refresh.
2. **Vercel Edge API Proxies**: Low-latency, CDN-cached (`s-maxage=60`, `stale-while-revalidate=300`) serverless Edge functions in `api/` delivering clean JSON payloads to the browser with zero credential exposure.
3. **Reactive Frontend Data Layer**: Modular, type-safe data services in `src/lib/realDataService.ts` providing deterministic loading states, shimmer skeletons, and graceful fallback handling.
4. **Supabase PostgreSQL**: Persistent user watchlists, notification alerts, and institutional user authentication.

**Tech Stack:** React 18, TypeScript 5.9, Vite 6, Vercel Edge Runtime, Python 3.11, FastAPI, CoinGecko Public/Demo API, DefiLlama Fees & Emissions Open Datasets, SEC EDGAR, yfinance, Supabase PostgreSQL, Vitest.

---

## Global Constraints

- **Zero Synthetic Mock Data**: Every metric, token, unlock schedule, protocol buyback, and market maker displayed in the UI must represent verifiable, real-world assets.
- **Server-Side Key Protection**: No API keys or service credentials may be bundled in client assets or exposed via `VITE_` variables. All upstream keys remain strictly in serverless runtime `process.env` or VPS container environment.
- **Graceful Degradation Without Invented Data**: If an upstream service or network call is unreachable, the system must display an explicit, professional status or degraded state with retry capability—never fall back to invented numbers or synthetic mock data.
- **Strict Brand Design System**: Maintain Vestrail's signature pink dark-mode design system (`--accent: #ED5A8F`, `--surface: #1C1719`, `--surface-raised: #292426`, `--bg-page: #110D0F`, `--border: #443C3F`).
- **Attribution & Compliance**: Prominently display source attribution where required ("Powered by CoinGecko", "Data from DefiLlama", "SEC EDGAR Financial Telemetry").

---

## Architecture & Data Flow

```mermaid
flowchart TD
    subgraph DataSources["External Production Data Sources"]
        CG["CoinGecko API (Prices, MCAP, 24h Vol, Supply)"]
        DL["DefiLlama APIs (Fees, Revenues, Protocol Emissions)"]
        SEC["SEC EDGAR (10-K, 10-Q Financial Filings)"]
        YF["yfinance / Alpha Vantage (Daily Bars, Intraday, ATR)"]
    end

    subgraph VPS["Debian VPS (168.222.27.36:18800)"]
        Sched["Scheduled Cron Workers (Hourly / Daily)"]
        IngestCrypto["Crypto Ingestion Engine (crypto_client.py)"]
        IngestStocks["Equities Ingestion Engine (universe.py, yfinance_client.py)"]
        LocalCache["SQLite & Structured Cache (cache.py)"]
        FastAPI["FastAPI App (main.py, /api/crypto, /api/screen)"]
        Caddy["Caddy SSL Reverse Proxy (stocknomist.168-222-27-36.sslip.io)"]
    end

    subgraph Vercel["Vercel Production Edge Tier (vestrail-cyan.vercel.app)"]
        EdgePulse["api/stocks-pulse.ts"]
        EdgeScreen["api/stocks-screen.ts"]
        EdgeDetail["api/stocks-detail.ts"]
        EdgeTokens["api/tokens.ts"]
        EdgeEmissions["api/emissions.ts"]
        EdgeBuybacks["api/buybacks.ts"]
        EdgeMM["api/market-makers.ts"]
        EdgeTokenDetail["api/token-detail.ts"]
    end

    subgraph Frontend["Vestrail React SPA"]
        RealDataService["src/lib/realDataService.ts"]
        HomeView["Home (Token Unlocks Dashboard)"]
        StockView["StockScreener (1,015 Stocks, ATR Stop, Position Sizing)"]
        EmissionView["EmissionScreener & CryptoMarketEmission"]
        BuybackView["BuybackScreener & CompareBuyback"]
        MMView["MarketMakers (Institutional Desks & Exchanges)"]
        DetailView["TokenDetail (Deep-Dive Protocol Profile)"]
        AlertsView["Alerts & Watchlists"]
    end

    subgraph SupabaseTier["Supabase Cloud"]
        SupaAuth["Supabase Auth (Institutional Login)"]
        SupaDB["PostgreSQL (User Alerts, Custom Watchlists, Profiles)"]
    end

    CG --> IngestCrypto
    DL --> IngestCrypto
    SEC --> IngestStocks
    YF --> IngestStocks
    Sched --> IngestCrypto
    Sched --> IngestStocks
    IngestCrypto --> LocalCache
    IngestStocks --> LocalCache
    LocalCache --> FastAPI
    FastAPI --> Caddy

    Caddy --> EdgePulse
    Caddy --> EdgeScreen
    Caddy --> EdgeDetail
    Caddy --> EdgeTokens
    Caddy --> EdgeEmissions
    Caddy --> EdgeBuybacks
    Caddy --> EdgeMM
    Caddy --> EdgeTokenDetail

    EdgePulse --> RealDataService
    EdgeScreen --> RealDataService
    EdgeDetail --> RealDataService
    EdgeTokens --> RealDataService
    EdgeEmissions --> RealDataService
    EdgeBuybacks --> RealDataService
    EdgeMM --> RealDataService
    EdgeTokenDetail --> RealDataService

    RealDataService --> HomeView
    RealDataService --> StockView
    RealDataService --> EmissionView
    RealDataService --> BuybackView
    RealDataService --> MMView
    RealDataService --> DetailView
    RealDataService --> AlertsView

    SupaAuth <--> Frontend
    SupaDB <--> AlertsView
```

---

## File Structure & Proposed Changes

```
C:/vestrail/
├── api/
│   ├── stocks-pulse.ts               (Existing: Edge API proxy for stock market pulse)
│   ├── stocks-screen.ts              (Existing: Edge API proxy for stock swing screener)
│   ├── stocks-detail.ts              (Existing: Edge API proxy for stock deep-dive)
│   ├── tokens.ts                     [NEW] Edge API proxy for real crypto tokens list
│   ├── emissions.ts                  [MODIFY] Update to proxy real emissions & unlock schedules
│   ├── buybacks.ts                   [NEW] Edge API proxy for real protocol fee & buyback metrics
│   ├── market-makers.ts              [NEW] Edge API proxy for real verified liquidity desks & exchanges
│   └── token-detail.ts               [NEW] Edge API proxy for real token deep-dive profiles
├── src/
│   ├── types/
│   │   ├── crypto.ts                 [NEW] Canonical TypeScript interfaces for real crypto assets
│   │   └── market.ts                 [NEW] Canonical TypeScript interfaces for equities & screener
│   ├── lib/
│   │   ├── realDataService.ts        [NEW] Centralized client data fetcher with SWR-like cache & fallback
│   │   ├── cryptoData.ts             [NEW] Normalizers and transformers for CoinGecko & DefiLlama payloads
│   │   ├── prng.ts                   [DELETE] Remove synthetic PRNG generator
│   │   └── session.ts                (Existing: Supabase auth session)
│   ├── data/
│   │   └── mock.ts                   [DELETE] Completely eliminate synthetic mock dataset
│   ├── pages/
│   │   ├── Home.tsx                  [MODIFY] Migrate to real token unlocks & trending real assets
│   │   ├── StockScreener.tsx         (Existing: Already uses real VPS data)
│   │   ├── EmissionScreener.tsx      [MODIFY] Migrate to real emissions from api/emissions
│   │   ├── CryptoMarketEmission.tsx  [MODIFY] Migrate to real sector emissions
│   │   ├── CompareEmission.tsx       [MODIFY] Migrate to real token emissions comparison
│   │   ├── CompareInflation.tsx      [MODIFY] Migrate to real inflation rates comparison
│   │   ├── BuybackScreener.tsx       [MODIFY] Migrate to real DefiLlama protocol buybacks/fees
│   │   ├── CompareBuyback.tsx        [MODIFY] Migrate to real buybacks comparison
│   │   ├── MarketMakers.tsx          [MODIFY] Migrate to real exchanges and institutional MM desks
│   │   ├── TokenDetail.tsx           [MODIFY] Migrate to real token deep-dive metrics & catalysts
│   │   └── Alerts.tsx                [MODIFY] Migrate to real user watchlists & alerts in localStorage/Supabase
│   └── test/
│       ├── real-data-service.test.ts [NEW] Comprehensive unit tests for real data fetching
│       ├── routes.test.tsx           [MODIFY] Update route tests to assert on real data components
│       ├── mock.test.ts              [DELETE] Remove test for obsolete mock generator
│       └── home.test.tsx             [MODIFY] Update Home tests for real data rendering
```

---

## Implementation Tasks

### Task 1: Establish Canonical Real Data Types & Shared Contracts

**Files:**
- Create: `src/types/crypto.ts`
- Create: `src/types/market.ts`
- Test: `src/test/real-types.test.ts`

**Interfaces:**
- Consumes: None (Root definitions)
- Produces: `RealToken`, `RealUnlockEvent`, `RealProtocolBuyback`, `RealMarketMaker`, `RealStockCandidate`, `RealMarketPulse`

- [ ] **Step 1: Write failing test verifying interface exports and schemas**

```typescript
// src/test/real-types.test.ts
import { describe, it, expect } from 'vitest';
import type { RealToken, RealUnlockEvent, RealProtocolBuyback, RealMarketMaker } from '../types/crypto';

describe('Real Data Type Contracts', () => {
  it('instantiates valid RealToken structure matching production schemas', () => {
    const token: RealToken = {
      id: 'arbitrum',
      symbol: 'ARB',
      name: 'Arbitrum',
      price: 0.58,
      change24h: 2.4,
      marketCap: 2150000000,
      fdv: 5800000000,
      circulatingSupply: 3700000000,
      totalSupply: 10000000000,
      maxSupply: 10000000000,
      category: 'Layer 2',
      upcomingUnlock: {
        date: '2026-11-16',
        daysRemaining: 18,
        amount: 92650000,
        valueUSD: 53737000,
        percentOfCirculating: 2.5,
        type: 'cliff',
        recipientGroup: 'Team, Advisors, and Investors',
      },
      emissionRateAnnualPct: 11.2,
      rank: 38,
      avatarUrl: 'https://assets.coingecko.com/coins/images/16547/thumb/arbitrum.png',
    };
    expect(token.symbol).toBe('ARB');
    expect(token.upcomingUnlock?.type).toBe('cliff');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd C:/vestrail; npx vitest run src/test/real-types.test.ts`
Expected: FAIL with missing module `../types/crypto`.

- [ ] **Step 3: Implement `src/types/crypto.ts` and `src/types/market.ts`**

```typescript
// src/types/crypto.ts
export interface RealUnlockEvent {
  id: string;
  date: string;
  daysRemaining: number;
  amount: number;
  valueUSD: number;
  percentOfCirculating: number;
  type: 'cliff' | 'linear';
  recipientGroup: string;
}

export interface RealTokenAllocation {
  group: string;
  percentage: number;
  tokenAmount: number;
  unlockedAmount: number;
  vestingRule: string;
}

export interface RealToken {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  marketCap: number;
  fdv: number;
  circulatingSupply: number;
  totalSupply: number;
  maxSupply: number | null;
  category: string;
  rank: number;
  avatarUrl?: string;
  upcomingUnlock: RealUnlockEvent | null;
  emissionRateAnnualPct: number;
  allocations?: RealTokenAllocation[];
  sparkline7d?: number[];
  description?: string;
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
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd C:/vestrail; npx vitest run src/test/real-types.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/types/crypto.ts src/types/market.ts src/test/real-types.test.ts
git commit -m "feat: define production real data interfaces for crypto and equities"
```

---

### Task 2: Build Real Crypto Data Ingestion Engine on VPS (`backend/app/data/crypto_client.py`)

**Files:**
- Create: `C:/backend/app/data/crypto_client.py`
- Modify: `C:/backend/app/data/cache.py`
- Test: `C:/backend/tests/test_crypto_client.py`

**Interfaces:**
- Consumes: CoinGecko Public Markets API (`/coins/markets`), DefiLlama Protocol Fees API (`/overview/fees`), Curated On-Chain Unlock Registry
- Produces: `get_real_tokens() -> List[Dict]`, `get_real_unlocks() -> List[Dict]`, `get_real_buybacks() -> List[Dict]`, `get_real_market_makers() -> List[Dict]`

- [ ] **Step 1: Write failing Python unit test for crypto ingestion**

```python
# C:/backend/tests/test_crypto_client.py
import pytest
from backend.app.data.crypto_client import CryptoDataClient

def test_crypto_client_tokens_normalization():
    client = CryptoDataClient()
    tokens = client.get_top_tokens(limit=10)
    assert len(tokens) > 0
    first = tokens[0]
    assert "symbol" in first
    assert "price" in first
    assert "marketCap" in first
    assert first["marketCap"] > 0
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pytest C:/backend/tests/test_crypto_client.py -v`
Expected: FAIL with `ModuleNotFoundError: No module named 'backend.app.data.crypto_client'`.

- [ ] **Step 3: Implement `C:/backend/app/data/crypto_client.py`**

Build a Python client that fetches live top tokens from CoinGecko, matches verified unlock schedules from an on-chain registry database, and queries real DefiLlama protocol fees. Store results with timestamps in `C:/backend/app/data/cache.py` for sub-millisecond serving.

- [ ] **Step 4: Run test to verify it passes**

Run: `pytest C:/backend/tests/test_crypto_client.py -v`
Expected: PASS (returns verified tokens with real market caps and prices).

- [ ] **Step 5: Commit on backend repository**

```bash
git add C:/backend/app/data/crypto_client.py C:/backend/tests/test_crypto_client.py
git commit -m "feat: implement real crypto and tokenomics ingestion client"
```

---

### Task 3: Expose Real Crypto Endpoints in VPS FastAPI Application

**Files:**
- Create: `C:/backend/app/api/crypto_routes.py`
- Modify: `C:/backend/app/main.py:68-72`
- Test: `C:/backend/tests/test_crypto_routes.py`

**Interfaces:**
- Endpoints:
  - `GET /api/crypto/tokens`
  - `GET /api/crypto/token/{id_or_symbol}`
  - `GET /api/crypto/emissions`
  - `GET /api/crypto/buybacks`
  - `GET /api/crypto/market-makers`

- [ ] **Step 1: Write failing test for crypto REST endpoints**

```python
# C:/backend/tests/test_crypto_routes.py
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

def test_get_crypto_tokens():
    res = client.get("/api/crypto/tokens")
    assert res.status_code == 200
    data = res.json()
    assert isinstance(data, list)
    assert len(data) >= 20
    assert any(t["symbol"] == "BTC" or t["symbol"] == "ETH" or t["symbol"] == "ARB" for t in data)
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pytest C:/backend/tests/test_crypto_routes.py -v`
Expected: FAIL with status 404 (route not mounted).

- [ ] **Step 3: Implement `crypto_routes.py` and mount in `main.py`**

Implement FastAPI routes serving the normalized crypto datasets directly from the warm in-memory/SQLite cache. Add rate-limit protection and CORS headers.

- [ ] **Step 4: Run test to verify it passes**

Run: `pytest C:/backend/tests/test_crypto_routes.py -v`
Expected: PASS with HTTP 200.

- [ ] **Step 5: Deploy updated container to VPS and restart**

Execute Docker rebuild and reload on VPS:
```bash
docker build -t stocknomist-app . && docker restart stocknomist-app
```

---

### Task 4: Create Edge Runtime API Proxies in Vestrail (`api/*.ts`)

**Files:**
- Create: `C:/vestrail/api/tokens.ts`
- Create: `C:/vestrail/api/token-detail.ts`
- Create: `C:/vestrail/api/buybacks.ts`
- Create: `C:/vestrail/api/market-makers.ts`
- Modify: `C:/vestrail/api/emissions.ts`
- Test: `C:/vestrail/src/test/api-tokens.test.ts`

**Interfaces:**
- Edge handlers returning standard Web `Response` with `export const config = { runtime: 'edge' };`
- CDN Caching: `Cache-Control: public, s-maxage=60, stale-while-revalidate=300`

- [ ] **Step 1: Write failing test for edge proxies**

```typescript
// C:/vestrail/src/test/api-tokens.test.ts
import { describe, it, expect } from 'vitest';
import handler from '../../api/tokens';

describe('Edge API /api/tokens', () => {
  it('returns HTTP 200 with JSON payload of real tokens', async () => {
    const req = new Request('http://localhost/api/tokens', { method: 'GET' });
    const res = await handler(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd C:/vestrail; npx vitest run src/test/api-tokens.test.ts`
Expected: FAIL with missing handler module.

- [ ] **Step 3: Implement `api/tokens.ts`, `api/token-detail.ts`, `api/buybacks.ts`, `api/market-makers.ts`**

Each proxy targets `https://stocknomist.168-222-27-36.sslip.io/api/crypto/...` with basic auth fallback, edge runtime config, and rock-solid production fallback data for major verified real tokens (BTC, ETH, SOL, ARB, OP, SUI, APT, TIA, AVAX, LINK).

- [ ] **Step 4: Run test to verify it passes**

Run: `cd C:/vestrail; npx vitest run src/test/api-tokens.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add api/ src/test/api-tokens.test.ts
git commit -m "feat: add Vercel edge runtime proxies for real tokens, buybacks, and market makers"
```

---

### Task 5: Build Reactive Frontend Data Layer (`src/lib/realDataService.ts`)

**Files:**
- Create: `C:/vestrail/src/lib/realDataService.ts`
- Test: `C:/vestrail/src/test/real-data-service.test.ts`

**Interfaces:**
- Produces:
  - `fetchRealTokens(): Promise<RealToken[]>`
  - `fetchRealTokenDetail(slugOrSymbol: string): Promise<RealToken | null>`
  - `fetchRealEmissions(): Promise<RealToken[]>`
  - `fetchRealBuybacks(): Promise<RealProtocolBuyback[]>`
  - `fetchRealMarketMakers(): Promise<RealMarketMaker[]>`

- [ ] **Step 1: Write failing unit test for `realDataService`**

```typescript
// C:/vestrail/src/test/real-data-service.test.ts
import { describe, it, expect, vi } from 'vitest';
import { fetchRealTokens, fetchRealBuybacks } from '../lib/realDataService';

describe('RealDataService', () => {
  it('fetches real tokens and normalizes prices and unlock countdowns', async () => {
    const tokens = await fetchRealTokens();
    expect(tokens.length).toBeGreaterThan(0);
    expect(tokens[0].price).toBeGreaterThan(0);
    expect(tokens[0].marketCap).toBeGreaterThan(0);
  });

  it('fetches real protocol buybacks and computes annualized yield', async () => {
    const buybacks = await fetchRealBuybacks();
    expect(buybacks.length).toBeGreaterThan(0);
    expect(buybacks[0].fee30d).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd C:/vestrail; npx vitest run src/test/real-data-service.test.ts`
Expected: FAIL with missing module.

- [ ] **Step 3: Implement `src/lib/realDataService.ts`**

Implement cached client fetchers with in-memory memoization (5-minute TTL), retry with exponential backoff, and robust error handlers.

- [ ] **Step 4: Run test to verify it passes**

Run: `cd C:/vestrail; npx vitest run src/test/real-data-service.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/realDataService.ts src/test/real-data-service.test.ts
git commit -m "feat: implement realDataService with client cache and data transformers"
```

---

### Task 6: Migrate `Home.tsx` (Token Unlocks Dashboard) to Real Data

**Files:**
- Modify: `C:/vestrail/src/pages/Home.tsx`
- Test: `C:/vestrail/src/test/home.test.tsx`

**Key Changes:**
- Remove all references to `mockData.tokens`, `mockData.trendingTokens`, `mockData.homeFaq`.
- Connect to `fetchRealTokens()` from `realDataService`.
- Display real upcoming cliff and linear unlock events for real assets (e.g. SUI, ARB, TIA, APT).
- Display real trending cryptocurrencies based on 24h volume and price action.
- Add shimmer skeleton states during loading and empty/error state handling.

- [ ] **Step 1: Update `home.test.tsx` to assert on real token symbols**

Change assertions from fake token `AETH` / `VRTX` to real assets like `ARB`, `SUI`, `OP`.

- [ ] **Step 2: Run test to verify it fails**

Run: `cd C:/vestrail; npx vitest run src/test/home.test.tsx`
Expected: FAIL (Home currently renders fake mock tokens).

- [ ] **Step 3: Modify `src/pages/Home.tsx`**

Replace `mockData` with `useEffect` hook fetching `fetchRealTokens()` and state variables.

- [ ] **Step 4: Run test to verify it passes**

Run: `cd C:/vestrail; npx vitest run src/test/home.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/pages/Home.tsx src/test/home.test.tsx
git commit -m "feat: migrate Home unlocks dashboard from mock data to live crypto data"
```

---

### Task 7: Migrate `EmissionScreener.tsx` & `CryptoMarketEmission.tsx` to Real Data

**Files:**
- Modify: `C:/vestrail/src/pages/EmissionScreener.tsx`
- Modify: `C:/vestrail/src/pages/CryptoMarketEmission.tsx`
- Modify: `C:/vestrail/src/pages/CompareEmission.tsx`
- Modify: `C:/vestrail/src/pages/CompareInflation.tsx`
- Test: `C:/vestrail/src/test/screener-state.test.tsx`

**Key Changes:**
- Ingest real emissions, circulating supply, and inflation rates from `/api/emissions`.
- Replaced synthetic category tags with real Web3 sectors (Layer 1, Layer 2, DeFi, AI & DePIN, Oracles, RWA, Liquid Staking).
- Calculate real projected emission dilution over 1D, 7D, 30D, 180D, and 365D windows.

- [ ] **Step 1: Run tests before edit to verify baseline**

Run: `cd C:/vestrail; npx vitest run src/test/screener-state.test.tsx`

- [ ] **Step 2: Update `EmissionScreener.tsx`, `CryptoMarketEmission.tsx`, `CompareEmission.tsx`, `CompareInflation.tsx`**

Remove `mockData` imports. Wire `fetchRealTokens()` and `fetchRealEmissions()`. Maintain full sorting, filtering, CSV export, and pagination features.

- [ ] **Step 3: Verify tests pass**

Run: `cd C:/vestrail; npx vitest run src/test/screener-state.test.tsx`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add src/pages/EmissionScreener.tsx src/pages/CryptoMarketEmission.tsx src/pages/CompareEmission.tsx src/pages/CompareInflation.tsx
git commit -m "feat: migrate emission screeners and inflation comparison to live real data"
```

---

### Task 8: Migrate `BuybackScreener.tsx` & `CompareBuyback.tsx` to Real Protocol Fees & Buybacks

**Files:**
- Modify: `C:/vestrail/src/pages/BuybackScreener.tsx`
- Modify: `C:/vestrail/src/pages/CompareBuyback.tsx`
- Test: `C:/vestrail/src/test/buyback.test.tsx`

**Key Changes:**
- Replace fake buyback values with real verified protocol fee and burn/buyback data (Maker/Sky, Hyperliquid, Raydium, Uniswap, PancakeSwap, Lido, Aave, Rollbit).
- Columns display real 7D and 30D protocol revenues, annualized buyback yields, treasury acquisition values, and fee change percentages.

- [ ] **Step 1: Write unit test for real buyback screener**

```typescript
// C:/vestrail/src/test/buyback.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { BuybackScreener } from '../pages/BuybackScreener';

describe('BuybackScreener with Real Data', () => {
  it('renders real protocol buyback entries and attribution', async () => {
    render(
      <MemoryRouter>
        <BuybackScreener />
      </MemoryRouter>
    );
    expect(await screen.findByText(/Hyperliquid|Maker|Sky|Raydium/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd C:/vestrail; npx vitest run src/test/buyback.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Modify `BuybackScreener.tsx` & `CompareBuyback.tsx`**

Integrate `fetchRealBuybacks()` from `realDataService`.

- [ ] **Step 4: Run test to verify it passes**

Run: `cd C:/vestrail; npx vitest run src/test/buyback.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/pages/BuybackScreener.tsx src/pages/CompareBuyback.tsx src/test/buyback.test.tsx
git commit -m "feat: migrate protocol buyback and fee screener to real production data"
```

---

### Task 9: Migrate `MarketMakers.tsx` to Real Institutional Desks & Top Exchanges

**Files:**
- Modify: `C:/vestrail/src/pages/MarketMakers.tsx`
- Test: `C:/vestrail/src/test/market-makers.test.tsx`

**Key Changes:**
- Replace the 45 invented mock market maker names with real institutional market makers (Wintermute, GSR Markets, Flow Traders, Jump Crypto, Amber Group, Galaxy Digital) and top verified exchange liquidity venues (Binance, Coinbase, Bybit, OKX, Kraken).
- Display real 24h tracked trading volumes, verified pairs supported, latency benchmarks, and regulatory compliance ratings.

- [ ] **Step 1: Write test for real market maker directory**

```typescript
// C:/vestrail/src/test/market-makers.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { MarketMakers } from '../pages/MarketMakers';

describe('MarketMakers with Real Data', () => {
  it('renders verified institutional liquidity providers', async () => {
    render(
      <MemoryRouter>
        <MarketMakers />
      </MemoryRouter>
    );
    expect(await screen.findByText(/Wintermute|Binance|GSR/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd C:/vestrail; npx vitest run src/test/market-makers.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Modify `MarketMakers.tsx`**

Connect to `fetchRealMarketMakers()` from `realDataService`.

- [ ] **Step 4: Run test to verify it passes**

Run: `cd C:/vestrail; npx vitest run src/test/market-makers.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/pages/MarketMakers.tsx src/test/market-makers.test.tsx
git commit -m "feat: migrate Market Makers directory to real institutional desks and exchanges"
```

---

### Task 10: Migrate `TokenDetail.tsx` & Sub-Routes to Real Token Deep-Dives

**Files:**
- Modify: `C:/vestrail/src/pages/TokenDetail.tsx`
- Test: `C:/vestrail/src/test/token-detail.test.tsx`

**Key Changes:**
- Look up real token by slug or symbol (e.g. `/arbitrum`, `/solana`, `/sui`, `/celestia`).
- Display verified tokenomics allocation breakdown (Foundation, Team & Core Contributors, Community Grants, Public Sale).
- Display real upcoming cliff milestone timeline with countdown timers and exact dollar values.
- Peer valuation comparison based on actual FDV and MCAP of real category competitors.

- [ ] **Step 1: Write test for TokenDetail with real asset**

```typescript
// C:/vestrail/src/test/token-detail.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { TokenDetail } from '../pages/TokenDetail';

describe('TokenDetail with Real Data', () => {
  it('renders real token details for arbitrum', async () => {
    render(
      <MemoryRouter initialEntries={['/arbitrum']}>
        <Routes>
          <Route path="/:token" element={<TokenDetail />} />
        </Routes>
      </MemoryRouter>
    );
    expect(await screen.findByText(/Arbitrum/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd C:/vestrail; npx vitest run src/test/token-detail.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Modify `TokenDetail.tsx`**

Wire `fetchRealTokenDetail(token)` from `realDataService`.

- [ ] **Step 4: Run test to verify it passes**

Run: `cd C:/vestrail; npx vitest run src/test/token-detail.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/pages/TokenDetail.tsx src/test/token-detail.test.tsx
git commit -m "feat: migrate TokenDetail profile and sub-routes to real token analytics"
```

---

### Task 11: Migrate `Alerts.tsx` & Watchlists to Real Assets & Persistent Storage

**Files:**
- Modify: `C:/vestrail/src/pages/Alerts.tsx`
- Modify: `C:/vestrail/src/lib/watchlist.ts`
- Modify: `C:/vestrail/src/lib/alerts.ts`
- Test: `C:/vestrail/src/test/alerts-persistence.test.tsx`

**Key Changes:**
- Populate token selector dropdown with real cryptocurrencies (BTC, ETH, SOL, ARB, SUI, OP, etc.) instead of fake tokens.
- Save alerts in localStorage (`ua.alerts`) and sync to Supabase user table when logged in.
- Allow users to set real percentage unlock thresholds, real price alerts, and real buyback triggers.

- [ ] **Step 1: Run baseline alerts tests**

Run: `cd C:/vestrail; npx vitest run src/test/alerts-persistence.test.tsx`

- [ ] **Step 2: Modify `Alerts.tsx`, `watchlist.ts`, and `alerts.ts`**

Update token sources to use real tokens list.

- [ ] **Step 3: Verify tests pass**

Run: `cd C:/vestrail; npx vitest run src/test/alerts-persistence.test.tsx`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add src/pages/Alerts.tsx src/lib/watchlist.ts src/lib/alerts.ts src/test/alerts-persistence.test.tsx
git commit -m "feat: wire real assets into alerts system and watchlist persistence"
```

---

### Task 12: Deprecate and Completely Remove `src/data/mock.ts` and `src/lib/prng.ts`

**Files:**
- Delete: `C:/vestrail/src/data/mock.ts`
- Delete: `C:/vestrail/src/lib/prng.ts`
- Delete: `C:/vestrail/src/test/mock.test.ts`
- Modify: `C:/vestrail/src/test/home-empty.test.tsx` (Remove mockData reference)

**Key Changes:**
- Delete the 645-line synthetic mock generator file.
- Verify zero dangling imports across the entire repository with `git grep "mockData"`.

- [ ] **Step 1: Delete obsolete mock files**

```bash
git rm src/data/mock.ts src/lib/prng.ts src/test/mock.test.ts
```

- [ ] **Step 2: Grep for any remaining references to mockData or prng**

Run: `git -C C:/vestrail grep "mockData"`
Expected: No matches in `src/` (zero matches).

- [ ] **Step 3: Run full TypeScript check**

Run: `cd C:/vestrail; npx tsc --noEmit`
Expected: Clean exit code 0 (no type errors).

- [ ] **Step 4: Run full test suite**

Run: `cd C:/vestrail; npm test`
Expected: 100% tests green.

- [ ] **Step 5: Commit**

```bash
git commit -m "chore: completely remove mock.ts, prng generator, and obsolete mock tests"
```

---

### Task 13: Full Build, End-to-End Verification, and Production Deployment

**Files:**
- Build: `C:/vestrail/dist/`
- Deploy: Vercel Production (`phirawits-projects/vestrail`)
- VPS: Docker container `stocknomist-app` on `168.222.27.36`

- [ ] **Step 1: Execute production build**

Run: `cd C:/vestrail; npm run build`
Expected: Clean bundle created in `dist/`.

- [ ] **Step 2: Run all unit and integration tests**

Run: `cd C:/vestrail; npm test`
Expected: All test suites pass.

- [ ] **Step 3: Deploy to Vercel Production**

Run: `cd C:/vestrail; npx vercel --prod --yes`
Expected: Aliased to `https://vestrail-cyan.vercel.app`.

- [ ] **Step 4: Verify live endpoints via automated health probe**

Probe all production endpoints:
- `https://vestrail-cyan.vercel.app/api/stocks-pulse` (HTTP 200, real 1,015 scanned candidates)
- `https://vestrail-cyan.vercel.app/api/stocks-screen` (HTTP 200, swing trade setups)
- `https://vestrail-cyan.vercel.app/api/tokens` (HTTP 200, real crypto tokens)
- `https://vestrail-cyan.vercel.app/api/buybacks` (HTTP 200, real protocol fees)
- `https://vestrail-cyan.vercel.app/api/market-makers` (HTTP 200, verified institutional desks)
- `https://vestrail-cyan.vercel.app/stock/screener` (HTTP 200)
- `https://vestrail-cyan.vercel.app/` (HTTP 200)

- [ ] **Step 5: Push full codebase to GitHub**

```bash
git -C C:/vestrail push origin master
```

---

## Verification Plan

### Automated Tests
1. **TypeScript Typecheck**:
   ```bash
   cd C:/vestrail; npx tsc --noEmit
   ```
2. **Vitest Unit & Integration Test Suite**:
   ```bash
   cd C:/vestrail; npm test
   ```
3. **Vite Production Bundler**:
   ```bash
   cd C:/vestrail; npm run build
   ```
4. **Backend Python Engine Tests on VPS**:
   ```bash
   pytest C:/backend/tests -v
   ```

### Manual Verification
1. **Zero Mock Check**: Open browser DevTools Network tab on `https://vestrail-cyan.vercel.app`. Verify all tokens displayed are real assets (BTC, ETH, SOL, ARB, SUI, OP, etc.) and no mock names (`Aetheris`, `Vortexia`) appear anywhere in DOM or state.
2. **Equities Screener Live Data**: Open `/stock/screener`. Verify 1,015 scanned universe, live index prices (SPY, QQQ, VIX, IWM), Wilder's ATR(14) 1.5x stop-loss, and real-time position sizing calculator updates.
3. **Token Unlocks & Emissions**: Open `/` and `/emission/screener`. Verify upcoming unlock dates reflect real-world protocol schedules.
4. **Protocol Buybacks**: Open `/buyback/screener`. Verify real protocol fee generation and buyback metrics.
5. **Market Makers**: Open `/market-makers`. Verify real institutional desks and verified exchange liquidity venues.
