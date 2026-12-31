# Backend API Contract Reference

This file is a navigation pointer, not a separate implementation standard.

- [Backend ADR-0005](../03-architecture-decisions/0005-backend-architecture.md) controls the four frozen authentication endpoints, error bodies, cookie/bearer modes, CSRF and CORS behaviour.
- [ADR-0002](../03-architecture-decisions/0002-frontend-architecture.md) and [ADR-0003](../03-architecture-decisions/0003-frontend-nextjs.md) define the matching frontend side; see the [frontend API boundary](frontend-api-boundary.md).
- The [Node + Fastify starter](../starters/node-fastify/README.md) implements the contract and lists its routes.

Contract rules (versioning, errors, pagination, idempotency, rate limits) are in [ADR-0008](../03-architecture-decisions/0008-api-contract-openapi.md) and the [API cookbook](../01-cookbooks/api/README.md).
