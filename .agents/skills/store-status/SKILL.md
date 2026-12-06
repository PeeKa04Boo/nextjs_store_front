---
name: store-status
description: Public store open/closed banner — GET /store/status, polling UI, domain mapping. Use when working on store status, isOpen, StoreStatusBanner, or getStoreStatus.
---

## Context

Single-store public status from `peekastore_api`.  
`GET /store/status` — no auth.  
v1 refresh = **poll every 30s** in `StoreStatusBanner` (client). No public SSE yet; listener upgrade is backlog in `docs/PROJECT_STATUS.md`.  
`PUT /store/status` is staff-only — never call from this app.

**UI:** Green **OPEN** / red **CLOSED** full-width banner; optional `message`. Quiet on first load; error strip if first fetch fails.

## Key Files

- `features/store-status/types.ts` — domain `StoreStatus`
- `features/store-status/api.ts` — `getStoreStatus` (fetch + snake_case → camelCase)
- `features/store-status/components/store-status-banner.tsx` — client poll UI
- `lib/config/env.ts` — `getApiBaseUrl()` / `NEXT_PUBLIC_API_BASE_URL`
- `docs/references/API_REFERENCE.md` — Store status contract
- Tests: `api.test.ts`, `components/store-status-banner.test.tsx`

## Rules

- Read types + API reference before changing fields or JSON mapping
- Do not hardcode API hosts — use `getApiBaseUrl()`
- Do not add JWT or call `PUT /store/status`
- Keep poll interval cleanup on unmount
- Future SSE must wait for a shipped public stream in the API copy

## Tests

```bash
npx vitest run features/store-status
```

Covers Data mapping / error paths and banner OPEN/CLOSED/error/loading/unmount cleanup.
