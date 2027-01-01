# Production-Ready Deployment Guide

**Authority:** normative, beneath [ADR-0010](../../03-architecture-decisions/0010-deployment-architecture.md). Applies to any provider. Examples use `example.com`.

## How to read this guide

**Why it exists.** So that a release is a routine step that can be undone, not an evening of guessing.

Read sections 1 and 2 to see the shape, sections 5 and 6 before any release, and the Starter readiness table for what is proven and what is not.

## 1. The shape

```mermaid
flowchart LR
  U["Browser"] -->|"https://app.example.com"| E["Static host or reverse proxy"]
  E -->|"/ and /assets"| S["Built frontend files"]
  E -->|"/api/*"| B["Backend container"]
  B --> D[("PostgreSQL 18")]
  P["Platform"] -->|"/health/live, /health/ready"| B
```

Forward `/api/*` with the path unchanged. The rule for `/api/*` comes before the rule that serves `index.html` for unknown paths.

## 2. Configuration

```mermaid
flowchart LR
  G["Same commit"] --> FB["Front end build<br/>VITE_ values built in"]
  G --> BB["One backend image"]
  FB --> FS["Staging files"]
  FB --> FP["Production files"]
  BB --> S["Staging<br/>its own secrets"]
  BB --> P["Production<br/>its own secrets"]
```

Backend, set in the platform's secret store:

| Variable | Production value |
|---|---|
| `NODE_ENV` | `production` |
| `HOST` | `0.0.0.0` (the local default `127.0.0.1` cannot be reached in a container) |
| `PORT` | What the platform gives |
| `DATABASE_URL` | Runtime role, TLS required |
| `CSRF_SECRET` | Random, at least 32 characters, stable across releases |
| `AUTH_DEMO_PASSWORD` | Not the default; the starter refuses to start otherwise |
| `SEED_DEMO_USER` | `false` |
| `COOKIE_SECURE` | `true` (the default in production) |
| `CORS_ORIGINS` | `https://app.example.com` |
| `TRUST_PROXY` | The proxy addresses or ranges (section 7) |

Frontend, fixed at build time:

| Variable | Value |
|---|---|
| `VITE_API_URL` | `https://app.example.com/api/v1/` |
| `VITE_AUTH_MODE` | `cookie` |

Anything starting with `VITE_` is public. Because the address is built in, staging and production need separate frontend builds; the backend image is the same in both.

## 3. Packaging the backend

- Build in one stage and run in another, on Node.js 26.
- Install with `pnpm install --frozen-lockfile`; ship production dependencies only.
- Run as a non-root user.
- Start `node dist/server.js` directly, so `SIGTERM` reaches the process.
- Tag the image with the commit SHA.
- Keep `.env` and test files out with `.dockerignore`.

The starter's [Dockerfile](../../starters/node-fastify/Dockerfile) does this.

## 4. Database

- Use two roles: a migration role that may change the schema, and a runtime role that may only read and write data.
- Use the provider's direct connection for migrations, and check its advice on pooled connections for the app.
- Keep `DB_POOL_MAX` times the number of instances below the database's connection limit.

## 5. Release order

```mermaid
flowchart LR
  C["CI passes"] --> I["Build image"] --> M["Apply migrations"] --> N["Start new version"] --> R{"Ready?"}
  R -->|yes| T["Send traffic"]
  R -->|no| K["Keep previous version"]
```

Migration tooling must be present in the release step. `drizzle-kit` is a development dependency, so the starter's image runs `node dist/cli/migrate.js` instead, which applies the same committed migrations.

A change that removes or renames something takes two releases: add the new form and move the data, then remove the old form once nothing reads it.

## 6. Rollback

1. Redeploy the previous image by its SHA.
2. Do not reverse a migration by hand. Expand and contract keeps the old code working.
3. If data is damaged, restore into a new database, check it, then switch the connection string.

```mermaid
flowchart TB
  P["Bad release"] --> D{"Data damaged?"}
  D -->|no| I["Previous image<br/>database unchanged"]
  D -->|yes| B["Restore to a new database<br/>check, then switch"]
```

The [worked example](examples/first-release.md) walks through a first release, a rollback and the common failures.

## 7. Behind a proxy

Set `TRUST_PROXY` to the addresses or CIDR ranges of the proxies actually in front of the backend. Without it, every visitor appears to share one address and one rate limit. The starter has no "trust everyone" setting, because that lets a caller fake its address. Each platform documents, or can be observed to use, its own ranges; check with a request after deploying.

## 8. Before calling it working

- Sign in, reload and sign out through the public address.
- Open a deep link directly.
- Confirm cookies are `Secure` and the session cookie is `HttpOnly`.
- Confirm `/health/ready` fails when the database is unreachable.

## Starter readiness

| Requirement | Node + Fastify and React starters today |
|---|---|
| Graceful shutdown, health checks, log redaction | Present |
| Production configuration checks | Present |
| `Dockerfile` and `.dockerignore` | Present; built and run in CI |
| Proxy trust setting | Present (`TRUST_PROXY`) |
| Separate migration and runtime roles | Present (`db/roles.sql`) |
| Expired-session cleanup | Present |
| First user without demo seeding | Present (`create-user`) |
| Platform configuration and `/api` forwarding | Render Blueprint written; not yet applied |
| Sign-in proven through a hosted rewrite | Not tested |

## Common mistakes

| Mistake | What goes wrong | Do instead |
|---|---|---|
| Leaving `HOST` at `127.0.0.1` in a container | The platform cannot reach the app | Set `HOST` to `0.0.0.0` (section 2) |
| Putting a secret in a `VITE_` variable | It is published to every visitor | Keep secrets on the back end (section 2) |
| Migrating with the app's own role | It fails, or the app is given too much power | Use the migration role (section 4) |
| Reversing a migration to roll back | Data can be lost | Redeploy the previous image (section 6) |
| Not setting `TRUST_PROXY` | All visitors share one rate limit | List your proxies (section 7) |

## Checklist

Use the [deployment release checklist](../../07-reference/checklists/deployment-release.md) for every release.

## References

Official sources. Where one disagrees with an accepted decision here, the decision applies until it is changed.

- [Docker: multi-stage builds](https://docs.docker.com/build/building/multi-stage/)
- [The Twelve-Factor App](https://12factor.net/)
- [Render Blueprint reference](https://render.com/docs/blueprint-spec)
- [Neon documentation](https://neon.com/docs/introduction)
