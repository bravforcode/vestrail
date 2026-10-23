# Memory

> Chronological action log. Hooks and AI append to this file automatically.
> Old sessions are consolidated by the daemon weekly.

## Session: 2026-10-23 21:13

| Time | Action | File(s) | Outcome | ~Tokens |
|------|--------|---------|---------|--------|

## Session: 2026-10-23 21:32

| Time | Action | File(s) | Outcome | ~Tokens |
|------|--------|---------|---------|--------|
| 21:47 | Created src/test/home.test.tsx | — | ~556 |
| 21:47 | Edited src/test/home.test.tsx | removed 8 lines | ~1 |
| 21:48 | Edited src/data/mock.ts | 2→3 lines | ~17 |
| 21:48 | Edited src/data/mock.ts | 1→2 lines | ~27 |
| 21:48 | Edited src/pages/Home.tsx | CSS: 7 | ~38 |
| 21:49 | Edited src/pages/Home.tsx | 5→9 lines | ~74 |
| 21:49 | Edited src/pages/Home.tsx | "/emission/screener?unlock" → "/emission/screener?unlock" | ~28 |
| 23:15 | Edited src/pages/Home.tsx | CSS: fontSize, margin | ~78 |

## Session: 2026-10-23 23:20

| Time | Action | File(s) | Outcome | ~Tokens |
|------|--------|---------|---------|--------|
| 23:30 | Verified Home cliff 7D/30D toggle + empty state: vitest 35/35, typecheck, build exit 0; browser toggle recheck; stopped Vite on 5173 | src/pages/Home.tsx, src/test/home.test.tsx, src/test/home-empty.test.tsx | pass; not committed | ~0 |

## Session: 2026-10-24 00:12

| Time | Action | File(s) | Outcome | ~Tokens |
|------|--------|---------|---------|--------|
| 00:12 | D3: SortableHeader (native button in th, aria-sort on th) on Home, EmissionScreener, BuybackScreener; .sort-button CSS | src/components/common/SortableHeader.tsx, src/styles/components.css, src/pages/Home.tsx, src/pages/EmissionScreener.tsx, src/pages/BuybackScreener.tsx | done | ~0 |
| 00:12 | D5: omitDefaults in setUrlState so default values leave the URL | src/lib/urlState.ts | done | ~0 |
| 00:12 | D6: formatAlertThreshold labels bare thresholds | src/lib/alerts.ts, src/pages/Alerts.tsx | done | ~0 |
| 00:12 | D7: Copy Voucher failure state with role=alert | src/pages/Pricing.tsx | done | ~0 |
| 00:12 | Verified: vitest 50/50 (9 files), typecheck, build | — | exit 0 / 0 / 0 | ~0 |
| 00:12 | D4 not changed: logged-out footer count shows "1 – 25 of 60" while 5 rows and a gate are visible; needs user choice | src/pages/Home.tsx | open | ~0 |
| 00:25 | D4 fixed per user choice (visible range): Pagination visibleLimit; Home LOGGED_OUT_ROW_LIMIT; red test first | src/components/common/Pagination.tsx, src/pages/Home.tsx, src/test/home.test.tsx | done | ~0 |
| 00:25 | Verified: vitest 51/51 (9 files), build (tsc + vite) exit 0 | — | pass; not committed | ~0 |
