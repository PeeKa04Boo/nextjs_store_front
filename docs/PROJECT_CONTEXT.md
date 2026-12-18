# Project Context & Domain Knowledge

This document provides high-level context about the business domain and key technical decisions.
It is intended to help developers (and AI assistants) understand the "why" behind the code.

**Note to AI:** Read this file at the start of a session to understand the business logic.
Update it when there are significant changes to the domain or architectural direction.

---

## 1. Business Domain

**store_front** is the **customer-facing** digital storefront for a local sari-sari store (branded PeeKaShop / PeeKaStore). Customers browse the public menu, manage a local cart, and place **guest** orders. It is **not** the staff admin app (`flutter_peekastore`).

### Built (Next.js)
- Project scaffold (Next.js 16 App Router + React 19 + TypeScript + Tailwind 4)
- Docs / agent setup (CONTEXT, STANDARDS, STATUS, STRUCTURE, API copy, `.agents/`)
- Static export → Cloudflare Pages (`peekastore.com`)
- **Store status (public UI)** — `GET /store/status` banner; **v1 poll** 30s; tests. Staff toggle (`PUT`) stays in the admin app only. **Later:** optional SSE listener — see `PROJECT_STATUS` backlog.
- **Menu / products (public UI)** — `GET /store/products` list; slim fields; OOS from `is_out_of_stock` only; Add to cart; tests.
- **Guest cart** — Client-side; persist `productId` + `quantity` in `localStorage`; on reopen merge with live menu for prices/OOS; `/cart` page; tests. Continue to checkout.
- **Availability** — `POST /store/availability` on `/checkout`; flag problem lines; gate Place order on all-available + store open. Place guest order API not shipped yet.

### API already available (more UI still planned)
1. **Store status (public)** — shipped on API + storefront banner ✅
2. **Menu / products (public)** — shipped on API + storefront list ✅
3. **Availability** — shipped on API + storefront checkout check ✅

### Planned (parity with legacy Flutter storefront + API roadmap)
4. **Checkout / orders** — Guest form (name, phone, payment method) + place order.
5. **Payment QR** — Display payment QR (e.g. Maya) when the API serves it.
6. **Public GCash fees** — Optional fee bands for customers.
7. **Feedback** — Optional suggestion form.
8. **Legal** — Contact, terms, privacy, refund pages + footer (static / content parity with Flutter storefront).
9. **Menu search/filter** — Optional local search on the public list.

### Key Business Rules
- **Guest checkout:** No customer accounts. Customer info is attached to the order only.
- **Public only:** Never use staff JWT or admin endpoints from this app.
- **Backend is source of truth:** Stock availability, order acceptance, and payment details come from the API. The frontend displays and submits; it does not invent business rules.
- **Currency:** PHP (Philippine Peso).
- **Timezone:** Philippine Time (UTC+8) for any customer-facing times.
- **Closed store:** When `is_open` is false, customers should not be able to complete ordering flows. Checkout disables Place order when closed; availability check does not replace `GET /store/status`.
- **Rebuild note:** This Next.js app replaces the legacy Flutter Web storefront (`flutter_store_front`). UX/feature intent may match that app; **HTTP paths and hosts follow `peekastore_api`**, not the old `api.peekahub.net` / `/business/...` contract.

---

## 2. Technical Context

- **Backend:** `peekastore_api` — async FastAPI microservice (Docker; edit in WSL Cursor window only)
- **This app connects to:** `peekastore_api` public storefront endpoints (NOT legacy `fastapi_peekaapi` / old storefront hosts)
- **Reference apps:**
  - `flutter_store_front` — feature and UX parity source (legacy Flutter Web)
  - `flutter_peekastore` — documentation / `.agents` / workflow patterns (staff admin; different product surface)
- **Auth:** None on the storefront. All endpoints used here are public.

### API Contract
- **Canonical (storefront section):** `peekastore_api` docs — update the API first
- **Next.js copy:** `docs/references/API_REFERENCE.md` — copy from the API after a slice
- Do **not** invent a frontend-only contract
- Staff/admin endpoints live in the API’s main reference — do **not** call them from this app

### Environment Config
- **Dev API:** `http://localhost:8001`
- **Prod API:** `https://api.peekastore.com` — Cloudflare public hostname on the **same** API container as Flutter admin. Paths and JSON stay identical. Flutter admin remains on `store-api.peekahub.net` (do not use from Next.js).
- **Local site:** `http://localhost:3000` (allowed on **dev** API `CORS_ORIGINS`; do not add localhost to prod CORS)
- **Prod site:** `https://peekastore.com` / `https://www.peekastore.com` (Cloudflare Pages)
- **Config:** `NEXT_PUBLIC_API_BASE_URL` via `.env.local` / `.env.example` → `lib/config/env.ts` (`getApiBaseUrl`). Never put staff secrets in the storefront client.

---

## 3. Architectural Patterns

- **Next.js App Router:** Routes under `app/`; prefer Server Components by default; use Client Components where interactivity requires it (cart, polling UI, forms).
- **Layered / feature-oriented:** Keep UI, domain types/rules, and HTTP access separated — same *ideas* as Flutter Clean Architecture, **not** a 1:1 copy of `data/domain/presentation/bloc` folders.
- **Standards:** Mandatory rules live in `docs/CODING_STANDARDS.md` (Presentation / Domain / Data + App Router).
- **Exact folder tree:** See `docs/PROJECT_STRUCTURE.md` (update as folders are created).
- **API access:** Centralize base URL and fetch helpers; do not scatter hardcoded hosts in components.
- **Cart:** Client-side guest cart; approach B — `localStorage` stores ids+qty only; hydrate via `GET /store/products` merge on provider mount (see `.agents/skills/cart/SKILL.md`).
- **Agent docs:** Project context in `.agents/AGENTS.md`; feature skills under `.agents/skills/` as features are built (behavior rules live in Cursor User Rules).

---

## 4. Documentation Maintenance

- Update this file after completing each major module
- Update `PROJECT_STATUS.md` at the end of every session
- After a backend storefront API slice: update the canonical API doc first, then copy into `docs/references/API_REFERENCE.md`
- Keep `.agents/AGENTS.md` feature map and skills in sync when adding features
