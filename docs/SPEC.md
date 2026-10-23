# Reference spec: tokenomist.ai front end

Labels: **[O]** observed in this session, with evidence ID. **[I]** inferred from observed evidence. **[U]** unknown, not verified.

## 0. Method and limits

- Observed through the in-app browser pane, logged in by the user, at roughly 800 px pane width (JS `innerWidth` 739). Pane screenshots stay in the chat; they are not saved to disk.
- The site returns `{"error":"automated_access_not_allowed"}` to curl and headless-browser requests. Those attempts were blocked, and no further automated requests to the site were made. No JS bundles were downloaded or analyzed. No REA capture was run against the live site.
- Not observed: a true desktop breakpoint (>= 1024 px), hover states, animations, the login-gated full table, the mobile menu contents, most token sub-tabs, alerts, market-makers, or the chat widget internals.
- Table rows were empty in several text extractions (`E3`, `E5`, `E6`). Their loading state or gating was not resolved; column structure comes from the home table `E1` and the screeners' headers.

Evidence IDs:

| ID | Source |
|---|---|
| E1 | Logged-out home, `read_page` in pane, before login |
| E2 | Logged-in home, screenshot at pane width |
| E3 | `/emission/screener` text + screenshot |
| E4 | `/bitcoin` text + screenshot |
| E5 | `/emission/crypto-market` text |
| E6 | `/buyback/screener` text |
| E7 | `/pricing` text |
| E8 | Computed-style probe on `/bitcoin` (viewport 739x650), `javascript_tool` read only |
| E9 | Passive network log of page requests on `/bitcoin` (read only, no new requests made) |
| E10 | DOM `<script src>` list on `/bitcoin` |
| E11 | `/bitcoin/tokenomics` text (logged in), table shows "Loading..." then empty rows |
| E12 | `/bitcoin/unlock-events` text (logged in), table rows empty in extract |
| E13 | `/bitcoin/competitor-analysis` text (logged in), sections "Loading..." |
| E14 | `/bitcoin/updates` text (logged in), event feed with source-domain links |
| E15 | `/market-makers` text (logged in), 45-row leaderboard, 10-category grade scale |
| E16 | `/alerts?tab=my-alerts` text (logged in), 0 alerts, empty rows |

## 1. Routes

| Route | Status | Evidence |
|---|---|---|
| `/` | Dashboard home. Upcoming-unlocks table, cards, carousel, FAQ | E1, E2 |
| `/emission/screener` | Emission Screener, with filters, toggles, and pagination | E3 |
| `/emission/crypto-market` | Crypto Market Emission, with range and interval controls | E5 |
| `/buyback/screener` | Buyback Screener | E6 |
| `/{token-slug}` (e.g. `/bitcoin`) | Token detail page with tabs | E4 |
| `/pricing` | Plans and billing toggle | E7 |
| `/auth/signin?redirect=` | Sign-in page | E1 (link), [O] navigated |
| `/alerts?tab=my-alerts` | Alerts page, linked from banner | E1 (link) |
| `/market-makers` | Linked from banner | E1 (link) |
| `/{slug}/updates`, `/{slug}/burn`, `/{slug}/buyback` | Linked from home and cards | E1 (links) |
| `/emission/compare?unlock-type=all&category=all&range=week&percentage-of-supply=circulatingSupply` | Compare Emission (tab link) | E3 |
| `/emission/inflation?category=all&resolution=yearly&time-period=3y` | Compare Inflation (NEW badge) | E3 |
| `/bitcoin/tokenomics` | Allocation breakdown table, release schedule chart (7D/1M/1Y/All, D/W/M) | E11 |
| `/bitcoin/unlock-events` | Notable release events, filters, preset select, event table | E12 |
| `/bitcoin/competitor-analysis` | Sector comparison, sort by FDV or MCAP, valuation table | E13 |
| `/bitcoin/updates` | Version log, filter, event feed with source links | E14 |
| `/market-makers` | Market maker leaderboard: tabs (Performance Index, Depth, Volume, Spread, KPI), grade table, definitions | E15 |
| `/alerts?tab=my-alerts` | Watchlist / My Alert / Alert Log tabs, alert table, 10 rows per page | E16 |

Home query params observed: `sort-key`, `sort-direction`, `page-size`, `watchlist`, `page`. Screeners use the same pattern, plus `unlock-type` (`cliff`), `percentage-of-supply` (`adjustedReleasedSupply`), `category`, `interval` (`week`), and `range` (`2-months`). Filters live in the URL, so the clone must keep state in the URL too. [O: E1, E3, E5, E6]

## 2. Global chrome

- **Promo bar** [O E1]: dismissible top strip with a pink CTA "Get Free Trial API Now" and an alert teaser. Background `#310213` [O E8 link bg], CTA pink.
- **Header** [O E1, E4]: logo at left, search field "Search any token", "Log in" and "Get Pro" at right when logged out. When logged in: avatar with initials. Narrow widths show a compact header with the avatar.
- **Bottom tab bar at narrow widths** [O E2, E3, E4]: five items with icons: home, watchlist (star), search, updates (book), and a grid/menu item. Visible at pane width (about 800 px), so the breakpoint is above 739 px [U exact].
- **Floating chat button** [O E2]: round pink button bottom-right, with a greeting bubble and close control.
- **Footer** [O E1, E4]: research subscribe form (email + T&C checkbox + Subscribe), product/company/social link columns. Links to terms, privacy, service agreement.

## 3. Home dashboard (`/`)

Order top to bottom [O E1, E2]:

1. Hero title "Token Unlocks Dashboard" + one-line subtitle.
2. **Card carousel** with 4 slides, prev/next buttons, and dot indicators. First slide "Cliff Unlocks Next 7D": a total value, an avatar stack, and a top-4 list (logo, ticker, value, % of supply). Second slide shows linear unlocks with "per day" values.
3. **Card grid** [O E1]:
   - Cliff / Linear unlock cards with tabs and a "See more" link to the screener.
   - "Top 7D Buyback & Burn" and "Top 7D % Change" cards, each a list of 4 entries (ticker, type badge Burn/Buyback, value, % change).
   - "Recently Added" card with tabs Recently Added / Updates. The Updates tab shows a release-log item with date and relative time.
   - "Crypto Market Emission" card with a headline value and "Releasing this week", plus an "AI Insights" button.
4. **Upcoming unlocks table** [O E1]:
   - Tabs: My Watchlist / All Project. View switch: table / calendar.
   - Search box, "AI Insights", ".csv Download", "API & CLI" button, "Select Preset" combobox, "Filters" button.
   - Columns: Project Name, Price, 24h %, Reported MCap, Released Percentage (pill button), Upcoming Value (sortable; value + % + countdown), Next 7D Emission (sortable; value + %).
   - Rows per page select (25), "1 – 25 of N", pagination with Prev/Next and ellipsis.
   - Logged out: a gate after the first rows ("Sign in to Access Full set of Unlocks data") with "Sign in for full access".
5. "Trending Tokens" rail [O E1, E4]. A horizontal list of tokens with price and % change.
6. FAQ section [O E1, E4]: accordion of questions with paragraph answers and a "Last updated" timestamp. Copy is the site's text and must not be copied. Use placeholder copy.

Stats strip [O E1]: three big stats (tracked value, years of data, sources), then an API call-to-action block.

## 4. Emission Screener (`/emission/screener`)

[O E3, E2]:

- Title block "Emission Analysis", description, and a pill "Get API".
- Tabs: Crypto Market Emission, Compare Emission, Compare Inflation (NEW badge), Emission Screener (active, pink underline).
- "Filter by" row: a watchlist dropdown (star icon), then a horizontally scrolling category chip row with an overflow arrow. Chips: All, Perpetuals, Derivatives, Made In USA, DeFi, RWA, Layer 1, Layer 2, DeSci, AI & AI Agent, DePIN, Meme, Liquid Restaking, Liquid Staking, Zero Knowledge Proofs, Blockchain, Modularity, Game, NFT, Bridge, Infrastructure, CEX, Marketplace, Launchpad, Metaverse, Oracles, DEX, Layer 3, Data Availability, Application, Data Services, Lending, Custody, Account Abstraction, Privacy, SocialFi, Credit Card, Bittensor Ecosystem.
- Unlock-type segmented control: Total / Cliff (default) / Linear, each with an icon.
- Search box.
- "Percentage of" segmented control: Cir. supply / Unlocked Supply / Supply Y2035.
- "Filter Supply by allocation" dropdown ("All Allocation").
- Time-window column groups: +1 Day, +7 Days, +1 Month, +6 Months, +1 Year. Each group has "% of Unlocked" and "Value".
- Project name column (logo + ticker). Table with sortable headers.
- "Download .csv" button. Rows per page (25). Prev / 1 / Next pagination.
- Promo block for the API (sections: historical emission analytics, tracked value, years of data, sources, Explore API).

## 5. Crypto Market Emission (`/emission/crypto-market`)

[O E5]: same tabs and chip row as the screener. Unlock-type segmented control (Total / Cliff / Linear). Interval segmented control (Week / Month / 2 months / 6 months). Chart with a loading state, then stacked area or bar by token. Footnote: tokens below a threshold share are grouped under "Others" (paraphrase). Table: Project Name | This Week (% of Cir., Value) | This Month (% of Cir., Value). "Download .csv". Rows per page and pagination.

## 6. Buyback Screener (`/buyback/screener`)

[O E6]:

- Title "Token Buyback Analysis", description, and a disclaimer block (on-chain tracking, possibly incomplete; use with discretion). Paraphrased in the clone.
- Tabs: Compare Buyback, Buyback Screener.
- Segmented control: My Watchlist / All Project.
- Table columns: Token | 7D Value | 7D Value % Change | 30D Value | 30D Value % Change | % of Released Supply | Total Buyback Value | Last Buyback. Rows per page, pagination.

## 7. Token detail (`/bitcoin`)

[O E4, E8]:

- Breadcrumb (token name).
- Header: icon, name, ticker badge, "Watchlist" outline button, "Create Alert" filled pink button, a feedback/flag icon.
- Tag row: "Rank #1", category tags, "View all" pink outline pill.
- Metric strip: Price (with a status badge), Burn, Buyback, Dynamic (Yes/No), Claim, Raise Amount.
- Version line: "Version 1 · Announced: <date>".
- Tabs: Overview, Tokenomics, Unlock Events, Competitor Analysis, Updates (with a version badge).
- Overview [O E4]:
  - Fundamentals table: Reported Market Cap, Adjusted Market Cap (with a metric label), Fully Diluted Value, Float %.
  - Released progress bar: "NN% Released", "X / Y" supply.
  - Upcoming Unlocks card with an empty state ("No Upcoming Events").
  - Emission chart: range toggles (All, +1D, +7D, +1M, +6M, +1Y, +4Y), headline "total supply released", and a "Breakdown by" toggle (Group Allocation / Type of Unlock) with a legend.
  - Allocations table: Allocation Name | % of Allocation | Total Amount, with "Add Metric", .csv, "API & CLI".
  - Chart timeframe toggles: 7D, 1M, 1Y, All; D, W, M granularity.
  - Disclaimer chip.
- FAQ accordion with "Token Information" heading and "Last updated" timestamp.
- Research feed: article cards with author, date, title (not copied).
- Press & mentions: source label, date, title.
- Right rail on wide screens: trending tokens list [O E4].

## 8. Pricing (`/pricing`)

[O E7]: headline; billing toggle (Monthly / Quarterly / Annually) with "Up to 50% off" tag; plan cards with a "Most popular" badge, strike-through price, per-month price, feature checklist (data depth, API call quota, commercial license). Enterprise card with a "Contact Us" button. Promo code block with a copy button. Terms checkbox line. Clone must use placeholder prices and plan names.

## 9. Design tokens (observed)

[O E8, computed on `/bitcoin`]:

- Font: `Inter`, with fallback. Body 16/24 w400. H1 24/32 w600, letter-spacing -0.3px. H3 16/24 w600. Table cells 14/20 w400. Tabs 14/20 w500, letter-spacing -0.2px. Table header 11/14 w700, padding 12px. Buttons 13/16 w400, letter-spacing -0.12px, radius 4px.
- Colors (hex derived from computed rgb):

| Token (suggested) | Hex | Observed use |
|---|---|---|
| bg-page | `#110D0F` | body background |
| surface | `#1C1719` | card background (64 elements) |
| surface-raised | `#292426` | elevated rows/controls (26) |
| border-strong | `#443C3F` | dividers/outlines (61) [I] |
| text-primary | `#FFFFFF` | body text |
| text-heading | `#FDFCFC` | headings |
| text-secondary | `#D7D0D3` | button text, secondary (161) |
| text-muted | `#A99DA4` | table headers (126) |
| accent-pink | `#ED5A8F` | active tabs (53) |
| accent-pink-bright | `#FF69A0` | hover/bright accent [I] |
| accent-tint | `rgba(240,68,131,0.13)` | pink tint backgrounds |
| promo-bg | `#310213` | promo bar background |
| link-blue | `#71BBFF` | links (4) [I] |
| highlight-amber | `#FFCD6B` (tint `rgba(255,205,107,0.2)`) | badges (7+7) [I use unknown] |
| warn-yellow | `#FFE459` | badges [U] |
| warn-coral | `#FF6955` | badges, likely negative change [I] |
| warn-orange | `#CA7500` | badges [U] |
| on-light | `#171214` | text on light fills |

- Spacing, breakpoints, shadows, and motion: [U] except table header padding (12px). Measure in the design pass, not from guesses.

## 10. Data and endpoints

[O E9, E10]: all data requests on the site go to `/api/rest/v1/...` on the same host, with query params `decrypt=true`, `service=umbrella` or `avatar`, and `zipher=true`. Observed endpoints:

- `GET /api/rest/v1/backend/token/list/ALL` (token list)
- `GET /api/rest/v1/backend/token/search?q=` (search)
- `GET /api/rest/v1/backend/buyback-screener/list` (buyback table, with sort, page, page size, category, search params)
- `GET /api/rest/v1/token/tracking-summary/ALL` (summary cards)
- `GET /api/rest/v1/backend/ai-summary/questions/list/token-summary-{slug}` (per-token AI questions)
- `GET /api/rest/v1/backend/watchlist/groups` (watchlist)
- `GET /api/rest/v1/user/tours`, `GET /api/rest/v1/survey/display-check`, `GET /api/auth/session`

[I] The page is Next.js with the App Router (observed `?_rsc=` request, `_next/static` chunk names, and POST requests to page routes for server actions). [I] Responses are encrypted or obfuscated (`decrypt=true`, `zipher=true`, and a `/worker/crypto.js` web worker). Response bodies were not decoded. [U] response schema.

Third-party scripts observed [O E10]: Google Tag Manager, Google Analytics 4, Mixpanel, Amplitude, Microsoft Clarity, Hotjar, Twitter ads pixel, Cloudflare RUM. **The clone must include none of them.**

## 11. Interactions and state

- Filters, sort, page, page size, tab, range, and interval are URL params [O E1, E3, E5, E6].
- Carousel: prev/next and dot navigation. Auto-advance [U].
- Table view vs calendar view toggle on home [O E1].
- Watchlist tabs and star toggles [O E1, E3, E6].
- Dismissible promo bar [O E1].
- Logged-out gate on the upcoming-unlocks list after the first rows [O E1].
- Token search box in header and in table [O E1].
- Rows per page and pagination [O E1, E3, E5, E6].
- CSV download on tables [O E1, E3, E5, E6].
- Chart range and breakdown toggles on token detail [O E4].
- Chat bubble, dismissible [O E2].

[U] keyboard behavior, focus styles, loading skeletons (observed as empty table states in E3, E5, E6), error states, and empty states beyond "No Upcoming Events".

## 12. Clone scope (what gets built)

Routes: `/`, `/emission/screener`, `/emission/crypto-market`, `/buyback/screener`, `/:token`, `/pricing`, `/auth/signin` (placeholder), `/alerts` (placeholder), and a 404 page.

Components: promo bar; header with search and avatar; bottom tab bar (narrow) and horizontal tabs (wide); segmented controls; filter chip row; data table with sort, pagination, rows-per-page, and CSV export; SVG charts (bar and stacked area, no third-party chart tracking); carousel; FAQ accordion; token detail header and metric strip; plan cards; floating chat button (non-functional placeholder).

Data: mock data generated from a seeded list of fictional tokens (placeholder names, tickers, and logos). Every mock surface carries a visible `MOCK` label.

Out of scope unless the user asks: real API calls, auth, payments, alerts delivery, AI insights, research articles, third-party analytics.

## 13. Known differences (planned, before any build)

- No live comparison yet: automated capture is blocked. Visual comparison will use pane screenshots by hand, or screenshots the user saves to `reference/`.
- Desktop breakpoint not observed. Widths below 739 px are covered; wide layouts rely on inferred grid.
- Data is mock. Table values and token lists differ from the live site.
- Copy is placeholder text, not the site's text.
- Logos are generic placeholders.
- Third-party scripts are excluded.
