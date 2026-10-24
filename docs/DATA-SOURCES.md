# Data sources and integration spec (Vestrail)

Checked: 2026-10-24. Re-check the linked terms before any production change.

## Rules that apply to every source

- Keys stay server-side. Serverless functions in `api/` read them from `process.env`. Never expose a key through a `VITE_` variable.
- Cache responses for at most 24 hours. CoinGecko's terms require a refresh at least every 24 hours. The market proxy is fresh for 1 hour, and the CDN may serve a stale copy for up to 1 more hour while it revalidates (at most 2 hours old).
- No scraping. `tokenomist.ai` is not a data source.
- A source that is missing, unkeyed, or rate-limited shows an explicit blocked or error state. It never falls back to invented numbers.
- Show attribution where the data appears: "Powered by CoinGecko" on market data pages.

## Source 1: CoinGecko (market data) — active

| Item | Value |
|---|---|
| Terms | CoinGecko API Terms of Service, latest version 5 Sept 2025. Attribution: display "Powered by CoinGecko" prominently. Caching: refresh at least every 24 hours. |
| Plan and limits | Demo plan, free with a key: 100 calls/min and 10,000 calls/month (`https://www.coingecko.com/en/api`, checked 2026-10-24). |
| Base URL | `https://api.coingecko.com/api/v3` (keyless or with the demo header). |
| Demo key header | `x-cg-demo-api-key: <COINGECKO_API_KEY>`, from env `COINGECKO_API_KEY`. Optional, but recommended. |
| Endpoint used | `GET /coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false` |
| Response shape | Array of objects. Fields used: `id`, `symbol`, `name`, `market_cap_rank`, `current_price`, `market_cap`, `fully_diluted_valuation`, `total_volume`, `circulating_supply`, `total_supply`, `max_supply`, `price_change_percentage_24h`. Shape observed on a keyless call, 2026-10-24. |
| Not provided by this endpoint | Category, unlock schedules, buyback data. These show as blocked or "not available". |
| Proxy | `api/markets.ts`, a serverless function. No in-process cache. Sends `Cache-Control: public, s-maxage=3600, stale-while-revalidate=3600`, so the CDN is the cache. Upstream failure returns 502 with no rows. UI: the `/markets` page (`src/pages/Markets.tsx`). |

## Source 2: DefiLlama (unlock and emission schedules) — blocked until keyed

| Item | Value |
|---|---|
| Free tier | No unlock or emission endpoints. `https://api.llama.fi/emissions` returns 402 with "Upgrade to the paid API plan" (observed 2026-10-24). |
| Paid endpoints | `GET https://pro-api.llama.fi/{API_KEY}/api/emissions` (list) and `GET https://pro-api.llama.fi/{API_KEY}/api/emission/{protocol}` (detail). Source: `https://api-docs.defillama.com/`, "Unlocks" section. |
| Key | Env `DEFILLAMA_API_KEY`. Used only in `api/emissions.ts`. The key goes in the URL path, never in the query string or header. |
| Response shape | List fields from the Pro docs index (`https://api-docs.defillama.com/llms-pro.txt`, checked 2026-10-24): `token`, `name`, `gecko_id`, `protocolId`, `circSupply`, `maxSupply`, `totalLocked`, `mcap`, `unlocksPerDay`, plus `events` and `nextEvent`. `/api/emission/{protocol}` returns `{ body, lastModified }`, and the `body` schema is not documented there. Not yet verified against a keyed response. The parser maps only the list fields. |
| Status | Route built: `api/emissions.ts` (list only). Without `DEFILLAMA_API_KEY` it returns 503 `blocked` and makes no upstream call. The key stays in the URL path and never appears in a response. The unlock and emission pages still use mock data and are not connected to this route. Do not present their figures as live data. |

## Not integrated (no approved source)

- Buyback data: no terms-compliant free source identified. Blocked.
- Market maker rankings: no public source identified. Blocked.
- Competitor analysis, updates feed, research articles: blocked.
- Email and push alert delivery: no notification provider configured. Alerts are in-app only. Email and push show as blocked.

## Sign-in (Supabase Auth over REST, no SDK)

- Env: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`. The anon key is public by design.
- Password sign-in: `POST {VITE_SUPABASE_URL}/auth/v1/token?grant_type=password` with headers `apikey` and `Content-Type: application/json`, body `{ email, password }`.
- Sign-out: `POST {VITE_SUPABASE_URL}/auth/v1/logout` with `Authorization: Bearer <access_token>`.
- Without these env vars, the sign-in page shows the blocked state and submits nothing.

## Pricing and checkout (Stripe Checkout, no SDK)

- Env (server only): `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID` (Team), `STRIPE_PRICE_ID_STARTER` (Starter). Use test-mode keys (`sk_test_…`) until the owner approves live billing.
- `api/checkout.ts` creates a Checkout Session with `POST https://api.stripe.com/v1/checkout/sessions`, mode `subscription`.
- A missing secret key or price id returns HTTP 503 `{ "status": "blocked", "missing": [...] }` with no network call. Any secret key that is not `sk_test_…` (including `sk_live_…`) returns 503 and is never used. The pricing page then shows "Billing is not configured for this deployment. No charge was made." No charge can happen without a test key.

## Environment variables

| Name | Where used | Required for |
|---|---|---|
| `COINGECKO_API_KEY` | `api/markets.ts` (server) | Recommended. Market data works without it on the keyless endpoint, with lower limits. |
| `DEFILLAMA_API_KEY` | `api/emissions.ts` (server) | Unlock and emission pages |
| `VITE_SUPABASE_URL` | client sign-in | Sign-in |
| `VITE_SUPABASE_ANON_KEY` | client sign-in | Sign-in |
| `STRIPE_SECRET_KEY` | `api/checkout.ts` (server) | Pricing checkout |
| `STRIPE_PRICE_ID` | `api/checkout.ts` (server) | Team plan checkout |
| `STRIPE_PRICE_ID_STARTER` | `api/checkout.ts` (server) | Starter plan checkout |
