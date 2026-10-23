# Unlock Atlas

**Unlock Atlas** is a supply-side tokenomics front-end dashboard tracking token unlock schedules, emission projections, protocol buybacks, and secondary float dynamics.

> **Disclaimer:** The name "Unlock Atlas" is an invented placeholder brand. All protocol names, tickers, figures, market maker rankings, and analytics displayed in this application are **100% deterministic mock data** generated client-side with a seeded PRNG. This project is not affiliated with, endorsed by, or connected to any real crypto protocol or commercial intelligence platform.

---

## Commands

```bash
# 1. Install dependencies
npm install

# 2. Run local development server
npm run dev

# 3. Typecheck codebase (tsc --noEmit)
npm run typecheck

# 4. Run test suite (vitest)
npm test

# 5. Build for production (tsc + vite build)
npm run build

# 6. Preview production build
npm run preview
```

---

## Route Table

| Route | Description | Status |
|---|---|---|
| `/` | Token Unlocks Dashboard (Hero, Carousel, Card Grid, Upcoming Unlocks Table, Calendar, Trending, FAQ) | Implemented |
| `/emission/screener` | Token Emission Screener with 25 category filters, time horizon windows (+1D to +1Y), sort, and CSV export | Implemented |
| `/emission/crypto-market` | Crypto Market Emission with interval controls and SVG stacked bar chart (Top 6 + Others) | Implemented |
| `/emission/compare` | Multi-token (up to 4) cumulative released supply line chart comparison | Implemented |
| `/emission/inflation` | Multi-token annual inflation rate line chart with resolution and time horizon controls | Implemented |
| `/buyback/screener` | Protocol buyback and treasury acquisition screener with 7D/30D volume and sortable metrics | Implemented |
| `/buyback/compare` | Side-by-side comparative buyback bar chart and telemetry table for up to 4 protocols | Implemented |
| `/market-makers` | Market maker performance index with 45 ranked desks, grades (AAA to CCC), and expandable detail rows | Implemented |
| `/alerts` | Client-side alerts configuration, watchlist management, and simulated notification logs | Implemented |
| `/pricing` | Commercial plans comparison (Starter, Team, Enterprise), billing cycle toggle, and demo voucher | Implemented |
| `/auth/signin` | Client-side session sandbox toggle (`ua.session = "1"`) | Implemented |
| `/:token` | Protocol overview: fundamentals, released progress, upcoming unlocks, emission chart, allocations, FAQ | Implemented |
| `/:token/tokenomics` | Allocation breakdown with expandable release mechanism descriptions and schedule simulation chart | Implemented |
| `/:token/unlock-events` | Milestone releases callout, preset filters, and granular event table | Implemented |
| `/:token/competitor-analysis` | Category peer valuation comparison (FDV & MCAP) with custom SVG bar chart | Implemented |
| `/:token/updates` | Chronological version history and protocol governance release timeline | Implemented |
| `*` | Custom 404 page with return to dashboard navigation | Implemented |

---

## Known Limitations & Placeholder Choices

1. **Mock Data Only:** No external network requests or third-party tracking scripts are executed. All 60 tokens (e.g. Aetheris, Vortexia, Luminae) and 45 market makers are fictional entities generated deterministically from seed `133742`.
2. **Client-side Session Simulation:** The sign-in route sets `localStorage.getItem('ua.session') = '1'`. Signing out removes the key. No backend authentication service is invoked.
3. **Simulated Alerts Delivery:** Created alerts are persisted in `localStorage` under `ua.alerts`. No actual emails or push notifications are dispatched.
4. **Hand-Crafted SVG Charts:** All data visualizations (stacked bar, multi-series line, area, and grouped bar) are rendered using native inline SVG without external charting dependencies.
5. **Breakpoint & Layout Resolution (`[U]` in Spec):**
   - In `docs/SPEC.md`, desktop breakpoint was marked unknown (`[U]`). We established `900px` as the responsive threshold: `>= 900px` displays the horizontal section tabs bar and desktop controls; `< 900px` activates the fixed viewport bottom tab bar with mobile route directory.
   - Table loading skeletons (`[U]`): Implemented via shimmer CSS animations on `tbody` with `aria-busy="true"`.
   - Empty & Error states (`[U]`): Implemented with structured retry triggers and parameter reset actions.
   - Badge and highlight tones (`[U]`): Implemented using the specification palette tokens (`--amber`, `--coral`, `--yellow`, and `--accent-tint`).
