# API ADR-0008: API Contract — REST and OpenAPI 3.1

- **Status:** Accepted
- **Date:** 1 January 2027
- **Owner:** Codexveer engineering leadership
- **Scope:** The contract between Codexveer backends and their clients
- **Related:** [ADR-0002 — React + Vite](0002-frontend-architecture.md), [ADR-0003 — Next.js](0003-frontend-nextjs.md), [ADR-0005 — Backend architecture](0005-backend-architecture.md), [ADR-0009 — Protocol alternatives](0009-api-protocol-alternatives.md)

## Context

The frontend, backend and database decisions are accepted. The API is the contract between them. Without one recorded contract, each side can invent its own wire shape, version scheme or error body.

## Decision

The default API style is REST described by **OpenAPI 3.1**.

### 1. Source of truth

- TypeBox route schemas are authored once. `@fastify/swagger` generates the OpenAPI specification from them.
- The generated specification is committed at `src/api/openapi.json` in each backend starter. It is not edited by hand.
- Frontends keep their Zod schemas aligned with the specification. No second hand-maintained API description exists.

### 2. Versioning

- The major version is part of the path, and the `/api/v1/` prefix belongs to the **base URL**, not to individual route paths. Example: `VITE_API_URL=http://localhost:3000/api/v1/`, with the trailing slash.
- The backend mounts its application routes under that prefix. Route paths, including the auth paths in ADR-0005, are relative to it, so frontend code does not change.
- Operational endpoints (`/health/live`, `/health/ready`) are not versioned.
- Additive changes stay within a major version. Breaking changes require `/api/v2/`.
- `VITE_API_URL`, `NEXT_PUBLIC_API_URL` and `API_URL` carry the same base URL for one environment.

### 3. Errors

Every error response is the `ApiError` body defined in [ADR-0005 §7](0005-backend-architecture.md), returned directly:

```ts
export type ApiError = {
  message: string;
  code: string;
  details?: Record<string, unknown>;
};
```

RFC 9457 (formerly RFC 7807) Problem Details is **not** the wire format. No second error shape is allowed.

### 4. Authentication

The auth contract is frozen by ADR-0002, ADR-0003 and ADR-0005. This record does not reopen it. `/auth/*` success responses stay flat and are never wrapped in `ApiResponse<T>`.

### 5. Pagination

- **Cursor** pagination is the default for high-volume collections: `{ items: T[]; nextCursor: string | null }`. Cursors are opaque to clients.
- **Offset** pagination is allowed for small datasets that need page numbers: `{ items: T[]; page: number; pageSize: number; total: number }`.
- Where an endpoint uses the optional `ApiResponse<T>` envelope, the page object is its `data`.

### 6. Idempotency

- `Idempotency-Key` is required on non-idempotent `POST` requests that create resources or move money, such as orders, payments and notes.
- It is **not** used on `/auth/*`, nor on `PUT` or `DELETE`.
- The server stores the result of the first attempt and replays it. The same key with a different payload returns 422.

### 7. Rate limiting

Limited endpoints send `X-RateLimit-*` headers. A rejected request returns **429** with `Retry-After` and an `ApiError` body.

### 8. Security headers and CORS

Helmet headers are sent. CORS uses `credentials: true` with an explicit origin allowlist, never a wildcard.

### 9. Validation and contract tests

- TypeBox validates requests and serializes responses at the trust boundary. Zod validates on the frontend. OpenAPI is the bridge.
- Vitest tests using `fastify.inject()` compare actual responses with the specification. A mismatch fails CI.

## Out of scope

- GraphQL, gRPC and WebSockets: see [ADR-0009](0009-api-protocol-alternatives.md).
- Backend framework: [ADR-0005](0005-backend-architecture.md). Database: [ADR-0006](0006-database-default-postgresql.md).

## Alternatives considered

| Alternative | Why it is not the default |
|---|---|
| GraphQL, gRPC, WebSockets | Useful for specific needs; elected per project under ADR-0009 |
| Problem Details error bodies | Would break the existing client error contract |
| Version in a header | Harder to see, route and test than a path prefix |
| Hand-written specification | Drifts from the routes |

## Consequences

- One specification describes every endpoint, and drift is caught in CI.
- A breaking change costs a new major version.
- Idempotent endpoints need server-side storage for keys and results.

## Implementation status

This record states the target. The Node + Fastify starter does not yet meet all of it:

- `/openapi.json` is hand-written and covers only part of the routes; no generated `src/api/openapi.json` or full contract tests exist.
- Routes are not mounted under `/api/v1/`; task routes hard-code the prefix, and the frontend starter's default base URL differs.
- A rate-limited request returns 500 instead of 429.
- No endpoint implements idempotency keys or pagination.

The first three are scheduled for the starter wiring step. Idempotency and pagination are implemented when an endpoint needs them.

## Review triggers

A breaking contract change, a second public client with different needs, or a material change in OpenAPI or `@fastify/swagger` support.

## Changelog

- 2027-01-01: Accepted. No legacy API chapters existed. The reserved placeholder `08-future-domains/api/README.md` was replaced by `01-cookbooks/api/README.md`.
