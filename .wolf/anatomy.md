# anatomy.md

> Auto-maintained by OpenWolf. Last scanned: 2026-10-26T06:14:36.177Z
> Files: 33 tracked | Anatomy hits: 0 | Misses: 0

## ../../AppData/Local/Temp/claude/C--/266e68ee-8ce6-40f2-a500-8ef3e99d097a/scratchpad/

- `agy-task-1-market-data.md` — Task 1: real CoinGecko market data for Vestrail (~1119 tok)
- `agy-task-2-persistence.md` — Task 2: persist watchlists, alerts, and screener state (~761 tok)
- `agy-task-3-auth-checkout.md` — Task 3: sign-in and pricing checkout, wired to env vars, blocked when unset (~1138 tok)

## ./

- `package-lock.json` (~30577 tok)
- `vercel.json` (~252 tok)

## api/

- `emissions.ts` — Web-standard (Request → Response) handler; the Node runtime ignores its return value. (~432 tok)
- `markets.ts` — GET /api/markets (edge runtime). CoinGecko /coins/markets proxy; CDN-cached 1h; 502 on upstream error (~578 tok)

## docs/

- `DATA-SOURCES.md` — Data sources and integration spec (Vestrail) (~1453 tok)

## src/

- `App.tsx` — RequireAuth (~944 tok)

## src/components/common/


## src/components/layout/

- `Header.tsx` — Header (~1629 tok)

## src/data/

- `mock.ts` — Exports CATEGORIES, Category, TokenAllocation, UnlockEvent + 4 more (~6450 tok)

## src/lib/

- `emissionData.ts` — Exports DL_ATTRIBUTION, EmissionRow, normalizeEmissions (~381 tok)
- `marketData.ts` — Exports CG_ATTRIBUTION, MarketRow, toFiniteOrNull, normalizeMarkets + 2 more (~844 tok)
- `session.ts` — Client-side auth session for Supabase password sign-in. (~601 tok)

## src/pages/

- `Alerts.tsx` — Alerts — renders form, table (~4832 tok)
- `BuybackScreener.tsx` — BuybackNavTabs — renders table (~3880 tok)
- `EmissionScreener.tsx` — EmissionNavTabs (~5598 tok)
- `Home.tsx` — LOGGED_OUT_ROW_LIMIT (~11956 tok)
- `Pricing.tsx` — Pricing (~3495 tok)
- `SignIn.tsx` — SignIn — renders form (~1690 tok)

## src/test/

- `api-checkout.test.ts` — API routes: GET (1 endpoints) (~610 tok)
- `api-emissions.test.ts` — API routes: GET (1 endpoints) (~958 tok)
- `api-markets.test.ts` — API routes: GET (2 endpoints) (~460 tok)
- `emission-data.test.ts` — Declares raw (~373 tok)
- `home.test.tsx` — renderHome (~497 tok)
- `market-data.test.ts` — Declares raw (~720 tok)
- `markets-page.test.tsx` — row (~468 tok)
- `pricing-checkout.test.tsx` — fetchMock (~240 tok)
- `pricing-plans.test.tsx` — fetchMock (~185 tok)
- `routes.test.tsx` — Every route except sign-in is gated, so the route tests run signed in. (~1430 tok)
- `sign-in.test.tsx` — renderPage (~1175 tok)
- `storage.test.ts` (~296 tok)
- `watchlist.test.ts` (~266 tok)
