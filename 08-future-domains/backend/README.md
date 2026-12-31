# Backend Engineering

**Domain status:** Accepted baseline · **Architecture decision:** Backend ADR-0002 · **Edition:** 1.0.0

Backend Engineering defines server-side application responsibilities, runtime/service architecture, feature boundaries, HTTP implementation, validation, authentication/authorization integration, security, testing, reliability and operations.

It is separate from frontend, database, API architecture, DevOps/cloud, security/observability and system-design domains. It may define integration contracts with those areas, but it does not silently make their decisions.

## Start here

| Goal | Document |
|---|---|
| Understand the accepted backend architecture | [Backend ADR-0002](decisions/0002-backend-architecture.md) |
| Implement a Node.js + Fastify service | [Production-Ready Node.js + Fastify + TypeScript Architecture Guide](cookbook/Production-Ready%20Node.js%20%2B%20Fastify%20%2B%20TypeScript%20Architecture%20Guide.md) |
| Study distributed-runtime patterns | [Distributed Backend & Runtime Engineering Practices](cookbook/Distributed%20Backend%20%26%20Runtime%20Engineering%20Practices.md) |
| Compare framework alternatives and understand the selection | [Technology selection](01-technology-selection.md) |
| Start from the existing runnable API | [Node + Fastify starter](starters/node-fastify/README.md) |
| Understand persistent storage | [Database ADR-0001 — PostgreSQL default](../database/decisions/0001-database-default-postgresql.md) and [PostgreSQL + Drizzle guide](../database/cookbook/Production-Ready%20PostgreSQL%20%2B%20Drizzle%20Guide.md) |
| Select a service shape | [Project blueprints](blueprints/README.md) |
| Follow the learning sequence | [Backend learning path](learning/learning-path.md) |
| Prepare a project/release review | [Backend checklists](reference/checklists.md) |

## Accepted baseline

Backend ADR-0002 accepts Node.js 26 Active LTS, TypeScript strict mode, pnpm, Fastify 5.12.x (security floor 5.12.10+), TypeBox JSON Schema, Pino, Vitest/fastify.inject() and a feature-oriented modular monolith.

The existing `starters/node-fastify/` project is the reference implementation and must be extended in place. It persists users, sessions, audit events and tasks in PostgreSQL 18.x through Drizzle ORM and the shared `@fastify/postgres` pool, following [Database ADR-0001](../database/decisions/0001-database-default-postgresql.md). MongoDB is documentation-only and may be used only after a project-specific election under [Database ADR-0002](../database/decisions/0002-mongodb-alternative.md).

## Domain boundaries

| Related domain | Backend responsibility | Separate decision boundary |
|---|---|---|
| Frontend | Serve stable, documented contracts and secure auth/session behaviour | Browser state, rendering, UX and frontend libraries remain governed by frontend ADRs |
| Database | Define repository ports and transaction needs | Engine, schema model, indexes, migrations, backup and recovery belong to Database Engineering |
| API architecture | Implement selected API contracts safely | Cross-service REST/GraphQL/webhook/event governance belongs to API Architecture |
| DevOps/cloud | Expose health, readiness and runtime configuration needs | Hosting, cloud, containers, infrastructure and organisation-wide CI/CD remain separate |
| Security/observability | Apply service-level controls and safe telemetry | Enterprise threat governance, platform observability and incident response remain separate |

## Verification and status

The starter is a demonstrator, not a production deployment. It now uses PostgreSQL persistence and committed migrations; local integration tests require Docker for Testcontainers. Run its frozen-install checks from the starter directory and inspect the actual GitHub Actions run before describing a check as passed. Production secret delivery, deployment, multi-instance rate limiting, backup/restore, observability and operational ownership must still be assigned for a real service.

## Publication and approval rules

- Backend ADR-0002 is the accepted backend-domain decision.
- Database ADR-0001 is the PostgreSQL default; Database ADR-0002 defines the project-election path for MongoDB.
- The normative architecture guide is the implementation source of truth beneath the ADR.
- The distributed runtime companion is educational only.
- Project-specific exceptions require a recorded, reviewed decision.
- A future company-wide standard promotion requires a separate owner review.
