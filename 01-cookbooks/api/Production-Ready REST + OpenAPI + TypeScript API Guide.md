# Production-Ready REST + OpenAPI + TypeScript API Guide

**Authority:** normative beneath [ADR-0008](../../03-architecture-decisions/0008-api-contract-openapi.md). Precedence: ADR-0008 > [API README](README.md) > this guide. Election of other protocols: [ADR-0009](../../03-architecture-decisions/0009-api-protocol-alternatives.md).

Service structure and framework rules are in the [backend guide](../backend/node-fastify/Production-Ready%20Node.js%20%2B%20Fastify%20%2B%20TypeScript%20Architecture%20Guide.md).

## 1. Specification

- Write TypeBox schemas for params, query, body and **every response status** a route can return.
- Register `@fastify/swagger` before the routes so it sees each one.
- Commit the output at `src/api/openapi.json`. Never edit it; regenerate it and review the diff.
- Where a route's runtime schema differs by configuration, document all variants.

## 2. Versioning

- Mount application routes with the prefix `/api/v1`. Route files use paths without it.
- Clients put the prefix in their base URL, with a trailing slash: `http://localhost:4000/api/v1/`.
- Health endpoints stay unversioned.
- Adding an optional field or endpoint is compatible. Removing, renaming, retyping or newly requiring one is breaking and needs `/api/v2/`.

## 3. Errors and status codes

Return `ApiError { message, code, details? }` as the body. `code` is stable and machine-readable; `message` is safe to show. Do not use Problem Details fields.

| Cause | Status |
|---|---|
| Schema validation failed | 400 |
| Missing or invalid credential | 401 |
| Forbidden, including failed CSRF | 403 |
| Resource absent | 404 |
| Unique violation (PostgreSQL `23505`) | 409 |
| Foreign key violation (`23503`), not-null or check violation | 400 |
| Idempotency key reused with a different payload | 422 |
| Rate limit exceeded | 429 |
| Anything unexpected | 500, with no internal detail |

An error handler must keep the status a framework plugin chose, such as 429. Do not let it fall through to 500.

## 4. Pagination

- Cursor (default for large or changing collections): `?cursor=&limit=` returns `{ items, nextCursor }`. `nextCursor` is `null` on the last page. Order by a unique, stable key.
- Offset (small datasets needing page numbers): `?page=&pageSize=` returns `{ items, page, pageSize, total }`.
- Always cap `limit` and `pageSize` in the schema.

## 5. Idempotency

Applies to non-idempotent `POST` creation and financial requests only, never `/auth/*`, `PUT` or `DELETE`.

1. Scope the key to the authenticated principal and route.
2. Store the key with a hash of the payload before doing the work, in the same database.
3. Same key and payload after completion: replay the stored status and body.
4. Same key, different payload: 422.
5. Same key while the first request is still running: 409.
6. Expire records after a documented retention period.

## 6. Rate limiting

Set a global limit and tighter limits on login and refresh. Send `X-RateLimit-*`; on 429 also send `Retry-After`. The in-memory store counts per process, so several instances need a shared store or a gateway.

## 7. Security headers and CORS

Use Helmet. Allow exact origins only, with `credentials: true`. CORS is not authorization.

## 8. Validation and contract tests

- TypeBox guards the server boundary; Zod parses responses in the frontend.
- Test every operation in the specification with `fastify.inject()` and validate the actual body against its schema.
- Fail the build when the generated specification differs from the committed file.

**What the starter does not show yet.** Its task routes are a small example: `GET /api/v1/tasks` returns the whole list without pagination, and `POST /api/v1/tasks` does not accept `Idempotency-Key`. Apply sections 4 and 5 before building a real feature on that pattern.

## 9. Decisions log

| Decision | Choice |
|---|---|
| Style and description | REST, OpenAPI 3.1 generated from TypeBox |
| Version | Path, in the base URL |
| Errors | `ApiError` |
| Pagination | Cursor by default, offset by exception |
| Retries | `Idempotency-Key` on creation and financial `POST` |
| Drift control | Committed specification plus contract tests |

Change a row only by first changing ADR-0008.
