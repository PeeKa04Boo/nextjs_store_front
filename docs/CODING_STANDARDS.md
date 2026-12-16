# Coding Standards & Rules

> **AI INSTRUCTIONS:**
> This file defines the **MANDATORY** coding standards for this Next.js storefront.
> When you encounter this file:
> 1. **READ** the existing codebase to identify the established patterns.
> 2. **ENFORCE** these rules strictly. Reject any request that violates them unless explicitly overridden.
> 3. Before using unfamiliar Next.js APIs, check `node_modules/next/dist/docs/` (this Next.js version may differ from training data). Root `AGENTS.md` is framework guidance only; project rules live in `.agents/AGENTS.md` and this file.

---

## 1. Architectural Patterns (Clean Architecture ideas + App Router)

Same **separation of concerns** as the Flutter apps (UI vs domain vs HTTP). **Not** a 1:1 clone of `data/domain/presentation/bloc` + get_it.

### Layer Separation

| Layer | Responsibility | Typical location |
|-------|----------------|------------------|
| **Presentation** | Routes, layouts, React components, client interaction | `app/` (pages/layouts), `components/` or feature UI folders |
| **Domain** | App types and pure helpers (no React, no `fetch`, no env I/O) | `lib/` or `features/<name>/` types & pure functions |
| **Data** | Talk to `peekastore_api`, parse JSON, return domain types | `lib/api/` or `features/<name>/api/` |

**Dependency direction:** Presentation → Domain ← Data.  
Presentation and Data both may use Domain types. Domain must **not** import React or Next.js APIs. Presentation should **not** embed raw URL strings or ad-hoc JSON parsing — call Data functions instead.

### App Router rules
- Use the **App Router** only (`app/`). Do not add the Pages Router (`pages/`).
- Route files stay **thin**: compose UI and call Data/domain helpers; avoid large business logic in `page.tsx`.
- Prefer **Server Components** by default (no `"use client"`).
- Add `"use client"` **only** when you need: state, effects, browser APIs (`localStorage`, `window`), event handlers, or client-only libraries.
- Push client boundaries **down** (small interactive leaves) so parents can stay Server Components when possible.

### State management
- **Server/public data** (menu, initial store status): fetch in Server Components or shared Data functions; pass props into UI.
- **Guest cart / interactive UI:** Client Component state. Prefer React Context (or a small dedicated store later) once cart exists — do not invent a global store before the cart feature.
- **Do not** port Flutter BLoC/get_it patterns unless there is a clear need; document any new state library in this file first.

### Feature organization
- Prefer **feature-oriented** modules as features land (e.g. store status, products, cart).
- Shared cross-feature code goes under `lib/` (config, api client helpers, formatters).
- Exact tree is maintained in `docs/PROJECT_STRUCTURE.md` (update that file when folders are created).

---

## 2. Data & Networking

### API access
- All HTTP to the backend goes through **Data** modules (named functions like `getStoreStatus`).
- Centralize **base URL** reading in one config helper (see Environment). Components must not hardcode `localhost`, `store-api.peekahub.net`, or `api.peekastore.com`.
- Follow `docs/references/API_REFERENCE.md` only. Do **not** invent paths or JSON shapes. Do **not** call staff/admin endpoints.
- **No JWT / no Bearer tokens** in this app. Storefront endpoints are public.
- Map API JSON → **domain types** inside Data. Handle nulls/optional fields there so UI can rely on clear types.
- Prefer `fetch` (native) unless the team later standardizes on another client — document the change here if so.

### Errors
- Parse non-OK responses into a small shared error/failure shape (to be introduced with the first real API feature).
- Do not swallow errors silently in UI; show a simple user-facing message.

### Money & time
- **Currency:** PHP. Cart line/totals use **integer centavos** via `features/cart/money.ts` (`priceToCentavos`, `formatPhpFromCentavos`). Do not use raw floating math for money. Lift to `lib/utils/money.ts` if another feature needs the same helpers.
- **Timezone:** Customer-facing times use Philippine Time (UTC+8) via a shared helper when formatting API datetimes.

---

## 3. Domain

- Domain types are plain TypeScript (`type` / `interface`) or small classes **without** React.
- Keep pure helpers in domain (e.g. display name formatting, cart line totals) testable without rendering.
- Do not put `"use client"` or JSX in domain files.

---

## 4. Presentation (React / Next.js)

### Components
- If a component file is getting hard to scan, split into smaller components.
- Name components with **PascalCase**; files that export a component: `PascalCase.tsx` or match the route convention (`page.tsx`, `layout.tsx`).
- Colocate route-only UI near the route when it helps; move reusable UI to shared `components/`.

### Styling
- Use **Tailwind CSS** (project already on v4). Prefer existing design tokens/CSS variables once defined in `globals.css`.
- Do not introduce a second CSS framework without updating this file.

### Navigation
- Use Next.js `Link` / `useRouter` from `next/navigation` (App Router). Do not use the old `pages` router APIs.

### Images
- Prefer `next/image` for remote/product images once domains are configured in `next.config`.

---

## 5. Environment & Config

- Local secrets/config: `.env.local` (gitignored). Commit an `.env.example` when env vars are introduced.
- API base URL: use an env var (preferred name: `NEXT_PUBLIC_API_BASE_URL` if the browser must call the API directly; use a server-only name if fetches stay server-side only). Pick one approach per feature and keep it consistent.
- **Dev default target:** `http://localhost:8001`
- **Prod:** `https://api.peekastore.com` (same API container as admin; storefront hostname only)
- Never commit real secrets. This storefront should not need staff credentials at all.

---

## 6. Naming Conventions

- **Files (general):** `kebab-case.ts` / `kebab-case.tsx` for utilities and non-route modules; Next.js **route conventions** keep special names (`page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `route.ts`).
- **Components / classes / types:** `PascalCase`
- **Functions / variables:** `camelCase`
- **Constants:** `UPPER_SNAKE_CASE` or a project `SCREAMING_SNAKE` for true constants
- **Feature folders:** `kebab-case` (e.g. `store-status`)

---

## 7. TypeScript

- `strict` TypeScript; avoid `any`. Use `unknown` + narrowing when parsing external JSON.
- Prefer explicit return types on exported Data/domain functions.
- Do not disable eslint rules project-wide to bypass architecture.

---

## 8. File Size Rules

- Flag files approaching **300** lines before adding more code.
- **300** = soft warning. **500** = hard limit — must split before adding more.

---

## 9. Documentation & Agents

- After a feature slice: update `PROJECT_STATUS.md`, `.agents/AGENTS.md` feature map, and add/update `.agents/skills/<feature>/SKILL.md` when the feature exists.
- After a backend storefront API change: sync `docs/references/API_REFERENCE.md` from the API canonical doc — do not invent a frontend-only contract.
- Behavior rules (Driver/Navigator, no git from agent, etc.) live in Cursor **User Rules**, not in this file.

---

## 10. Testing

- **Runner:** Vitest 3 + jsdom + Testing Library (`@testing-library/react`, `@testing-library/jest-dom`).
- **Commands:** `npm test` (CI / one-shot), `npm run test:watch` (local loop).
- **Config:** `vitest.config.ts` (alias `@` → project root), `vitest.setup.ts`.
- **Layout:** Colocate `*.test.ts` / `*.test.tsx` next to the code under test (e.g. `features/store-status/api.test.ts`).
- **Order:** smoke the real dev API (`http://localhost:8001` + the path in `docs/references/API_REFERENCE.md`) and check the live JSON before unit tests. Unit tests stay mocked.
- Prefer Data-layer tests (mock `fetch`) and pure helpers first; then component tests with mocked Data modules.
- Print the Vitest command for the Driver to run. Do not run it unless the Driver asks.
- Agent may write tests when the Driver asks (same exception as Flutter projects).
- See `.agents/skills/testing/SKILL.md` for conventions.
