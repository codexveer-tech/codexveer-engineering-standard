# Backend Engineering Principles

**Status:** Proposed foundation · Technology-neutral · Review before treating as an approved company standard

## 1. The backend is the authority

A backend service owns server-side business rules, durable state changes, authentication context, authorization decisions, data integrity, transaction boundaries and externally observable API behaviour.

A frontend may improve user experience with optimistic UI and client-side checks, but it cannot enforce security. Every protected operation must be authorised server-side against the authenticated principal and the resource being accessed.

## 2. Start with a modular monolith

Prefer one deployable service with explicit business modules until there is a measured reason for separate services. A modular monolith reduces operational complexity while still allowing boundaries to be enforced in code.

Split a service only when a real constraint justifies it, such as independent scaling, data ownership, fault isolation, regulatory boundary, deployment ownership or different reliability needs. Network calls and distributed consistency are costs, not free modularity.

## 3. Organise by business capability

Group code by the capability that owns the behaviour. HTTP routes should be adapters, not the home of business logic.

A typical feature boundary may contain domain types and invariants; application use cases; ports/interfaces for persistence or external systems; infrastructure adapters; and HTTP routes, request/response schemas and transport mapping.

Do not create empty layers for appearance. Keep a small service simple; introduce abstractions when they protect a real dependency boundary or business rule.

## 4. Validate at trust boundaries

All external input is untrusted: HTTP path/query/header/body, uploaded files, webhooks, queue messages, environment variables and third-party responses.

Validate shape, size, range, encoding and semantic constraints. TypeScript types do not validate runtime data. Use a canonical schema strategy and test invalid inputs. Validation must not perform slow database lookups before resource limits and basic checks.

Response schemas or explicit serializers should prevent accidental exposure of internal fields, secrets and private data.

## 5. Separate transport, application and persistence

A route handler should validate transport input, obtain authenticated context, invoke an application use case and translate the result into an HTTP response.

Business rules should be testable without starting an HTTP server or database. Persistence and external APIs should sit behind narrow ports where substituting them improves testing or enables a real boundary. Avoid abstractions that merely rename a one-line call.

## 6. Make errors predictable

Define a stable public error envelope with a machine-readable code, safe message, optional field details and request/correlation identifier.

Use correct HTTP status semantics. Do not expose stack traces, SQL errors, file paths, dependency details, secrets or internal class names in public responses. Log diagnostic context separately with redaction.

Distinguish validation, authentication, authorization, not found, conflict, rate limit, dependency failure, timeout and unexpected server errors.

## 7. Make side effects deliberate

Define transaction boundaries around business operations that must be atomic. External side effects should not be performed inside a database transaction unless the design explicitly handles their failure and retry semantics.

Use idempotency for operations where clients or infrastructure may retry. For long-running work, define ownership, retry, dead-letter, deduplication and observability. A background worker or message broker is not a default dependency for a small synchronous service.

## 8. Authentication is not authorization

Authentication establishes who or what is calling. Authorization decides whether that principal may perform an action on a specific resource in the current context.

Check permissions at the server-side use-case/resource boundary. Prevent broken object-level authorization, tenant crossover and mass assignment. Never trust client-supplied user IDs, tenant IDs, roles or ownership assertions without verifying them against authenticated context and server-side data.

Document session/token lifecycle, revocation, service identities, key rotation, CSRF protections where cookies are used, and audit needs in the project security model.

## 9. Secure defaults and resource limits

Apply least privilege, secure headers where applicable, allowlisted CORS, request/body limits, timeouts, rate limiting, safe file handling, dependency hygiene and secret redaction. Do not log access tokens, passwords, session cookies, full sensitive payloads or unnecessary personal data.

Do not assume an in-process rate limiter is sufficient across multiple instances. Distributed limits require a separately designed shared store or gateway control.

## 10. Reliability and operability are part of correctness

A service needs validated configuration and explicit startup failure on invalid config; liveness and readiness semantics; structured logs with request IDs and redaction; timeouts and cancellation for downstream operations; bounded retries with backoff and jitter only where safe; graceful shutdown and in-flight request draining; deployment/rollback and owner documentation; and meaningful metrics/traces and actionable alerts when the deployment platform supports them.

A health check must not reveal secrets, configuration values or internal topology.

## 11. Test behaviour at several boundaries

Use fast unit tests for domain/application rules; HTTP injection/integration tests for route, validation and error semantics; database integration tests when a real database is selected; contract tests where client/service compatibility matters; and end-to-end tests for critical flows.

Test negative paths, authorization boundaries, retries, idempotency, concurrency and failure recovery. A successful happy path is not a security or reliability test.

## 12. Keep service APIs explicit

Use stable request/response contracts, consistent pagination and filtering, documented status/error semantics, versioning when compatibility requires it, and explicit idempotency rules. Do not leak ORM entities or internal domain objects into public responses.

API governance across REST, GraphQL, webhooks and events belongs to the separate API Architecture domain.

## 13. Measure before optimising

Use representative workloads and record throughput, latency percentiles, error rate, resource saturation and dependency timings. Profile first. Do not make throughput claims based on generic framework benchmarks as a substitute for the application's workload.

## 14. Preserve operational simplicity

Prefer the fewest moving parts that safely satisfy requirements. Do not introduce microservices, queues, caches, service meshes, event sourcing, CQRS, custom plugin systems or multiple persistence layers without a measurable need and an accountable owner.

## Quality gate

A production backend change is not complete until correctness, input validation, authz, privacy, safe errors, tests, resource limits, operational health and rollback/handover have been considered and evidenced.
