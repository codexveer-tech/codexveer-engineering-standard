# Codexveer Node.js + Fastify Starter

**Status:** Proposed proof of concept · CI-verified source snapshot · Not a production-ready service

This starter demonstrates a small TypeScript API with explicit separation between process startup, application construction, feature logic and HTTP adapters.

## Includes

- Node.js 26 Active LTS runtime target.
- Fastify 5 and TypeScript strict mode.
- TypeBox-authored JSON Schema with the Fastify Type Provider.
- Pino structured logging through Fastify.
- Helmet security headers and a per-process rate limit.
- Health liveness/readiness endpoints.
- Tasks API vertical slice with domain/application/infrastructure/HTTP separation.
- Central safe error handling.
- Vitest unit and HTTP integration tests using Fastify inject.
- pnpm lockfile, ESLint, TypeScript and Prettier configuration.

## Start locally

Requirements: Node.js 26 LTS and pnpm 10.

    corepack enable
    pnpm install --frozen-lockfile
    pnpm dev

The server starts on the configured local host and port (defaults: 127.0.0.1:3000).

## Verify

    pnpm typecheck
    pnpm lint
    pnpm test:run
    pnpm build
    pnpm start

## Example endpoints

| Method | Path | Purpose |
|---|---|---|
| GET | /health/live | Process liveness |
| GET | /health/ready | Readiness for this dependency-free demo |
| GET | /api/v1/tasks | List demo tasks |
| GET | /api/v1/tasks/:id | Find a task |
| POST | /api/v1/tasks | Create a task |

The demo API has no authentication or authorization because no identity provider or security model has been selected. Do not expose it to untrusted networks as-is.

## Architecture

    src/
      app/
        build-app.ts
      config/
        config.ts
      features/
        tasks/
          domain/
          application/
          infrastructure/
          http/
      shared/
        errors/
      server.ts

## Database boundary

The task repository is in memory. Replace it only after the project selects its database and migration strategy through the Database Engineering domain. Do not add an ORM or database driver to this starter by default.

## Before production use

This source is only a starting point. Add and verify real authentication and per-resource authorization; project-specific CORS allowlist and cookie/CSRF policy; durable persistence, migrations, transactions and backup/restore; secrets management, environment schema and operational config; distributed rate-limiting/abuse protection when multiple instances are used; observability, monitoring, alerting and incident ownership; database and external dependency integration tests; deployment, rollback, network policy and runtime hardening; and privacy, retention, audit and compliance controls.

## Technology decision

Fastify is a proposed candidate, not a company-wide approved default. Compare it with NestJS and Express for the actual team and workload. See [the proposal record](../../decisions/0001-node-fastify-proposal.md) and [technology selection](../../01-technology-selection.md).
