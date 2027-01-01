# Architecture Decisions

This directory records material, owner-approved engineering decisions. Accepted ADRs explain context, alternatives, rationale, consequences and review triggers.

## Current decisions

- [ADR-0002 — React + Vite frontend architecture](0002-frontend-architecture.md)
- [ADR-0003 — Next.js frontend architecture](0003-frontend-nextjs.md) — Next.js 16.5.x App Router delta; shares the backend contract with ADR-0002.
- [ADR-0005 — Backend architecture: Node.js + Fastify](0005-backend-architecture.md) — accepted baseline for the Backend Engineering domain.
- [ADR-0006 — PostgreSQL default](0006-database-default-postgresql.md) — accepted default for Database Engineering.
- [ADR-0007 — MongoDB alternative](0007-database-mongodb-alternative.md) — by project election only.
- [ADR-0008 — API contract: REST and OpenAPI 3.1](0008-api-contract-openapi.md) — accepted default for API architecture.
- [ADR-0009 — API protocol alternatives](0009-api-protocol-alternatives.md) — GraphQL, gRPC and WebSockets by project election only.
- [ADR-0010 — Deployment architecture](0010-deployment-architecture.md) — accepted; vendor-neutral requirements for any host.
- [ADR-0011 — Hosting options, free first](0011-hosting-options.md) — accepted; choices by situation, with terms and limits.
- [ADR-0012 — Rotate bearer refresh tokens](0012-bearer-refresh-token-rotation.md) — accepted; bearer mode only.
- [ADR-0013 — Security baseline](0013-security-baseline.md) — accepted; protections every project keeps.

## Historical decisions

- [ADR-0001 — Frontend standard baseline](0001-frontend-standard-baseline.md) — Superseded by ADR-0002; retained for history.
- [ADR-0004 — Node.js + Fastify starter proposal](0004-backend-node-fastify-proposal.md) — Superseded by ADR-0005; retained as the original evaluation record.

## Numbering

All domains share one global sequence. Backend and database records were renumbered when they moved out of `08-future-domains/`:

| Former number | Global number |
|---|---|
| Backend ADR-0001 | ADR-0004 |
| Backend ADR-0002 | ADR-0005 |
| Database ADR-0001 | ADR-0006 |
| Database ADR-0002 | ADR-0007 |

The next record is ADR-0014.

## Decision policy

- Do not use an ADR for every small code choice.
- Record decisions that affect architecture, security, cost, team workflow, support or migration.
- Mark status clearly: Proposed, Accepted, Superseded or Deprecated.
- A company-wide default changes only after evidence, owner approval and coordinated updates to the approved standard, cookbook, starter and website.
