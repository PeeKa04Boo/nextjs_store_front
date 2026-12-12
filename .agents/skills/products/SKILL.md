---
name: products
description: Public storefront menu — GET /store/products, domain mapping, ProductList UI. Use when working on products, StoreProduct, getStoreProducts, productImageUrl, or ProductList.
---

## Context

Public customer menu from `peekastore_api`.  
`GET /store/products` — no auth. Active products only. Stock is `is_out_of_stock` only — never `remaining_qty`, `average_cost`, or staff fields.  
Staff `GET /products/` (JWT) is Flutter/admin only — never call from this app.

**UI:** Client `ProductList` on `app/page.tsx` — name, `₱` + `currentPrice` string, image via `{base}/{image_path}`, **OUT OF STOCK** overlay from `isOutOfStock`. Empty catalog → empty message. No cart / add button in v1.

**Images:** Plain `<img>` (static Cloudflare export has no Next.js image optimizer). Helper: `productImageUrl`.

## Key Files

- `features/products/types.ts` — domain `StoreProduct`
- `features/products/api.ts` — `getStoreProducts`, `productImageUrl`
- `features/products/components/product-list.tsx` — client list UI
- `lib/config/env.ts` — `getApiBaseUrl()` / `NEXT_PUBLIC_API_BASE_URL`
- `docs/references/API_REFERENCE.md` — Public Menu contract
- Tests: `api.test.ts`, `components/product-list.test.tsx`

## Rules

- Read types + API reference before changing fields or JSON mapping
- Do not hardcode API hosts — use `getApiBaseUrl()`
- Do not add JWT or call staff `GET /products/`
- Keep `currentPrice` as a string (API decimal); do not parse to float for display
- Show OOS from `isOutOfStock` only — never expect stock qty
- Smoke `http://localhost:8001/store/products` before unit tests (see testing skill)

## Tests

```bash
npx vitest run features/products
```

Covers Data mapping / empty list / errors and list name/price/image/OOS/loading/empty/error.
