# Project Status: store_front

> **AI INSTRUCTIONS:** Read this file at the start of every session BEFORE touching any files.

---

## Project Identity

- **What it is:** Customer-facing public storefront (PeeKaShop / PeeKaStore) — menu, cart, guest checkout. **No staff login.**
- **Backend:** `peekastore_api` (FastAPI, async, PostgreSQL)
- **Stack:** Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS 4
- **Architecture:** Clean Architecture *ideas* (Presentation / Domain / Data) adapted for App Router — see `docs/CODING_STANDARDS.md`
- **Reference apps:** `flutter_store_front` (UX/feature parity); `flutter_peekastore` (docs / `.agents` workflow)
- **Platform:** Web (`http://localhost:3000` local; prod `https://peekastore.com` / `www`)

---

## What's Built

- Next.js scaffold + docs set (CONTEXT, STANDARDS, STATUS, STRUCTURE, API copy, `.agents/AGENTS.md`) ✅
- **Config:** `.env.example`, `.env.local`, `lib/config/env.ts` (`NEXT_PUBLIC_API_BASE_URL` → `getApiBaseUrl`) ✅
- **Static export + Cloudflare Pages:** `output: "export"` → `out/`; prod site on Pages (`peekastore-nextjs`) with custom domains ✅
- **`features/store-status/`** ✅
  - Domain: `types.ts` (`StoreStatus`)
  - Data: `api.ts` (`getStoreStatus` — fetch, validate, snake_case → camelCase)
  - UI: `components/store-status-banner.tsx` (client; poll 30s; OPEN/CLOSED + message)
  - Smoke-tested against live API + admin toggle (open/closed) ✅
- **`features/products/`** ✅
  - Domain: `types.ts` (`StoreProduct`)
  - Data: `api.ts` (`getStoreProducts`, `productImageUrl`)
  - UI: `components/product-list.tsx` (client; name / price / image / OOS + Add)
  - Wired on `app/page.tsx` under the status banner
  - Smoke-tested against local `GET /store/products` + browser menu ✅
- **`features/cart/`** ✅
  - Approach B: `localStorage` ids+qty only; merge with `GET /store/products` on provider mount
  - `CartProvider` in `app/layout.tsx`; `CartLink` badge; `/cart` page
  - Money helpers: integer centavos in `money.ts`
  - Smoke-tested: add → cart UI → refresh keeps lines with live menu ✅
- **Tests:** Vitest 3 + Testing Library — **26 passing** (`npm test`)
  - store-status: 9
  - products: 9 (`api` 4 + `product-list` 5)
  - cart: 8 (`merge` 4 + `money` 4)
- Skills: store-status, products, cart, testing ✅

---

## Session Notes (Guest cart — 2026-12-14)

- Cart approach B locked: persist `{ productId, quantity }`; refresh display from menu on reopen; no API on add/qty/remove.
- Built types → storage → merge → `CartProvider` → Add on menu → `/cart` + badge.
- Route must be `app/cart/page.tsx` (not under `features/`).
- Smoke passed; unit tests for merge/money + product-list `useCart` mock.
- Checkout / availability still blocked on API.

---

## Session Notes (Public menu + Cloudflare — 2026-12-08 … 2026-12-12)

- Prod storefront API hostname: `https://api.peekastore.com` (same container as admin; Flutter stays on `store-api.peekahub.net`).
- Deployed static `out/` to Cloudflare Pages; custom domains `peekastore.com` / `www.peekastore.com`.
- CORS: prod allows peekastore.com origins; local Next.js must use `http://localhost:8001` (do not open prod CORS to localhost).
- Built public menu: domain → data → `ProductList`; OOS from `is_out_of_stock` only.
- Testing habit: smoke real dev API before unit tests; print Vitest command (Driver runs). Documented in testing skill + STANDARDS + AGENTS.

---

## Session Notes (Store status + tests — 2026-12-05)

- Built store status end-to-end: env → domain → data → polling banner.
- Confirmed admin `PUT` (Flutter PeeKaStore) flips Next.js banner after poll/refresh when both use the same API.
- Chose **polling** for v1 (stability); SSE listener remains backlog until API ships a public stream.

---

## Session Notes (Docs bootstrap — 2026-12-03)

- Goal: rebuild legacy Flutter Web storefront as Next.js against `peekastore_api` (not old `api.peekahub.net` / `/business/...`).
- Architecture: Clean Arch **roles**; not BLoC/get_it folder clone.

---

## Immediate Next Steps

1. **Redeploy** Cloudflare Pages (`NEXT_PUBLIC_API_BASE_URL=https://api.peekastore.com` → `npm run build` → upload `out/`) so prod gets menu + cart.
2. **Wait on API** for availability / guest orders / payment QR before those clients.
3. **Checkout gating** — disable order flows when `isOpen === false` once checkout exists.
4. Optional: storefront shell polish / legal pages (static).

---

## Planned Features

| Feature | Notes |
|---------|--------|
| store status UI | ✅ v1 poll 30s + tests |
| products / menu | ✅ list + OOS + Add + tests |
| cart | ✅ localStorage B + /cart + tests |
| availability | waiting on API |
| checkout / orders | waiting on API |
| payment QR | waiting on API |
| public GCash fees | optional |
| feedback | optional |
| legal pages | static; Flutter storefront parity |

---

## Technical Debt / Backlog

- Prod Pages deploy may lag local features — redeploy after each storefront slice that should go live.
- Root `AGENTS.md` is Next.js framework auto-text; project rules are under `.agents/` only.
- **Store status: upgrade poll → listener (SSE) later** — v1 uses interval polling (`GET /store/status`) for simplicity and flaky-network resilience. When we have time / it clearly helps the app (near-instant open/closed, many open tabs), add a **public** status stream on `peekastore_api` and switch the storefront to SSE (`EventSource`) with reconnect + a resync GET. Until that API exists, do not invent a client-only listener.
