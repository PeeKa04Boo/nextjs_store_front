---
name: availability
description: Public pre-checkout stock check — POST /store/availability, domain mapping, checkout line flags. Use when working on availability, checkAvailability, AvailabilityLine, or checkout stock UX.
---

## Context

Read-only pre-checkout stock check from `peekastore_api`.  
`POST /store/availability` — no auth. Does **not** reserve stock, change inventory, or check whether the store is open/closed.

Request maps cart lines to `{ items: [{ product_id, quantity }] }`.  
Response 200 still includes problem lines — inspect each `status`, not only the HTTP code.

Statuses: `available`, `insufficient_stock`, `out_of_stock`, `product_unavailable` (missing or inactive — treat the same).  
Payload never includes `remaining_qty`, `max_available`, cost, or `is_active`.  
422 only for bad input (empty items, quantity ≤ 0, duplicate `product_id`).

**UI:** `/checkout` (`app/checkout/page.tsx` + `CheckoutPageView`) calls the check on enter and again before Place order. Cart links here; cart itself does not call availability. Keep using `GET /store/status` to disable purchase UX when closed. Place guest order is **not** shipped — Place order stays a gated placeholder.

## Key Files

- `features/availability/types.ts` — domain statuses + request/response lines
- `features/availability/api.ts` — `checkAvailability` (POST + snake_case → camelCase)
- `features/availability/messages.ts` — customer copy + `allLinesAvailable`
- `features/checkout/components/checkout-page-view.tsx` — check + line flags + gated Place order
- `app/checkout/page.tsx` — route (must live under `app/`, not `features/`)
- `features/cart/components/cart-page-view.tsx` — Continue to checkout
- `docs/references/API_REFERENCE.md` — Check Availability contract
- Tests: `api.test.ts`, `messages.test.ts`

## Rules

- Read types + API reference before changing fields or JSON mapping
- Do not hardcode API hosts — use `getApiBaseUrl()`
- Do not add JWT or call staff routes
- Do not invent max qty / remaining stock from this endpoint
- HTTP 200 with a problem `status` is a stock/availability result, not a client error
- Snapshot only: stock can change before place-order; place-order must re-check on the server later
- Smoke `POST http://localhost:8001/store/availability` before unit tests (prod may lag until the API host is rebuilt)

## Tests

```bash
npx vitest run features/availability
```

Covers POST body mapping, domain mapping, mixed statuses on 200, 422 / bad shape, status copy, and `allLinesAvailable`.
