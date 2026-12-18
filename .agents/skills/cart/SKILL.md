---
name: cart
description: Guest cart — localStorage ids+qty, merge with GET /store/products on reopen, CartProvider, Add button, /cart page. Use when working on cart, CartLine, StoredCartItem, useCart, or CartPageView.
---

## Context

Guest cart for the public storefront. **No login. No cart API.**

**Approach B:** Persist only `{ productId, quantity }[]` in `localStorage` (`peekastore_cart`). On `CartProvider` mount: read storage → `getStoreProducts()` → `mergeCartWithProducts` → drop missing ids. Add / qty / remove update memory + storage only (no menu fetch per edit).

**UI:** Add on `ProductList` (disabled when OOS); `CartLink` badge; `/cart` via `app/cart/page.tsx` + `CartPageView` (qty, remove, totals, **Continue to checkout**). Stock check lives on `/checkout` — cart does not call availability. Guest order API is not shipped.

**Money:** `features/cart/money.ts` — integer centavos for line/total display (`priceToCentavos`, `formatPhpFromCentavos`).

## Key Files

- `features/cart/types.ts` — `StoredCartItem`, `CartLine`
- `features/cart/storage.ts` — `readStoredCart` / `writeStoredCart`
- `features/cart/merge.ts` — `mergeCartWithProducts`, `toStoredCartItems`
- `features/cart/money.ts` — PHP centavos helpers
- `features/cart/cart-context.tsx` — `CartProvider`, `useCart`
- `features/cart/components/cart-link.tsx`
- `features/cart/components/cart-page-view.tsx`
- `app/cart/page.tsx` — route (must live under `app/`, not `features/`)
- `app/layout.tsx` — wraps tree with `CartProvider`
- Tests: `merge.test.ts`, `money.test.ts`; product list mocks `useCart`

## Rules

- Do not persist price/name as source of truth — merge from live menu on reopen
- Do not call staff routes
- Availability uses shipped `POST /store/availability` from checkout only (see availability skill) — do not invent other checkout endpoints
- Place guest order is still not shipped — do not invent that client
- Routes belong under `app/`; feature UI under `features/cart/`
- OOS: cannot add; cannot increase qty on cart for OOS lines; remove still allowed
- Smoke browser cart before unit tests for this slice (see testing skill)

## Tests

```bash
npx vitest run features/cart features/products
```

Covers merge drop-missing / round-trip storage shape and money helpers; product list Add / Unavailable with mocked cart.
