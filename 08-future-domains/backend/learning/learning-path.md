# Learning Path — Backend Engineering

**Audience:** frontend developers moving into backend work, interns and junior backend engineers.

## Prerequisites

Basic programming, JavaScript/TypeScript, terminal use, Git and an understanding of HTTP from browser development.

## Stage 1 — HTTP and server runtime

Learn methods, status codes, headers, JSON, cookies, CORS, request lifecycle, TLS basics, ports, processes, environment variables and asynchronous I/O.

**Outcome:** explain what happens between a browser request and a backend response.

## Stage 2 — API implementation

Learn route/resource design, runtime schema validation, response serialization, pagination, error envelopes and versioning.

**Outcome:** implement a CRUD-like API resource with explicit request and response schemas.

## Stage 3 — Business logic and architecture

Learn modular monoliths, domain invariants, use cases, dependency direction, ports/adapters and transaction boundaries.

**Outcome:** keep business rules testable without depending on HTTP framework or database.

## Stage 4 — Identity and security

Learn authentication versus authorization, object-level permissions, tenant isolation, CSRF/CORS boundaries, input abuse, rate limits, secret handling and safe logging.

**Outcome:** implement and test access-denied paths rather than only happy paths.

## Stage 5 — Testing and reliability

Learn unit/integration/contract testing, Fastify injection, timeouts, idempotency, graceful shutdown, health checks and structured logs.

**Outcome:** prove behaviour through automated tests and explain service failure modes.

## Stage 6 — Persistence and operations

After the Database and DevOps domains have approved their own choices, learn migrations, transactions, backups, deployment, observability and rollback.

**Outcome:** deliver a service with an explicit data and operational ownership model.

## Capstone

Build a modular task API with validated requests/responses, in-memory adapter, tests, consistent errors, liveness/readiness routes and a clear README. Do not add an authentication or database dependency until the corresponding project decisions exist.

## Assessment

The learner can explain each request lifecycle step, identify a trust boundary, write a negative test, explain why authorization is server-side, and document one justified architecture trade-off.
