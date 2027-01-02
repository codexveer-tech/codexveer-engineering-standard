# API Architecture

**Domain status:** Active · **Default:** REST with OpenAPI 3.1 · **Decision:** [ADR-0008](../../03-architecture-decisions/0008-api-contract-openapi.md) · **Alternatives:** by project election under [ADR-0009](../../03-architecture-decisions/0009-api-protocol-alternatives.md)

This domain decides how backends and clients talk. It has no starter of its own: the specification and contract tests live in the [Node + Fastify starter](../../starters/node-fastify/README.md), and frontends consume the specification.

**Entry gate:** frontend and backend decisions accepted, database decision published, owner approval given.

## Boundary

| Decided here | Decided elsewhere |
|---|---|
| Contract format, versioning | Backend framework ([ADR-0005](../../03-architecture-decisions/0005-backend-architecture.md)) |
| Error shape, status codes | Database engine ([ADR-0006](../../03-architecture-decisions/0006-database-default-postgresql.md)) |
| Pagination, idempotency, rate limiting | Auth mechanism ([ADR-0002](../../03-architecture-decisions/0002-frontend-architecture.md), [ADR-0003](../../03-architecture-decisions/0003-frontend-nextjs.md), ADR-0005) |
| Contract tests | Hosting, gateways, observability platform |

## Guides

| Document | Authority |
|---|---|
| [REST + OpenAPI guide](Production-Ready%20REST%20%2B%20OpenAPI%20%2B%20TypeScript%20API%20Guide.md) | Normative |
| [Worked example: notes](examples/notes.md) | Illustration of the normative guide |
| [Worked example: two people edit one record](examples/two-people-edit-one-record.md) | Educational only |
| [Principles](principles.md) | Summary of ADR-0008 |
| [Protocol alternatives](API%20Protocol%20Alternatives%20Guide.md) | Only after an election ADR |
| [Contract and distributed practices](API%20Contract%20%26%20Distributed%20Practices.md) | Educational only |
| [Technology selection](../../00-approved-standards/api-technology-selection.md) | Comparison record |

## Shared rules

The generated specification is the single source of truth. The version lives in the base URL (`/api/v1/`). Errors are `ApiError`. Every rule is detailed in the normative guide.

## Precedence

ADR-0008 > this README > guides. ADR-0009 decides when another protocol may be elected. The auth contract is referenced from ADR-0002, ADR-0003 and ADR-0005, never redefined here.
