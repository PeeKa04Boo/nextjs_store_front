# API Reference: Storefront (Customer Web App)

> **Audience:** Next.js public storefront only.  
> **Copy this file** into the frontend repo as the contract for browser calls.  
> Staff/admin endpoints live in `docs/API_REFERENCE.md` — do **not** call those from the storefront.

Base URL:
- **Dev (Next.js on this machine):** `http://localhost:8001`
- **Prod (now):** `https://store-api.peekahub.net` — same backend as Flutter admin; OK for early storefront work
- **Prod (planned):** `https://api.peekastore.com` — public hostname for storefront-only calls so customer browsers do not show `peekahub.net` in network traffic

> **Future cutover:** `api.peekastore.com` will be a Cloudflare public hostname pointing at the **same** `peekastore_api` container (not a second API). After it exists, set the Next.js prod base URL to `https://api.peekastore.com` and keep Flutter on `https://store-api.peekahub.net`. Paths and JSON stay identical.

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

**Future (backlog):** Optional public SSE (or similar) status stream so the storefront can replace polling with a listener when worth it. Until shipped here with a real path/schema, clients must keep polling. See `docs/PROJECT_STATUS.md` Technical Debt.

**Not for storefront:** `PUT /store/status` requires a staff Bearer token (Flutter / admin tools only).

---

## 2. Planned (not built yet)

Do not implement frontend calls against these until the API ships and this section is updated with real paths and schemas.

| Feature | Intent (from old storefront) |
|---------|------------------------------|
| Public menu | Slim product list (no stock qty / WAC / admin fields); OOS flag only |
| Check availability | Pre-checkout qty check |
| Place guest order | Customer name / phone / payment method / line items |
| Payment QR | Serve Maya (or similar) QR image with no-cache headers |
| Public GCash fees | Optional fee bands for customers |
| Feedback | Optional suggestion form |

---

## Changelog

| Date | Change |
|------|--------|
| 2026-11-27 | Initial doc: `GET /store/status` + CORS notes + planned stubs |
| 2026-11-27 | Noted planned prod hostname `api.peekastore.com` (same API; storefront-facing) |
