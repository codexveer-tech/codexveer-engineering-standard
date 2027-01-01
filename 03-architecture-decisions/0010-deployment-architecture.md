# DevOps ADR-0010: Vendor-neutral deployment architecture

- **Status:** Accepted (owner merged pull request 17, 1 January 2027)
- **Date:** 1 January 2027
- **Owner:** Codexveer engineering leadership
- **Related:** [ADR-0005](0005-backend-architecture.md), [ADR-0006](0006-database-default-postgresql.md), [ADR-0008](0008-api-contract-openapi.md), [ADR-0011 hosting options](0011-hosting-options.md)

## Context

The frontend, backend, database and API domains are accepted and nothing is deployed. The material is for study as much as for delivery, so anyone must be able to follow it with a host of their choice.

The frontend reads the CSRF cookie from `document.cookie`. It can only do that when the API is served from the same host as the app.

## Decision

Define what any host must provide. Providers are replaceable and chosen under ADR-0011.

### 1. Shape

| Part | Requirement |
|---|---|
| Frontend | Static files, with unknown paths served `index.html` |
| Backend | A long-running container built from a `Dockerfile` |
| Database | PostgreSQL 18 reached through `DATABASE_URL` |
| Address | One origin: the app forwards `/api/*` to the backend |

The base URL is `https://app.example.com/api/v1/`. Health endpoints stay outside `/api` and are called by the platform.

### 2. Build and release

- Tag each image with the Git commit SHA. Never reuse a tag.
- Build once and promote the same image between environments.
- Apply committed migrations as a release step, before the new version starts, with a migration role the running app does not have.
- Follow expand, migrate, contract, so the previous version keeps working and can be restored.

### 3. Configuration and secrets

- Configure through environment variables.
- Never put a secret in the repository, a Docker `ARG` or `ENV`, an image or a browser bundle.

### 4. Runtime

- Listen on the address and port the platform gives.
- Shut down cleanly on `SIGTERM`.
- Trust proxy headers only from the platform's proxy, so rate limits apply per client.
- Expose liveness and readiness checks and write structured logs to standard output.

### 5. Environments, recovery and infrastructure

- Local, then staging, then production. Staging has its own database, secrets and no real personal data.
- A service holding real data needs backups, a stated recovery point and time, and a restore that has been practised.
- Keep platform configuration in version-controlled files where the platform supports it.

### 6. Delivery

CI runs only what a change affects. The container build is checked when the backend changes. Deploy only from `main`.

### 7. Frameworks

A Next.js app under [ADR-0003](0003-frontend-nextjs.md) uses `output: "standalone"` and runs as a container. No Next.js starter is added.

## Consequences

- Moving host means changing platform configuration, not application code.
- A proxy in front of the API is part of the design and must be tested.
- The starters do not meet this yet. They need a `Dockerfile`, proxy trust, a separate migration role, expired-session cleanup and a way to create the first user, because demo seeding is off in production.

## Out of scope

Provider choice, Kubernetes, multi-region operation and an organisation-wide observability platform.

## Review triggers

A change to the auth or API contract, a need to serve app and API on different hosts, or a workload a single container cannot serve.
