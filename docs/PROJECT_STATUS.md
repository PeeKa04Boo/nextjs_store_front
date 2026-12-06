# Project Status: store_front

> **AI INSTRUCTIONS:** Read this file at the start of every session BEFORE touching any files.

---

## Project Identity

- **What it is:** Customer-facing public storefront (PeeKaShop / PeeKaStore) — menu, cart, guest checkout. **No staff login.**
- **Backend:** `peekastore_api` (FastAPI, async, PostgreSQL)
- **Stack:** Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS 4
- **Architecture:** Clean Architecture *ideas* (Presentation / Domain / Data) adapted for App Router — see `docs/CODING_STANDARDS.md`
- **Reference apps:** `flutter_store_front` (UX/feature parity); `flutter_peekastore` (docs / `.agents` workflow)
- **Platform:** Web (`http://localhost:3000` local; planned prod `peekastore.com`)

---

## What's Built

- Next.js scaffold + docs set (CONTEXT, STANDARDS, STATUS, STRUCTURE, API copy, `.agents/AGENTS.md`) ✅
- **Config:** `.env.example`, `.env.local`, `lib/config/env.ts` (`NEXT_PUBLIC_API_BASE_URL` → `getApiBaseUrl`) ✅
- **`features/store-status/`** ✅
  - Domain: `types.ts` (`StoreStatus`)
  - Data: `api.ts` (`getStoreStatus` — fetch, validate, snake_case → camelCase)
  - UI: `components/store-status-banner.tsx` (client; poll 30s; OPEN/CLOSED + message)
  - Wired on `app/page.tsx` (minimal shell; starter page replaced)
  - Smoke-tested against live API + admin toggle (open/closed) ✅
- **Tests:** Vitest 3 + Testing Library — **9 passing** (`npm test`)
  - `features/store-status/api.test.ts` (4)
  - `features/store-status/components/store-status-banner.test.tsx` (5)
- Skills: `.agents/skills/store-status/SKILL.md`, `.agents/skills/testing/SKILL.md` ✅

---

## Session Notes (Store status + tests — 2026-12-05)

- Built store status end-to-end: env → domain → data → polling banner.
- Confirmed admin `PUT` (Flutter PeeKaStore) flips Next.js banner after poll/refresh when both use the same API.
- Chose **polling** for v1 (stability); SSE listener remains backlog until API ships a public stream.
- Added Vitest runner + store-status unit/component tests (9 green).
- Driver typed feature code earlier; agent wrote tests + docs/skills this session.

---

## Session Notes (Docs bootstrap — 2026-12-03)

- Goal: rebuild legacy Flutter Web storefront as Next.js against `peekastore_api` (not old `api.peekahub.net` / `/business/...`).
- Architecture: Clean Arch **roles**; not BLoC/get_it folder clone.
- Planned prod hostname `api.peekastore.com` (same API) documented in API copy + CONTEXT.

---

## Immediate Next Steps

1. **Wait on API** for public menu / availability / guest orders before those clients.
2. **Storefront shell polish** — branding, layout beyond minimal PeeKaShop placeholder on `app/page.tsx`.
3. **Checkout gating** — disable order flows when `isOpen === false` once checkout exists.
4. Optional: legal pages (static) while waiting on menu API.

---

## Planned Features

| Feature | Notes |
|---------|--------|
| store status UI | ✅ v1 poll 30s + tests |
| products / menu | waiting on public menu API |
| cart | client-side |
| availability | waiting on API |
| checkout / orders | waiting on API |
| payment QR | waiting on API |
| public GCash fees | optional |
| feedback | optional |
| legal pages | static; Flutter storefront parity |

---

## Technical Debt / Backlog

- Home page is a minimal placeholder under the banner — expand when menu lands.
- Root `AGENTS.md` is Next.js framework auto-text; project rules are under `.agents/` only.
- **Store status: upgrade poll → listener (SSE) later** — v1 uses interval polling (`GET /store/status`) for simplicity and flaky-network resilience. When we have time / it clearly helps the app (near-instant open/closed, many open tabs), add a **public** status stream on `peekastore_api` and switch the storefront to SSE (`EventSource`) with reconnect + a resync GET. Until that API exists, do not invent a client-only listener.
