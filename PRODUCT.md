# PRODUCT

Status: inferred from the session brief and pane observations. Not a user interview. Assumptions are labeled `ASSUMED`.

## Product

A supply-side tokenomics dashboard: token unlock schedules, emission screeners, buyback screeners, and per-token vesting pages. Placeholder brand: **Unlock Atlas** (ASSUMED, rename freely). No logo, trademark, or copy from the reference site is used.

## Users

- Crypto investors and analysts who scan upcoming unlocks and compare supply schedules. (ASSUMED)
- Desk users who export tables to CSV. (ASSUMED)

## Surfaces

Mode per surface:

- Dashboard home and screeners: **Operate**. Scanability, dense tables, filters encoded in the URL.
- Token detail page: **Read** with an Operate header. Overview, tokenomics, unlock events, FAQ.
- Pricing: **Persuade**. Plan comparison only.

## Brief constraints

- Match the reference site's look, layout, and behavior as closely as possible.
- All pages, links, navigation, tables, charts, filters, and responsive layout must work. No broken states.
- Use mock data, clearly labeled `MOCK`, unless the user supplies an API key.
- No copied logo, trademarks, verbatim copy, or images. Use neutral placeholders.
- No deploy, no push, no publish without asking.

## Assumptions (ASSUMED)

- Data: mock data, labeled `MOCK` in the UI. The site's API is not called.
- No real analytics, session recording, or ad pixels in the clone.
- The login gate on the upcoming-unlocks list is reproduced with a placeholder sign-in page that only flips a local flag.

## Anti-goals

- Do not copy the reference site's copy text, FAQ answers, research articles, or any token logos or images.
- Do not embed third-party trackers.
