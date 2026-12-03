# Project Structure

This document maps the `store_front` project's directories and their intended purpose.
Files and folders marked with `[planned]` do not exist yet and will be created as features are built.

Architecture roles (Presentation / Domain / Data) are defined in `docs/CODING_STANDARDS.md`.

---

```
store_front/
│
├── .agents/
│   ├── AGENTS.md                          # Project context for agents (behavior = Cursor User Rules)
│   └── skills/                            # [planned] add per feature when built
│       ├── store-status/SKILL.md          # [planned]
│       ├── products/SKILL.md              # [planned]
│       ├── cart/SKILL.md                  # [planned]
│       └── testing/SKILL.md               # [planned] when test runner exists
│
├── docs/                                  # Project documentation
│   ├── PROJECT_CONTEXT.md                 # Business domain & architectural decisions
│   ├── PROJECT_STATUS.md                  # Current state & next steps (AI session memory)
│   ├── PROJECT_STRUCTURE.md               # This file
│   ├── CODING_STANDARDS.md                # Mandatory code conventions
│   └── references/
│       └── API_REFERENCE.md               # Storefront API copy (canonical lives in peekastore_api)
│
├── app/                                   # Presentation — App Router (routes only + thin pages)
│   ├── globals.css                        # Global styles / Tailwind entry
│   ├── layout.tsx                         # Root layout
│   ├── page.tsx                           # Home (currently default starter — replace with storefront shell)
│   ├── cart/
│   │   └── page.tsx                       # [planned] Cart route
│   ├── checkout/
│   │   └── page.tsx                       # [planned] Checkout route
│   ├── order-success/
│   │   └── page.tsx                       # [planned]
│   ├── contact/
│   │   └── page.tsx                       # [planned] Legal / contact
│   ├── terms/
│   │   └── page.tsx                       # [planned]
│   ├── privacy/
│   │   └── page.tsx                       # [planned]
│   └── refund/
│       └── page.tsx                       # [planned]
│
├── components/                            # [planned] Shared presentation (reusable UI)
│   ├── store-status-banner.tsx            # [planned] Client or composed banner (polling)
│   ├── legal-footer.tsx                   # [planned]
│   └── ...                                # Prefer feature-named files; split when large
│
├── lib/                                   # Shared Domain + Data + config (not routable)
│   ├── config/
│   │   └── env.ts                         # [planned] API base URL from env
│   ├── api/                               # Shared Data helpers (HTTP)
│   │   ├── client.ts                      # [planned] fetch wrapper + base URL
│   │   └── errors.ts                      # [planned] shared failure / non-OK parsing
│   ├── types/                             # [planned] shared domain types (if cross-feature)
│   └── utils/
│       ├── money.ts                       # [planned] PHP formatting / safe money helpers
│       └── datetime.ts                    # [planned] Philippine Time (UTC+8) formatting
│
├── features/                              # [planned] Feature modules (Domain + Data + feature UI)
│   ├── store-status/
│   │   ├── types.ts                       # [planned] domain type(s)
│   │   ├── api.ts                         # [planned] getStoreStatus → domain
│   │   └── components/                    # [planned] feature-only UI (optional if under components/)
│   ├── products/
│   │   ├── types.ts                       # [planned]
│   │   ├── api.ts                         # [planned] public menu fetch
│   │   ├── search.ts                      # [planned] pure client search helper
│   │   └── components/                    # [planned]
│   ├── cart/
│   │   ├── types.ts                       # [planned]
│   │   ├── cart-context.tsx               # [planned] client state (guest cart)
│   │   └── components/                    # [planned]
│   ├── availability/
│   │   ├── types.ts                       # [planned]
│   │   └── api.ts                         # [planned]
│   ├── orders/
│   │   ├── types.ts                       # [planned]
│   │   └── api.ts                         # [planned] place guest order, etc.
│   ├── feedback/
│   │   ├── types.ts                       # [planned]
│   │   └── api.ts                         # [planned]
│   └── legal/
│       └── ...                            # [planned] static content helpers if needed
│
├── public/                                # Static assets served as-is
│   └── ...                                # Branding / fee images later
│
├── AGENTS.md                              # Next.js framework agent blurb (auto from next dev)
├── .env.local                             # [planned] local only (gitignored)
├── .env.example                           # [planned] committed template for API base URL
├── .gitignore
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

---

### Key Principles

- **`app/` = routes:** Thin `page.tsx` / `layout.tsx` files. Prefer importing from `components/` or `features/`.
- **`lib/` = shared infrastructure:** Env, HTTP client helpers, shared utils — not feature UI.
- **`features/` = feature isolation:** Each feature owns its domain types + Data (`api.ts`) + optional feature components.
- **Presentation / Domain / Data:** Same roles as Flutter Clean Architecture; folders follow Next.js App Router, not `data/domain/presentation/bloc`.
- **Private folders:** If colocating non-routes under `app/`, prefix with `_` (e.g. `app/_components`) so they are not routable — preferred default is still `components/` + `features/` outside `app/`.
- **No `pages/` router** and **no staff/auth modules** in this project.
- **Update this file** when creating new top-level or feature folders.
