# Codexveer Node.js + Fastify Starter

**Status:** Backend ADR-0005 + Database ADR-0006 reference implementation · **Database:** PostgreSQL 18.x · **Not a production deployment**

This is the existing Codexveer backend starter, extended in place. It demonstrates Node.js 26, TypeScript strict mode, Fastify 5.12.10, TypeBox route schemas, Pino, cookie-first/bearer-fallback authentication, CSRF, credentialed CORS and PostgreSQL 18 persistence through Drizzle ORM and the shared @fastify/postgres pool. MongoDB is documented as an elected alternative but is not installed or shipped here.

## Session lifetime

A cookie session lasts 14 days from the last refresh and never more than 30 days from sign-in (`SESSION_MAX_AGE_MS`). Failed sign-ins are recorded in `audit_logs`. Each account allows 10 attempts in 15 minutes, then answers 429.

## Requirements and start

Requirements: Node.js 26 LTS, pnpm 10 and PostgreSQL 18.x. Use pnpm only. Create a local PostgreSQL database and runtime user before starting.

```bash
corepack enable
pnpm install --frozen-lockfile
cp .env.example .env
pnpm db:migrate
pnpm dev
```

The server listens on `127.0.0.1:4000`. Node loads the local `.env` file through its built-in `--env-file-if-exists` option.

Local-only demo credentials are set in `.env.example`:

- Email: `demo@codexveer.dev`
- Password: `ChangeMe123!`

Change both before any shared environment. The PostgreSQL-backed users, sessions, audit records and tasks persist across process restarts. The starter creates a local demo administrator on first startup if the configured email is absent.

## Verify

```bash
pnpm typecheck
pnpm format:check
pnpm lint
pnpm test
pnpm build
```

`pnpm test` runs Vitest once with V8 coverage and a 70% statement threshold. The database integration tests use Testcontainers and require Docker locally (Docker Desktop or an equivalent daemon). GitHub Actions Ubuntu runners provide Docker. CI installs with `pnpm install --frozen-lockfile`.

## Release

The same steps work on any host that runs containers ([deployment guide](../../01-cookbooks/devops/Production-Ready%20Deployment%20Guide.md)).

```bash
docker build -t backend:$(git rev-parse HEAD) .
```

| Step              | Command                                                                                       | Role           |
| ----------------- | --------------------------------------------------------------------------------------------- | -------------- |
| Once per database | Run [`db/roles.sql`](db/roles.sql) and set both passwords                                     | Database owner |
| Each release      | `node dist/cli/migrate.js` with `MIGRATION_DATABASE_URL`                                      | `app_migrator` |
| Each release      | `node dist/server.js` (the image default) with `DATABASE_URL`                                 | `app_runtime`  |
| First release     | `node dist/cli/create-user.js` with `DATABASE_URL`, `FIRST_USER_EMAIL`, `FIRST_USER_PASSWORD` | `app_runtime`  |

Outside a container, after `pnpm build`, the same two tools are `pnpm release:migrate` and `pnpm user:create`. Remove `FIRST_USER_PASSWORD` from the environment once the user exists.

`bash scripts/smoke-container.sh` builds the image and rehearses all of this. It needs Docker and port 4000, and CI runs it when the backend changes.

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
3. `POST /auth/refresh` accepts `{ refreshToken }` and returns flat `{ accessToken, refreshToken }`. Each refresh token works once; sending a used one ends the session ([ADR-0012](../../03-architecture-decisions/0012-bearer-refresh-token-rotation.md)).
4. `POST /auth/logout` revokes the server-side session and returns 204 with no body.

Both modes use opaque server-side credentials, not JWT. Access tokens expire after 15 minutes; a cookie session ends 14 days after its last refresh and never lasts beyond 30 days from sign-in; a bearer refresh token chain ends 14 days after sign-in. The repository stores credential digests. Passwords use Node.js 26's asynchronous Argon2id crypto API.

## Routes

Application routes are served under `/api/v1`, so clients use the base URL `http://localhost:4000/api/v1/`. Health and `/openapi.json` are unversioned. Auth paths described above are relative to that base.

| Method | Path                             | Purpose                                                   |
| ------ | -------------------------------- | --------------------------------------------------------- |
| GET    | `/api/v1/auth/csrf`              | Issue the cookie-mode CSRF cookie                         |
| POST   | `/api/v1/auth/login`             | Create a session                                          |
| GET    | `/api/v1/auth/me`                | Return the authenticated user                             |
| POST   | `/api/v1/auth/refresh`           | Rotate the cookie session, or both bearer tokens          |
| POST   | `/api/v1/auth/logout`            | Revoke the active session                                 |
| GET    | `/api/v1/dashboard`              | Protected dashboard demo                                  |
| POST   | `/api/v1/dashboard/echo`         | Protected JSON POST for refresh/replay integration tests  |
| GET    | `/openapi.json`                  | Generated OpenAPI 3.1 specification                       |
| GET    | `/health/live`                   | Process liveness                                          |
| GET    | `/health/ready`                  | Database-backed readiness check                           |
| GET    | `/api/v1/admin/security-summary` | Failed sign-in counts (administrators only)               |
| GET    | `/api/v1/tasks`                  | List demo tasks (signed in)                               |
| GET    | `/api/v1/tasks/:id`              | Find a task (signed in)                                   |
| POST   | `/api/v1/tasks`                  | Create a demo task (signed in; cookie mode requires CSRF) |

The four auth endpoint success shapes are frozen and flat. Cookie refresh and logout use empty 204 responses. Errors use direct `ApiError` bodies (`{ message, code, details? }`), not a nested `error` property.

`src/api/openapi.json` is generated from the route schemas by `@fastify/swagger`; do not edit it. After changing a route, run `pnpm openapi:generate` (needs Docker), review the diff and commit it. `pnpm test` fails when the committed file differs or a response does not match it. Frontends consume this file.

## Configuration

See `.env.example`.

- `DATABASE_URL`: PostgreSQL URL; required in production.
- `DB_POOL_MAX`, `DB_IDLE_TIMEOUT_MS`, `DB_CONNECTION_TIMEOUT_MS`: bounded pool configuration.
- `AUTH_MODE`: `cookie` or `bearer`.
- `AUTH_DEMO_EMAIL` / `AUTH_DEMO_PASSWORD`: local demo account. The default password is rejected in production.
- `SEED_DEMO_USER`: defaults true outside production; production must keep it false.
- `CORS_ORIGINS`: comma-separated exact origins; wildcard is rejected.
- `COOKIE_SECURE`: set true for HTTPS deployments; defaults to true in production.
- `CSRF_SECRET`: stable random secret of at least 32 characters; mandatory in production. Local development gets an ephemeral secret if omitted.
- `HOST`, `PORT`, `LOG_LEVEL`: process settings.
- `TRUST_PROXY`: addresses or CIDR ranges of the proxies in front, or `loopback`, `linklocal`, `uniquelocal`. Blank trusts none.
- `MIGRATION_DATABASE_URL`: used only by the release migration.

Credentialed CORS reflects only exact allowlisted browser origins. Server-to-server requests without an Origin header are supported and still require auth on protected routes. CORS is not authorization.

## Architecture

```text
src/
  api/              # the committed OpenAPI specification
  app/
    build-app.ts
    openapi.ts
  cli/              # release commands: migrate, create the first user
  config/
    config.ts
  db/               # client, schema and migrations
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
  types/
  server.ts
```

The auth feature uses repository ports with Drizzle/PostgreSQL user and session repositories; the tasks feature uses a Drizzle/PostgreSQL repository. Audit events for session creation, refresh and revocation are written in the same transaction as the corresponding session operation; failed and limited sign-ins are recorded too, as is the reuse of an old refresh token. Sessions that can no longer be used or refreshed are deleted at start-up and hourly.

## Persistence and production limitations

PostgreSQL 18.x is the only database engine shipped by this starter, under Database ADR-0006. Drizzle Kit configuration lives at the starter root; schemas are in `src/db/schema/`, migrations in `src/db/migrations/`, and the shared client in `src/db/client.ts`. Do not use MongoDB in this starter; projects must first elect it through a reviewed ADR under Database ADR-0007. `db/roles.sql` separates the runtime and migration roles. Production still requires TLS, secret delivery, backup/restore drills, retention and RPO/RTO ownership.

The demo uses a minimal cookie parser/serializer and CORS hook to keep the starter's dependency graph small. Production services should prefer the official Fastify cookie/CORS plugins where their full capabilities are needed. The API specification comes from `@fastify/swagger`. The starter's native Argon2id password hashing requires Node 26; do not downgrade the runtime.

Before real deployment, replace the local demo bootstrap account with the project's approved identity/provisioning flow; provide stable secrets; verify HTTPS, cookie domain and SameSite settings for actual frontend origins; apply the separate database roles; verify backup/restore and retention; decide multi-instance rate-limit storage; finish resource-level authorization and tenant isolation; configure monitoring, privacy/retention, deployment, rollback and operations. This starter selects no external identity provider, cloud host or observability vendor.

## Database commands

```bash
pnpm db:generate
pnpm db:migrate
```

Do not use `db:push` in staging or production. PostgreSQL migrations follow expand → migrate → contract, and applied migrations remain immutable.

## Governing documents

- [API ADR-0008 — contract](../../03-architecture-decisions/0008-api-contract-openapi.md)
- [Backend ADR-0005](../../03-architecture-decisions/0005-backend-architecture.md)
- [Database ADR-0006 — PostgreSQL default](../../03-architecture-decisions/0006-database-default-postgresql.md)
- [Normative PostgreSQL + Drizzle guide](../../01-cookbooks/database/Production-Ready%20PostgreSQL%20%2B%20Drizzle%20Guide.md)
- [Database ADR-0007 — MongoDB alternative](../../03-architecture-decisions/0007-database-mongodb-alternative.md)
- [Normative Node.js + Fastify architecture guide](../../01-cookbooks/backend/node-fastify/Production-Ready%20Node.js%20%2B%20Fastify%20%2B%20TypeScript%20Architecture%20Guide.md)
- [Educational distributed-runtime companion](../../01-cookbooks/backend/node-fastify/Distributed%20Backend%20%26%20Runtime%20Engineering%20Practices.md)
