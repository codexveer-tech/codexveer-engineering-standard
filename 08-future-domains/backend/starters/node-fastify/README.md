# Codexveer Node.js + Fastify Starter

**Status:** Backend ADR-0002 reference implementation · **Mode:** in-memory demo · **Not a production deployment**

This is the existing Codexveer backend starter, extended in place. It demonstrates Node.js 26, TypeScript strict mode, Fastify 5.12.10, a feature-oriented modular monolith, TypeBox route schemas, Pino, security headers, rate limiting, cookie-first authentication, bearer fallback, CSRF protection, credentialed CORS and Fastify injection tests.

## Requirements and start

Requirements: Node.js 26 LTS and pnpm 10. Use pnpm only.

```bash
corepack enable
pnpm install --frozen-lockfile
cp .env.example .env
pnpm dev
```

The server listens on `127.0.0.1:3000`. Node loads the local `.env` file through its built-in `--env-file-if-exists` option.

Local-only demo credentials are set in `.env.example`:

- Email: `demo@codexveer.dev`
- Password: `ChangeMe123!`

Change both before any shared environment. The in-memory demo user, task and session repositories reset when the process restarts.

## Verify

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

`pnpm test` runs Vitest once with V8 coverage and a 70% statement threshold. CI installs with `pnpm install --frozen-lockfile`.

## Select one auth mode

Set `AUTH_MODE=cookie` (default) or `AUTH_MODE=bearer`. Do not run the two flows simultaneously for one client configuration.

### Cookie mode

1. Call `GET /auth/csrf` to receive the JavaScript-readable `csrf_token` cookie (204; no body).
2. Send the cookie value in `X-CSRF-Token` on cookie-mode state-changing requests.
3. `POST /auth/login` accepts `{ email, password }`, returns flat `{ user }` and sets the HttpOnly `cv_session` cookie.
4. `GET /auth/me` returns flat `{ user }`.
5. `POST /auth/refresh` rotates the opaque session and CSRF cookies and returns 204 with no body.
6. `POST /auth/logout` revokes the server-side session, clears both cookies and returns 204 with no body.

### Bearer mode

1. `POST /auth/login` returns flat `{ user, accessToken, refreshToken }`.
2. Send `Authorization: Bearer <accessToken>` to protected routes and `/auth/me`.
3. `POST /auth/refresh` accepts `{ refreshToken }` and returns flat `{ accessToken }`.
4. `POST /auth/logout` revokes the server-side session and returns 204 with no body.

Both modes use opaque server-side credentials, not JWT. Access tokens expire after 15 minutes; refresh/session credentials expire after 14 days. The repository stores credential digests. Passwords use Node.js 26's asynchronous Argon2id crypto API.

## Routes

| Method | Path | Purpose |
|---|---|---|
| GET | `/auth/csrf` | Issue the cookie-mode CSRF cookie |
| POST | `/auth/login` | Create a session |
| GET | `/auth/me` | Return the authenticated user |
| POST | `/auth/refresh` | Rotate cookie session or bearer access token |
| POST | `/auth/logout` | Revoke the active session |
| GET | `/dashboard` | Protected dashboard demo |
| POST | `/dashboard/echo` | Protected JSON POST for refresh/replay integration tests |
| GET | `/openapi.json` | Minimal OpenAPI contract for the auth endpoints |
| GET | `/health/live` | Process liveness |
| GET | `/health/ready` | Readiness for this dependency-free demo |
| GET | `/api/v1/tasks` | List demo tasks |
| GET | `/api/v1/tasks/:id` | Find a task |
| POST | `/api/v1/tasks` | Create a demo task (cookie mode requires CSRF) |

The four auth endpoint success shapes are frozen and flat. Cookie refresh and logout use empty 204 responses. Errors use direct `ApiError` bodies (`{ message, code, details? }`), not a nested `error` property.

The starter's `/openapi.json` is a deliberately small schema-backed demonstration for auth routes. Production services should register `@fastify/swagger` to generate the complete OpenAPI document from all route schemas.

## Configuration

See `.env.example`.

- `AUTH_MODE`: `cookie` or `bearer`.
- `AUTH_DEMO_EMAIL` / `AUTH_DEMO_PASSWORD`: local demo account. The default password is rejected in production.
- `CORS_ORIGINS`: comma-separated exact origins; wildcard is rejected.
- `COOKIE_SECURE`: set true for HTTPS deployments; defaults to true in production.
- `CSRF_SECRET`: stable random secret of at least 32 characters; mandatory in production. Local development gets an ephemeral secret if omitted.
- `HOST`, `PORT`, `LOG_LEVEL`: process settings.

Credentialed CORS reflects only exact allowlisted browser origins. Server-to-server requests without an Origin header are supported and still require auth on protected routes. CORS is not authorization.

## Architecture

```text
src/
  app/
    build-app.ts
  config/
    config.ts
  features/
    auth/
      domain/
      application/
      infrastructure/
      http/
    health/
    tasks/
      domain/
      application/
      infrastructure/
      http/
  lib/
    http-security.ts
  shared/
    errors/
  server.ts
```

The auth feature uses repository ports and in-memory user/session implementations. The existing tasks feature remains; there is no replacement starter or new framework module system.

## Persistence and production limitations

No database engine, ORM or driver is included. Demo users, tasks and sessions are in memory and reset on restart. Do not use the starter for production accounts or durable session storage. Database Engineering owns the choice of durable persistence, migrations, backups and recovery.

The demo uses a minimal cookie parser/serializer and CORS hook to keep the starter's dependency graph small. Production services should prefer the official Fastify cookie/CORS plugins where their full capabilities are needed, and the Swagger plugin for the complete API spec. The starter's native Argon2id password hashing requires Node 26; do not downgrade the runtime.

Before real deployment, replace demo users and in-memory repositories with project-approved identity and persistence adapters; provide stable secrets; verify HTTPS, cookie domain and SameSite settings for actual frontend origins; decide multi-instance rate-limit storage; finish resource-level authorization and tenant isolation; configure monitoring, privacy/retention, deployment, rollback and operations. This starter selects no identity provider, database, cloud host or observability vendor.

## Governing documents

- [Backend ADR-0002](../../decisions/0002-backend-architecture.md)
- [Normative Node.js + Fastify architecture guide](../../cookbook/Production-Ready%20Node.js%20%2B%20Fastify%20%2B%20TypeScript%20Architecture%20Guide.md)
- [Educational distributed-runtime companion](../../cookbook/Distributed%20Backend%20%26%20Runtime%20Engineering%20Practices.md)
