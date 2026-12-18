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
│   └── skills/
│       ├── store-status/SKILL.md
│       ├── testing/SKILL.md
│       ├── products/SKILL.md
│       ├── cart/SKILL.md
│       └── availability/SKILL.md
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
│   ├── page.tsx                           # Home — status banner + product menu + CartLink
│   ├── cart/
│   │   └── page.tsx                       # Cart route
│   ├── checkout/
│   │   └── page.tsx                       # Checkout route (availability review)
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
│   ├── legal-footer.tsx                   # [planned]
│   └── ...                                # Prefer feature-named files; split when large
│                                          # (status banner + product list live under features/)
│
├── lib/                                   # Shared Domain + Data + config (not routable)
│   ├── config/
│   │   └── env.ts                         # API base URL from env
│   ├── api/                               # [planned] Shared Data helpers (HTTP)
│   │   ├── client.ts                      # [planned] fetch wrapper + base URL
│   │   └── errors.ts                      # [planned] shared failure / non-OK parsing
│   ├── types/                             # [planned] shared domain types (if cross-feature)
│   └── utils/
│       ├── money.ts                       # [planned] shared PHP helpers (cart uses features/cart/money.ts for now)
│       └── datetime.ts                    # [planned] Philippine Time (UTC+8) formatting
│
├── features/                              # Feature modules (Domain + Data + feature UI)
│   ├── store-status/
│   │   ├── types.ts                       # domain StoreStatus
│   │   ├── api.ts                         # getStoreStatus → domain
│   │   ├── api.test.ts
│   │   └── components/
│   │       ├── store-status-banner.tsx    # client poll banner
│   │       └── store-status-banner.test.tsx
│   ├── products/
│   │   ├── types.ts                       # domain StoreProduct
│   │   ├── api.ts                         # getStoreProducts, productImageUrl
│   │   ├── api.test.ts
│   │   ├── search.ts                      # [planned] pure client search helper
│   │   └── components/
│   │       ├── product-list.tsx           # client menu grid
│   │       └── product-list.test.tsx
│   ├── cart/
│   │   ├── types.ts                       # StoredCartItem, CartLine
│   │   ├── storage.ts                     # localStorage read/write
│   │   ├── merge.ts                       # merge stored ids with live menu
│   │   ├── merge.test.ts
│   │   ├── money.ts                       # centavos helpers for line/total display
│   │   ├── money.test.ts
│   │   ├── cart-context.tsx               # CartProvider, useCart
│   │   └── components/
│   │       ├── cart-link.tsx              # nav badge → /cart
│   │       └── cart-page-view.tsx         # cart lines UI + link to /checkout
│   ├── availability/
│   │   ├── types.ts                       # domain AvailabilityLine / status
│   │   ├── api.ts                         # checkAvailability → domain
│   │   ├── api.test.ts
│   │   ├── messages.ts                    # status copy + allLinesAvailable
│   │   └── messages.test.ts
│   ├── checkout/
│   │   └── components/
│   │       └── checkout-page-view.tsx     # client check + line flags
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
├── .env.local                             # local only (gitignored)
├── .env.example                           # committed template for API base URL
├── vitest.config.ts
├── vitest.setup.ts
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
