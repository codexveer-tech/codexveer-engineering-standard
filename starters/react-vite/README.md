# Codexveer React + Vite Starter

A small, reusable React + Vite starter aligned with the approved Codexveer frontend standard. It is intentionally an application scaffold, not a bundled backend or a full client product.

## What's included

- React 19.3 + Vite 8.4 + strict TypeScript.
- pnpm as the package manager.
- React Router Data Mode for application routing.
- nuqs 2.10 with the React Router v8 adapter for URL state.
- TanStack Query as the one remote-data cache.
- React Hook Form + Zod for form state and validation.
- Tailwind CSS 4 and Base UI primitives; Lucide icons.
- Vitest, Testing Library, MSW and Playwright.
- ESLint and Prettier.
- Feature-first task example with a public feature entry point.
- A typed `fetch` boundary with runtime schema validation.
- Loading, empty and error states, URL-backed search and a demo data adapter.

## Start locally

Requirements: Node.js 22.12 or newer; Node 26 is the current starter line. Use pnpm 10.

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

The application opens on the local URL printed by Vite.

## Verify

```bash
pnpm typecheck
pnpm lint
pnpm test:run
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

## Data and backend boundary

The task feature currently uses an in-memory demo adapter so the app runs without selecting a backend framework, database or hosting provider. This is intentional.

When a project has an approved API:
1. Replace the demo implementation in `src/features/tasks/api/tasks.ts` with feature-owned calls through `src/shared/api/http.ts`.
2. Define request and response schemas with Zod.
3. Pass cancellation signals from TanStack Query to the HTTP boundary.
4. Map API errors into loading, empty, error and permission-denied UI states.
5. Keep authorisation, business rules and persistence on the server.

The frontend starter does not make backend decisions.

## Architecture

```text
src/
  app/
    query-client.ts
    root-layout.tsx
    router.tsx
  features/
    tasks/
      api/
      components/
      model/
      pages/
      index.ts
  shared/
    api/
    ui/
  test/
  main.tsx
  index.css
```

- `app/` owns providers and route composition.
- `features/tasks/` owns task-specific schemas, API adapter, form and screen.
- `features/tasks/index.ts` is the public feature entry point.
- `shared/api/` contains transport and runtime validation helpers used across features.
- `shared/ui/` holds generic UI primitives, not product-specific components.

## State ownership in the example

- Search belongs to the URL and is stored with nuqs.
- Query results belong to TanStack Query.
- Form draft and validation belong to React Hook Form + Zod.
- Demo task data belongs to the local demo adapter.
- The search string is included in the TanStack Query key.

## Before production use

The starter has a committed `pnpm-lock.yaml`. GitHub Actions has verified the frozen dependency graph, strict typecheck, lint, unit/API-boundary tests, production build and Playwright Chromium smoke journey. Treat this as a validated starter scaffold, not as a complete client product: adapt auth, backend, CSP, permissions, telemetry, privacy, accessibility and release controls to the actual project.

### TypeScript compiler and lint compatibility

TypeScript 7.1.2 is the current compiler line, but the default typescript-eslint path still expects TypeScript 6 or older. The starter therefore uses TypeScript 6.0.2 for predictable type-aware tooling. TypeScript 7 can be evaluated separately with TypeScript 6 installed alongside it and the experimental native backend enabled; do not remove the stable compiler until the lint toolchain supports the chosen configuration. See the [typescript-eslint TypeScript 7 guide](https://typescript-eslint.io/blog/native-typescript-backends/).

Adapt authentication, authorisation, CSP, API contracts, logging, monitoring, accessibility requirements and release procedures to each actual product. Never place secrets in `.env.example`.
