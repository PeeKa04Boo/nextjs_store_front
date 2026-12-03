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

- Next.js scaffold (`create-next-app` style) — default starter `app/page.tsx` still in place ✅
- `.agents/AGENTS.md` — project identity, feature map, API rules, architecture snapshot ✅
- `docs/PROJECT_CONTEXT.md` — domain / why / hosts / guest rules ✅
- `docs/CODING_STANDARDS.md` — mandatory Next.js layering + App Router rules ✅
- `docs/PROJECT_STATUS.md` — this file ✅
- `docs/PROJECT_STRUCTURE.md` — directory map (`app/` / `lib/` / `features/` + `[planned]`) ✅
- `docs/references/API_REFERENCE.md` — storefront API **copy** (canonical in `peekastore_api`) ✅
  - Shipped in copy: `GET /store/status` (public; poll; no SSE)
  - Planned stubs: menu, availability, guest order, payment QR, public GCash fees, feedback
- **No storefront feature UI or `lib/api` yet** — still default Next.js landing page

---

## Session Notes (Docs bootstrap — 2026-12-03)

- Goal: rebuild legacy Flutter Web storefront as Next.js against `peekastore_api` (not old `api.peekahub.net` / `/business/...`).
- Created `.agents/AGENTS.md`, `PROJECT_CONTEXT`, `CODING_STANDARDS`, this `PROJECT_STATUS`.
- Architecture decision: keep Flutter Clean Arch **roles**; do **not** clone BLoC/get_it folder tree. Teach feature data-flow when first UI feature starts.
- API hostname: prod may use `store-api.peekahub.net` early; planned customer-facing `api.peekastore.com` (same API). Documented in API copy + CONTEXT.
- No feature skills under `.agents/skills/` yet — add per feature when built.
- Core docs set complete; first code slice still pending.

---

## Immediate Next Steps

1. **Core config** — `.env.example` + API base URL helper in `lib/config` (pick `NEXT_PUBLIC_*` vs server-only when implementing first fetch).
2. **First feature: Store status** — `features/store-status` Data + domain type + banner UI; poll 30–60s; respect `is_open` for later checkout gating.
3. **Wait on API** for public menu / availability / guest orders before implementing those clients.
4. **Replace** default `app/page.tsx` starter with real storefront shell when first feature lands.
5. **Add** `.agents/skills/store-status/SKILL.md` when that feature is built.

---

## Planned Features (not started)

| Feature | Notes |
|---------|--------|
| store status UI | API ready |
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

- Default Next.js marketing starter page still present — remove when shell exists.
- No `.env.example` yet.
- No test runner yet — document in STANDARDS / AGENTS when added.
- Root `AGENTS.md` is Next.js framework auto-text; project rules are under `.agents/` only.
- Feature skills not created yet.
