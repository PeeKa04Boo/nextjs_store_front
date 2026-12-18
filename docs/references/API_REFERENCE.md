# API Reference: Storefront (Customer Web App)

> **Audience:** Next.js public storefront only.  
> **Copy this file** into the frontend repo as the contract for browser calls.  
> Staff/admin endpoints live in `docs/API_REFERENCE.md` — do **not** call those from the storefront.

Base URL:
- **Dev (Next.js on this machine):** `http://localhost:8001`
- **Prod (storefront):** `https://api.peekastore.com` — public hostname on `peekahub-services-tunnel` → same `peekastore_api` container
- **Admin / Flutter (do not use from Next.js):** `https://store-api.peekahub.net` — same backend; staff-facing hostname only

> **Same API, two hostnames:** `api.peekastore.com` and `store-api.peekahub.net` point at the same container. Paths and JSON are identical. Next.js prod should use `https://api.peekastore.com` so customer DevTools do not show `peekahub.net`.

CORS: the API allows browser origins listed in `CORS_ORIGINS` (comma-separated). Local defaults include `http://localhost:3000`. Prod should allow `https://peekastore.com` and `https://www.peekastore.com`.

Auth: endpoints in this document are **public**. Never put staff JWT tokens or login flows in the storefront.

---

## 1. Store Status (Public) — shipped

### GET /store/status

- **Auth:** None
- **Description:** Current open/closed flag for the single store. Poll this to refresh the UI when the store opens or closes.

**Response 200:**
```json
{
  "id": 1,
  "is_open": false,
  "next_open_at": null,
  "message": "Store is currently closed.",
  "updated_at": "2026-11-12T00:00:00.000000+00:00"
}
```

| Field | Type | Notes |
|-------|------|--------|
| `id` | number | Row id (single-store; ignore for UI logic) |
| `is_open` | boolean | `true` = accepting storefront activity |
| `next_open_at` | string \| null | ISO-8601 datetime when staff set a reopen hint |
| `message` | string \| null | Optional status text for customers |
| `updated_at` | string | ISO-8601 when status last changed |

**Frontend note:** Poll on an interval (e.g. every 30–60s) while the tab is open. There is no public SSE for status yet.

**Not for storefront:** `PUT /store/status` requires a staff Bearer token (Flutter / admin tools only).

---

## 2. Public Menu (Public) — shipped

### GET /store/products

- **Auth:** None
- **Description:** Active products for the customer menu. Stock is exposed only as an out-of-stock flag — never raw qty or cost.

**Response 200:** `List[StoreFrontProduct]`
```json
[
  {
    "id": 1,
    "display_name": "Lucky Me - Pancit Canton - 80g (Chilimansi)",
    "variant": "Chilimansi",
    "category": "noodles",
    "brand": "Lucky Me",
    "tags": ["instant", "savory"],
    "net_weight": 80,
    "metric_unit": "g",
    "current_price": "15.00",
    "note": "Contains MSG",
    "image_path": "static/images/products/1.webp",
    "is_out_of_stock": false
  }
]
```

| Field | Type | Notes |
|-------|------|--------|
| `id` | number | Product id (use for future cart / availability) |
| `display_name` | string | Server-composed customer-facing title |
| `variant` | string \| null | Optional variant label |
| `category` | string \| null | |
| `brand` | string \| null | |
| `tags` | string[] | May be empty |
| `net_weight` | number \| null | |
| `metric_unit` | string \| null | e.g. `g`, `ml` |
| `current_price` | string (decimal) | Selling price |
| `note` | string \| null | Optional public note (e.g. allergens) |
| `image_path` | string \| null | Relative path under API host; full URL = `{base}/{image_path}` (optional `?v=` cache-bust) |
| `is_out_of_stock` | boolean | `true` when remaining lot qty is 0 |

**Rules:**
- Only `is_active == true` products are returned (ordered by `display_name`).
- Empty catalog → `[]`.
- **Hidden from this payload:** `remaining_qty`, `average_cost`, `is_active`, raw `name`, timestamps.

**Not for storefront:** Staff `GET /products/` (JWT) — that is Flutter/admin only.

---

## 3. Check Availability (Public) — shipped

### POST /store/availability

- **Auth:** None
- **Description:** Read-only pre-checkout stock check for cart line items. Returns one status per line in request order. Does **not** reserve stock, change inventory, or check whether the store is open/closed (that belongs on place-order).

**Request:**
```json
{
  "items": [
    { "product_id": 1, "quantity": 2 },
    { "product_id": 7, "quantity": 5 }
  ]
}
```

| Field | Type | Notes |
|-------|------|--------|
| `items` | array | Required; must not be empty |
| `items[].product_id` | number | Product id from the menu |
| `items[].quantity` | number | Must be greater than zero; duplicate `product_id` values are rejected |

**Response 200:**
```json
{
  "items": [
    { "product_id": 1, "requested_quantity": 2, "status": "available" },
    { "product_id": 7, "requested_quantity": 5, "status": "insufficient_stock" }
  ]
}
```

| Field | Type | Notes |
|-------|------|--------|
| `items` | array | Same length and order as the request |
| `items[].product_id` | number | Echo of the request id |
| `items[].requested_quantity` | number | Echo of the request quantity |
| `items[].status` | string | See statuses below |

**Statuses:**

| Status | Meaning |
|--------|---------|
| `available` | Active product with enough lot qty for the requested amount |
| `insufficient_stock` | Active product with some stock, but less than requested |
| `out_of_stock` | Active product with zero remaining lot qty |
| `product_unavailable` | Product missing or inactive (UI should not distinguish) |

**Rules:**
- Unavailable lines still return **200** — problems are in each line's `status`. Only malformed input is 4xx.
- **Hidden from this payload:** `remaining_qty`, `max_available`, `average_cost`, `is_active`, raw `name`, timestamps.
- Snapshot only: stock can change between this check and place-order. Place-order must re-check stock in its own transaction.
- Does **not** check store open/closed.

**Errors (422):**
- Empty `items`
- `quantity` ≤ 0
- Duplicate `product_id` in the same request

**Ops note:** Prefer a Cloudflare rate-limit rule on this path for `api.peekastore.com` (per IP). LAN `:8001` bypasses Cloudflare.

---

## 4. Planned (not built yet)

Do not implement frontend calls against these until the API ships and this section is updated with real paths and schemas.

| Feature | Intent (from old storefront) |
|---------|------------------------------|
| Place guest order | Customer name / phone / payment method / line items. Server will reject the order when the store is closed (UI disabled buttons are not enough). Server sets prices and re-checks stock. |
| Payment QR | Serve Maya (or similar) QR image with no-cache headers |
| Public GCash fees | Optional fee bands for customers |
| Feedback | Optional suggestion form |

---

## Changelog

| Date | Change |
|------|--------|
| 2026-11-27 | Initial doc: `GET /store/status` + CORS notes + planned stubs |
| 2026-11-27 | Noted planned prod hostname `api.peekastore.com` (same API; storefront-facing) |
| 2026-12-07 | Shipped `GET /store/products` (`StoreFrontProduct` + `is_out_of_stock`); menu removed from Planned |
| 2026-12-08 | Prod hostname `https://api.peekastore.com` live on `peekahub-services-tunnel` (smoke OK); Next.js should use this base URL |
| 2026-12-17 | Shipped `POST /store/availability` (dict `{items:[…]}`; statuses include `product_unavailable`); removed from Planned |
