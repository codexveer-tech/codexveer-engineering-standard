# Codexveer React + Vite starter

A clean, production-oriented React + Vite + TypeScript scaffold. The mandatory architecture is defined by [ADR-0002](../../03-architecture-decisions/0002-frontend-architecture.md) and the [Architecture Guide](../../01-cookbooks/frontend/react-vite/Production-Ready%20React%20%2B%20Vite%20%2B%20TypeScript%20Architecture%20Guide.md). The companion guide is educational only.

## Stack

React 19, Vite 8, strict TypeScript, pnpm, TanStack Router (file-based), TanStack Query, ky 2, Zod, React Hook Form, Tailwind CSS 4, shadcn/ui-style components on Radix primitives, Vitest, Testing Library, MSW and Playwright.

Zustand, Sentry, i18next, Storybook, Terser, vite-plugin-inspect and vite-plugin-checker are not installed.

## Requirements and setup

Use Node.js 22.12 or newer and pnpm 10.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

## Verification

```bash
pnpm tsc -b
pnpm format:check
pnpm lint
pnpm test
pnpm build
pnpm analyze
pnpm exec playwright test
pnpm test:fullstack   # against the real backend; needs PostgreSQL and DATABASE_URL
```

The test command explicitly enables V8 coverage and enforces a 70% statement threshold. Playwright uses Chromium and serves the app through Vite.

## Environment and authentication

Copy `.env.example` to your local environment file and set:

```dotenv
VITE_API_URL=http://localhost:4000/api/v1/
VITE_AUTH_MODE=cookie
```

`VITE_AUTH_MODE` accepts `cookie` (default) or `bearer`. Exactly one transport path is active at a time.

| Endpoint                        | Cookie mode (default)                          | Bearer mode                           |
| ------------------------------- | ---------------------------------------------- | ------------------------------------- |
| `GET /auth/csrf` (before login) | `204 No Content`, sets the `csrf_token` cookie | Not needed                            |
| `POST /auth/login`              | `{ user }` plus HttpOnly session cookies       | `{ user, accessToken, refreshToken }` |
| `GET /auth/me`                  | `{ user }`                                     | `{ user }`                            |
| `POST /auth/refresh`            | `204 No Content`, rotated cookies              | `{ accessToken, refreshToken }`       |
| `POST /auth/logout`             | `204 No Content`, cookies cleared              | `204 No Content`, tokens cleared      |

In cookie mode the backend must issue a JavaScript-readable, non-HttpOnly `csrf_token` cookie before the first login and refresh, and rotate it on refresh. The frontend reads it from `document.cookie` and sends `X-CSRF-Token` on state-changing requests. Session/refresh cookies remain HttpOnly. Cookie-mode refresh returns 204 and the frontend does not parse a response body. In bearer mode, the refresh token is sent in the request body and access/refresh tokens are stored by `src/lib/tokenManager.ts`.

The matching backend is the [Node + Fastify starter](../node-fastify/README.md). To use a different backend, point `VITE_API_URL` at one that follows the contract above.

## Source layout

```text
src/
  app/                 # router, query client and providers
  assets/              # application assets and styles
  components/           # shared UI and layout
  config/               # validated environment
  features/
    auth/               # login, session query and auth API
    dashboard/          # protected example screen
  hooks/                # shared React hooks
  lib/                  # ky ApiService and bearer token manager
  mocker/               # MSW request handlers
  routes/               # file-based TanStack Router routes
  testing/              # shared test setup and MSW server
  types/                # shared TypeScript types
  utils/                # generic utilities
  main.tsx
```

Tests stay beside the code they cover. Import files directly; do not add `index.ts` barrels. Features do not import one another. Routes/app compose features. There is no `src/shared/`, `src/test/` or top-level `src/pages/`.

## Deployment notes

Vite's SPA fallback serves `index.html` for deep links. Production source maps are generated as hidden `.map` files for controlled upload; do not publish them or reference them from served assets. Adapt CSP, cookie attributes, CORS, permissions, monitoring, privacy and release practices to the actual backend and hosting environment.
