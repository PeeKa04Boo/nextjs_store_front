---
name: testing
description: Guidelines for Vitest + Testing Library in the Next.js storefront. Use when writing or running unit/component tests.
---

## Tooling

- **Vitest 3** + **jsdom**
- **Testing Library** (`@testing-library/react`, `@testing-library/jest-dom`)
- Path alias `@/` works in tests via `vitest.config.ts`

## Commands

```bash
npm test              # vitest run (all tests once)
npm run test:watch    # vitest watch mode
npx vitest run features/store-status   # one feature
npx vitest run features/availability   # availability slice
```

## Order

1. **Smoke the real dev API first.** Call `http://localhost:8001` plus the path in `docs/references/API_REFERENCE.md` and check the live JSON before any unit test.
2. **Then unit tests.** They stay mocked and must not call the real API.
3. **Print the Vitest command.** Do not run it unless the Driver asks.

## Conventions

- Colocate `*.test.ts` / `*.test.tsx` next to source files
- Arrange / Act / Assert; group with `describe`
- **Data layer:** mock `global.fetch`; set `process.env.NEXT_PUBLIC_API_BASE_URL` in `beforeEach`
- **Components:** `vi.mock` the feature `api` module; assert with `findByText` / `waitFor` for async UI
- Prefer testing public exports (`getStoreStatus`, components) over exporting private mappers only for tests
- Clean up: `vi.clearAllMocks`, `vi.unstubAllGlobals`, restore spies

## Do not

- Hit the real API in unit tests
- Invent endpoints or JSON shapes — use `docs/references/API_REFERENCE.md` fixtures
