# store_front — Agent Rules

> **Note:** Behavior rules (Driver/Navigator, stop & wait, no git from the agent, etc.) live in Cursor **User Rules** (Customize → Rules). This file is project context only.
>
> Root `AGENTS.md` is Next.js framework guidance from `next dev` — do **not** treat it as this app’s project rules. Project context lives here under `.agents/`.
>
> Other workspace roots (`flutter_peekastore`, `flutter_store_front`, API repo) are reference only — do **not** treat their `.agents/` as this app’s live rules.

## Project Identity

- **What it is:** Customer-facing public storefront (PeeKaShop / PeeKaStore) for a sari-sari store — browse menu, cart, guest checkout. **No staff login.**
- **Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4
- **Backend:** `peekastore_api` (FastAPI, async, PostgreSQL) — edit only in the WSL Cursor window
- **Dev API URL:** `http://localhost:8001`
- **Prod API:** `https://api.peekastore.com` — storefront-facing hostname on the **same** API container as admin. Flutter admin stays on `store-api.peekahub.net` (do not use from Next.js).
- **Reference apps:**
  - `flutter_store_front` at `D:/Coding/Flutter/Projects/flutter_store_front` — feature/UX parity source (legacy Flutter Web storefront)
  - `flutter_peekastore` at `D:/Coding/Flutter/Projects/flutter_peekastore` — docs / `.agents` / workflow patterns
- **Platform:** Web (browser). Local default origin `http://localhost:3000` (CORS must allow it on **dev** API).
- **Prod site:** `https://peekastore.com` / `https://www.peekastore.com` (Cloudflare Pages static export)

## Feature Map

| Feature | Status |
|---|---|
| docs / project scaffolding | ✅ Core docs set (CONTEXT, STANDARDS, STATUS, STRUCTURE, API copy, AGENTS) |
| store status | ✅ Banner + poll 30s + tests; API `GET /store/status` |
| products / menu | ✅ List + OOS + Add + tests; API `GET /store/products` |
| cart | ✅ Guest cart (localStorage ids+qty, merge on reopen, `/cart`) |
| availability | ✅ `POST /store/availability` client + checkout flags + tests |
| checkout / orders | Checkout check UI ✅; place guest order 🔲 waiting on API |
| payment QR | 🔲 Planned — waiting on API |
| gcash fees (public) | 🔲 Planned — optional |
| feedback | 🔲 Planned — optional |
| legal (contact / terms / privacy / refund) | 🔲 Planned (static pages; parity with Flutter storefront) |

## API Contract

- **Canonical (storefront section):** `peekastore_api` repo — storefront public endpoints; update the API first
- **Next.js copy:** `docs/references/API_REFERENCE.md` — copy from API after a slice
- Do **not** invent a frontend-only contract; keep the copy in sync with the API doc
- Do **not** call staff/admin endpoints or send JWT from this app — public endpoints only
- Implement frontend calls only for endpoints marked shipped in the API copy (planned stubs = wait)

## Key Docs (read when needed — do not paste into chat)

- `docs/PROJECT_STATUS.md` — session memory: what’s built, what’s next ✅
- `docs/references/API_REFERENCE.md` — HTTP contract copy (see above) ✅
- `docs/CODING_STANDARDS.md` — mandatory Next.js conventions ✅
- `docs/PROJECT_STRUCTURE.md` — directory map ✅
- `docs/PROJECT_CONTEXT.md` — domain / “why” overview ✅
- `README.md` — human setup notes
- `.agents/skills/` — on-demand feature skills; add + read when working that feature

## Architecture Snapshot

Layered / feature-oriented layout **adapted for Next.js App Router** — same separation ideas as Flutter Clean Architecture (UI vs domain vs HTTP), **not** a 1:1 clone of `data/domain/presentation/bloc`. Details: `docs/CODING_STANDARDS.md`.

- **Presentation:** `app/` + components (Server Components by default; `"use client"` only when needed)
- **Domain:** plain TS types + pure helpers (no React / no `fetch`)
- **Data:** `lib/api/` or feature `api/` — HTTP + JSON → domain types
- Guest cart = client state + `localStorage` ids+qty (approach B; merge with menu on reopen); API base URL via env; public endpoints only
- Folder tree: maintain in `docs/PROJECT_STRUCTURE.md` when created

## Gotchas (cross-cutting)

- **Public only:** Never add staff JWT, login, or admin routes to this storefront.
- **Hostnames:** Storefront prod base = `api.peekastore.com`. Admin hostname `store-api.peekahub.net` is the same container — do not call it from Next.js. Configure via env, not scattered literals.
- **CORS:** Browser calls need the page origin on the API `CORS_ORIGINS` list. Prod allows peekastore.com; local Next.js uses localhost API (do not add localhost to prod CORS).
- **API readiness:** Menu, store status, and check availability are shipped. Place guest order, payment QR, fees, feedback are **not** — do not invent paths/schemas.
- **Store status:** v1 poll (e.g. 30–60s); no public SSE yet. Future upgrade to listener when API ships a stream — see `docs/PROJECT_STATUS.md` backlog. `PUT /store/status` is admin-only — not for this app.
- **Reference Flutter carefully:** `flutter_store_front` used the older `api.peekahub.net` / `/business/...` shapes. This app follows **`peekastore_api`** storefront paths in `docs/references/API_REFERENCE.md`.
- **Do not edit `peekastore_api` from this Windows Next.js workspace.**

## Shell & Environment

- Package manager / scripts: from project root — `npm run dev`, `npm run build`, `npm run lint`, `npm test`
- Project path: `D:/Coding/NextJS/store_front` (PowerShell or Git Bash as preferred locally)
- **Config:** `NEXT_PUBLIC_API_BASE_URL` via `.env.local` / `.env.example` → `lib/config/env.ts` (`getApiBaseUrl`)
- Before inventing a UX flow, check `flutter_store_front`
- Before inventing a docs/agent workflow, check `flutter_peekastore`

## Test Exception

- Agent may write tests when you ask, or when you start that work
- Everything else follows Driver/Navigator (User Rules)

## Running Tests

- Smoke the real dev API before unit tests. Details: `.agents/skills/testing/SKILL.md`
- Print the Vitest command. Do not run it unless the Driver asks.
- From project root: `npm test` (or `npm run test:watch`)
- Feature slice: `npx vitest run features/store-status` or `features/products` or `features/cart` or `features/availability`
- Exit code 0 = all passed; see `docs/PROJECT_STATUS.md` for suite notes
- Skills: testing, store-status, products, cart, availability under `.agents/skills/`
