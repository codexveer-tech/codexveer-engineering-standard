# Production-Ready Node.js + Fastify + TypeScript Architecture Guide

**Status:** Normative implementation guide  
**Authority:** Backend ADR-0005 is the accepted decision record. This guide defines how to implement it. Where a sentence conflicts with ADR-0005, ADR-0005 wins.  
**Companion:** [Distributed Backend & Runtime Engineering Practices](Distributed%20Backend%20%26%20Runtime%20Engineering%20Practices.md) is educational only and does not add mandatory defaults.

## How to read this guide

**Why it exists.** So that every backend service is built the same way: a person who has read one can find their way around the next.

Read sections 1 to 4 for the shape of a service, then the section for what you are changing. Section 15 is the checklist before review.

## 1. Purpose and decision hierarchy

This is the implementation source of truth for Codexveer Node.js backend services covered by Backend ADR-0005. It turns the accepted runtime, framework, feature boundaries, contracts, security requirements and quality gates into a repeatable implementation approach.

Use the following hierarchy:

1. Approved company standards and accepted ADRs.
2. This normative architecture guide.
3. Project-specific accepted ADRs and blueprints, provided they do not silently override company policy.
4. The educational companion, learning resources and examples.

The companion explains distributed-runtime concepts and trade-offs. It is not a second list of mandatory infrastructure, packages or services.

## 2. Accepted technology baseline

| Concern | Baseline |
|---|---|
| Runtime | Node.js 26 Active LTS |
| Language | TypeScript strict mode |
| Package manager | pnpm 10; committed lockfile; frozen install in CI |
| HTTP framework | Fastify 5.12.x; security floor 5.12.10 or later |
| Runtime HTTP schemas | TypeBox-authored JSON Schema |
| Fastify type inference | `@fastify/type-provider-typebox` |
| API description | OpenAPI generated from route schemas using the Fastify Swagger integration |
| Logging | Fastify's Pino integration; structured JSON in production |
| Tests | Vitest, Fastify `inject()`, and explicit 70% statement coverage gate |
| Password hashing | Argon2id |
| Default architecture | Feature-oriented modular monolith |

Do not interpret this table as a dependency installation command. Add a package only when the service uses it, pin a compatible version, update the pnpm lockfile through pnpm and verify the frozen install. Do not hand-edit lockfile package graphs.

Use the exact package-manager version already pinned in the project. Never mix npm, Yarn and pnpm lockfiles. Do not use `npx`; use `pnpm exec` when a package executable is required.

## 3. Service shape and process lifecycle

Keep the process entry point separate from application composition:

- `src/server.ts` reads validated configuration, constructs the app, starts listening and owns process signal handling.
- `src/app/build-app.ts` constructs Fastify, registers shared plugins/hooks, wires feature dependencies and registers routes. It must be importable by tests without opening a socket.
- Feature code owns its use cases, invariants, ports and HTTP adapters.
- Shared infrastructure contains only genuinely cross-feature primitives.

The process should fail at startup if required configuration is invalid. Do not defer configuration errors until the first user request.

### Health semantics

- **Liveness** answers whether the process is alive and should remain running.
- **Readiness** answers whether the instance can accept the work assigned to it.
- A startup probe may be useful for a slow initialization path, but is not mandatory for every service.

Health responses must not reveal credentials, environment values, internal hostnames, dependency topology or stack traces. Readiness checks must remain bounded; do not fan out a large set of expensive dependency checks on every probe.

### Graceful shutdown

On termination, mark the instance unready, stop accepting new work, allow bounded in-flight requests to complete, close owned resources, and exit before the platform's termination deadline. Close resources in reverse dependency order. A shutdown path must be idempotent.

### The life of a request

What happens to `POST /api/v1/tasks` in the starter, in order. A failure at any step ends the request with an `ApiError`.

```mermaid
flowchart TB
  A["Request"] --> B["CORS check"]
  B -->|"origin denied"| X["ApiError response"]
  B --> L["Rate limit"]
  L -->|429| X
  L --> C["Session check<br/>before the body is read"]
  C -->|401| X
  C --> D["Parse and validate<br/>against the route schema"]
  D -->|400| X
  D --> E["CSRF check<br/>cookie mode, state changes"]
  E -->|403| X
  E --> F["Route handler, service, repository"]
  F -->|"domain or database error"| X
  F --> G["Serialize with the response schema"]
  G --> H["Response, with x-request-id and no-store"]
```

Keep this order: the rate limit comes before the session check, so requests without a valid session are counted too. A feature's session hook uses `preParsing`, which runs after the limit and still before the body is read.

## 4. Feature-oriented modular monolith

Start with one deployable application and explicit business-feature boundaries. Use this structure for a feature with enough responsibilities to justify the layers:

```text
src/
  app/
    build-app.ts
  config/
    config.ts
  features/
    <feature>/
      domain/
      application/
      infrastructure/
      http/
  lib/
  types/
  testing/
  server.ts
```

The existing starter's `src/features/tasks/` is the vertical-slice example. Extend the same project and structure; do not create `src/modules/`, a second starter, or a framework-within-a-framework.

```mermaid
flowchart LR
  H["http/<br/>routes and schemas"] --> A["application/<br/>use cases"]
  I["infrastructure/<br/>database code"] --> P["domain/<br/>types, rules, ports"]
  A --> P
  R["app/build-app.ts<br/>wires everything"] -.-> H
  R -.-> I
```

Arrows show who may import whom. The domain imports none of the other layers, so you can test its rules without a server or a database. To see all four layers change together, follow the [worked example](examples/complete-a-task.md).

### Layer responsibilities

| Layer | Owns | Must not own |
|---|---|---|
| `domain/` | Domain types, invariants, policies and pure domain behaviour | Fastify, HTTP objects, environment reads, database SDKs |
| `application/` | Use cases, orchestration, authorization decisions and ports | HTTP serialization, framework lifecycle |
| `infrastructure/` | Implementations of repository/external-system ports | Public route semantics or hidden cross-feature access |
| `http/` | Fastify routes, schemas, authentication context mapping and status/DTO mapping | Business workflows or direct persistence queries |

Do not create empty layers to satisfy a template. Create an abstraction when it protects a real dependency boundary, supports a meaningful test seam or expresses an application/domain contract.

### Dependency rules

- A feature never imports another feature's internals.
- Shared code never imports feature code.
- Feature code never imports from `src/app/` or `src/config/`; the composition root supplies dependencies.
- Domain and application layers do not depend on Fastify, TypeBox runtime request objects, ORM entities or cloud SDKs.
- Infrastructure implements ports defined inward; it does not reverse the dependency direction.
- Routes do not reach into repositories directly.

Enforce import boundaries with ESLint rules such as `import/no-restricted-paths` and `import/no-cycle`. Add negative checks so forbidden import directions fail CI. A rule that exists only in documentation is not an enforced boundary.

### When a separate service is justified

Do not split a feature into a network service merely because it has a folder or a team wants independent code ownership. Consider extraction only when evidence supports independent scaling, deployment, data ownership, fault isolation, regulatory boundary or team operation. Record the additional network, identity, retry, observability, compatibility and consistency costs in an ADR.

## 5. Configuration and secrets

Parse environment values once during startup into a validated, typed configuration object.

- Validate ports, URLs, enums, numeric bounds and required values.
- Fail fast on missing/invalid required configuration.
- Keep configuration reads out of domain and feature code.
- Separate non-secret configuration from secret material.
- Never commit real secrets or production `.env` files.
- Use the platform-approved secret injection mechanism; the backend standard does not choose a cloud provider or secret manager.
- Do not log secret values during startup or configuration diagnostics.

Provide safe local defaults only for local development. Demo credentials must be clearly marked as local-only and replaced through environment configuration before any shared deployment.

## 6. HTTP routes and contracts

Every route must make its public contract explicit:

- HTTP method and stable resource path.
- Authentication requirement and resource-level authorization policy.
- Path, query, header and body schemas.
- Success response schema and HTTP status.
- Stable public error codes and safe messages.
- Pagination, filtering, sorting and maximum page-size semantics where relevant.
- Idempotency and concurrency semantics for retryable commands.

Use resource-oriented paths and correct HTTP methods. A command-style route is acceptable when it represents a genuine operation that cannot be modelled clearly as a resource transition.

### Runtime validation

TypeScript types do not validate network input. Validate every HTTP trust boundary at runtime. Use TypeBox to author JSON Schema and Fastify's Type Provider to infer route types from those schemas.

- Validate path, query, headers and body.
- Reject unknown writable fields where appropriate; avoid mass assignment.
- Enforce request/body/header size bounds before expensive work.
- Do not perform database lookups in schema compilation/validation.
- Keep business and authorization checks in application/use-case boundaries.
- Declare response schemas as well as request schemas so secrets and internal fields cannot leak accidentally.

Never compile arbitrary client-supplied schemas.

### OpenAPI

Production services generate OpenAPI from the same route schemas used for runtime validation with the Fastify Swagger integration. The existing starter does this and commits the result at `src/api/openapi.json`.

Frontend runtime validation remains Zod. The backend owns TypeBox/JSON Schema; the frontend contract process checks that the published API description and frontend schemas remain aligned.

## 7. Success and error responses

All four authentication endpoints keep the exact flat shapes defined by the frontend ADRs and Backend ADR-0005. Do not wrap auth success responses in `ApiResponse<T>`.

Use the shared error type:

```ts
export type ApiError = {
  message: string;
  code: string;
  details?: Record<string, unknown>;
};
```

Return the `ApiError` object directly as the response body. Do not nest it below `error`, and do not return a stack trace, SQL details, file paths, framework internals or secret values.

For non-auth success responses, `ApiResponse<T>` is optional:

```ts
export type ApiResponse<T> = {
  data: T;
  message: string;
  status: number;
  success: boolean;
};
```

Use one consistent error mapper for domain/application errors, validation failures, not-found routes and unexpected failures. Unexpected errors should be logged with redacted diagnostic context while callers receive a safe 500 response.

### Status semantics

| Status | Meaning |
|---|---|
| 200 | Successful request with representation |
| 201 | Resource created |
| 202 | Work accepted for asynchronous processing |
| 204 | Successful operation with no response body |
| 400 | Malformed or invalid request |
| 401 | Missing, invalid or expired authentication |
| 403 | Authenticated or validly identified request is not permitted; invalid CSRF is also rejected |
| 404 | Resource absent or deliberately concealed |
| 409 | Conflict with current state or duplicate command |
| 422 | Semantically invalid content when the documented API convention distinguishes it from 400 |
| 429 | Rate limit exceeded |
| 5xx | Unexpected service/dependency failure |

A 204 response has no body. Clients must not parse it as JSON.

## 8. Authentication and authorization contract

Authentication identifies the principal. Authorization decides whether that principal may perform an action on the requested resource in the current context. These are separate decisions.

The backend must implement the frontend's frozen contract:

| Endpoint | Cookie mode (default) | Bearer mode (fallback) |
|---|---|---|
| `POST /auth/login` | Flat `{ user }`; set HttpOnly session cookies | Flat `{ user, accessToken, refreshToken }` |
| `GET /auth/me` | Flat `{ user }` | Flat `{ user }` |
| `POST /auth/refresh` | `204`, rotate cookies | Flat `{ accessToken, refreshToken }`; a used token ends the session |
| `POST /auth/logout` | `204`, clear cookies and revoke session | `204`, revoke session |

Login request: `{ email, password }`. Bearer refresh request: `{ refreshToken }`. The public user is `{ id, email, name, role }`, where role is one of `admin | user | manager`. Never expose password hashes, session IDs, CSRF material or refresh secrets.

Cookie mode is the default. Bearer mode is a fallback selected as a deployment/client mode; do not run both flows simultaneously for one client configuration. The cookie mode uses opaque, stateful sessions stored behind a repository port. Revocation is server-side and immediate. The starter stores users, sessions, audit events and tasks in PostgreSQL through Drizzle repositories; see [Database ADR-0006](../../../03-architecture-decisions/0006-database-default-postgresql.md).

#### Cookie mode, step by step

```mermaid
sequenceDiagram
  participant B as Browser
  participant A as API
  participant D as Database
  B->>A: GET /auth/csrf
  A-->>B: csrf_token cookie
  B->>A: POST /auth/login with X-CSRF-Token
  A->>D: check password, store session hash
  A-->>B: HttpOnly session cookie, new csrf_token
  B->>A: GET /auth/me with cookies
  A->>D: find the session
  A-->>B: user
  B->>A: POST /auth/logout with X-CSRF-Token
  A->>D: revoke the session
  A-->>B: 204, cookies cleared
```

### Cookie and CSRF rules

- Session cookies are HttpOnly and use Secure and SameSite attributes appropriate to the deployment.
- The `csrf_token` cookie is intentionally JavaScript-readable; it is not HttpOnly.
- Issue a signed double-submit CSRF value before the first cookie-mode login or refresh request.
- Every cookie-mode state-changing request carries the matching `X-CSRF-Token` header.
- Compare values safely and reject missing/invalid tokens with 403.
- Rotate the CSRF value when the session refreshes.
- Keep CORS origin allowlists explicit and credentials-enabled. Wildcard origins are invalid with credentials.
- CORS is a browser boundary, not an authorization control.

For Next.js Server Components, the frontend's authenticated server-side fetch path forwards incoming cookies to the backend. Vite and Next.js Client Components use credentialed browser requests with the allowlisted origins. Do not alter frontend ADR-0002 or ADR-0003 to implement the backend.

### Persistence decision and boundary

Database persistence is governed by [Database ADR-0006 — PostgreSQL default](../../../03-architecture-decisions/0006-database-default-postgresql.md). The existing Node + Fastify starter ships the PostgreSQL 18.x path using Drizzle, pg through @fastify/postgres, Drizzle Kit migrations and Testcontainers. MongoDB is documentation-only until an accepted project election ADR under [Database ADR-0007](../../../03-architecture-decisions/0007-database-mongodb-alternative.md). The backend owns repository ports; engine-specific implementations remain in the owning feature infrastructure folder. The DB client/schema layer never imports feature modules.

### Authorization rules

- Authorize every protected action on the server.
- Check permissions against the authenticated principal and loaded resource.
- Do not trust a user ID, tenant ID, role, price, owner or scope sent in a request body.
- Deny by default when the permission decision cannot be made.
- Prevent BOLA/IDOR and cross-tenant access.
- Test both the positive permission and the negative/other-user case.

Do not invent an external identity provider, SSO provider or organisation-wide role model in the starter.

## 9. Security, privacy and abuse controls

At minimum, consider:

- Helmet/security headers and explicit credentialed CORS allowlists.
- Per-route rate limits appropriate to login, refresh, expensive reads and other abuse-sensitive work.
- Request, header and body size limits; bounded concurrency; request and downstream timeouts.
- Safe schemas and serializers; allowlisted writable fields; output minimisation.
- Password hashing with Argon2id; never plaintext or reversible encryption.
- Opaque session/refresh secrets generated from cryptographically secure randomness and stored as hashes.
- CSRF protection for cookie-based state-changing requests.
- Redaction for `Authorization`, `Cookie`, `Set-Cookie`, passwords, access tokens, refresh tokens, CSRF tokens and sensitive personal data.
- No raw auth request-body logging.
- Reproducible installs and prompt remediation of security advisories.
- Privacy-aware retention for logs and traces; operational telemetry is data too.

Do not assume an in-process rate limiter protects a multi-instance deployment. A shared limiter or gateway policy requires a separately owned decision.

## 10. API schema and feature testing

Use Vitest for unit and HTTP integration tests. Build the app without listening and exercise the actual Fastify pipeline with `app.inject()`.

| Test layer | Proves |
|---|---|
| Domain/application unit | Invariants, permissions and use-case behaviour |
| HTTP integration | Validation, route registration, response serialization, headers and error mapping |
| Persistence integration | Real-engine transactions, migrations and isolation after a database is separately selected |
| Contract | OpenAPI and consumer/provider compatibility |
| End-to-end | Critical user/business flow through the deployed service boundaries |

Required starter quality gate:

```bash
pnpm install --frozen-lockfile
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

Coverage must be enabled in Vitest with a 70% statement threshold. A threshold is a guardrail, not proof of quality; tests still need meaningful assertions.

Auth tests must cover both cookie and bearer modes, flat success bodies, empty 204s, password handling, session creation/revocation, cookie attributes, CSRF issuance/rotation/failure, allowed and disallowed CORS, protected resource access, and a JSON-body POST that receives 401, refreshes, and replays the exact original body.

Also test invalid inputs, missing auth, wrong-owner/tenant access, 404/409 behavior, rate limiting, startup config errors and safe unexpected-error responses. Tests use synthetic fixtures only.

## 11. Logging and request correlation

Use Fastify's Pino integration. Production logs are structured JSON. Each request has a correlation ID, returned as `x-request-id` where applicable and included in safe diagnostic fields.

Useful log fields can include request ID, route template, method, status, duration and safe principal metadata. Redact credentials before serialization. Never log full auth bodies, password hashes, session cookies, bearer tokens or CSRF secrets. Do not expose those values through error responses.

Metrics/tracing platforms and vendors are not selected by this guide. Capture enough safe measurements to identify traffic, latency, error rate, saturation and failing dependencies when the product's operations design supports them.

## 12. Background work and side effects

Keep a small synchronous service synchronous until measured needs require background execution. For long-running work, define ownership, acceptance response, status visibility, idempotency, bounded retries, duplicate handling and failure/dead-letter operations.

Do not introduce a broker, scheduler platform, cache, outbox or distributed lock by default. A queue does not make a workflow reliable unless retries, idempotency, poison-message handling and operator visibility are deliberately designed.

## 13. Performance, reliability and delivery

- Measure representative application routes and dependencies before tuning.
- Watch latency percentiles, error rate, saturation and dependency timings.
- Set explicit timeouts; propagate cancellation when practical.
- Retry only transient failures where the operation is safe to repeat; use bounded backoff and jitter.
- Bound pagination, payload size, concurrency, resource consumption and expensive work.
- Keep health checks small and non-sensitive.
- Implement graceful shutdown and document restart/rollback expectations.
- Pin runtime/package versions, update through reviewed lockfile changes and run the exact checks above.
- Assign an owner for operational configuration, security remediation, incident handoff and support.

Hosting, container, infrastructure, cloud and CI/CD provider decisions belong to DevOps/Cloud Engineering. Database engine, schema, migrations, backups and durable session stores belong to Database Engineering.

## 14. Explicit exclusions

This guide does not choose a database/ORM, cloud provider, hosting platform, container orchestrator, identity/SSO provider, API gateway, message broker, Redis, OpenTelemetry vendor, observability platform or multi-service topology. It does not authorise a second backend starter, a NestJS module system, frontend contract changes or modifications to frontend ADR-0002/0003.

## 15. Implementation review checklist

Before approving a backend change, confirm:

- [ ] The accepted Node/Fastify runtime and lockfile are respected.
- [ ] The feature boundary and dependency direction are clear and enforced.
- [ ] Configuration is validated once; secrets are never committed or logged.
- [ ] Every external input is runtime-validated and every response has a safe shape.
- [ ] Auth and authorization run server-side on each protected action.
- [ ] The frozen auth contract, cookie flags, CSRF and CORS rules are preserved.
- [ ] Errors use direct `ApiError`; auth successes remain flat; 204 means no body.
- [ ] Logs are structured, correlated and redacted.
- [ ] Unit/HTTP/negative-path tests and the 70% statements threshold pass.
- [ ] Timeouts, resource limits, health, shutdown and rollback have been considered.
- [ ] No database, identity, hosting or future-domain decision is smuggled into the backend change.
- [ ] README, ADR, cookbook and operational handover are aligned.

## Common mistakes

| Mistake | What goes wrong | Do instead |
|---|---|---|
| Reading `process.env` inside a feature | Bad values show up on a user's request instead of at startup | Validate once and pass the configuration in (section 5) |
| Leaving out the response schema | Internal fields can reach the client | Declare a schema for every response (section 6) |
| Running the session check before the rate limit | Requests without a session are never counted | Keep the hook order in section 3 |
| Querying the database from a route | Rules cannot be tested without a server | Route to use case to repository (section 4) |
| Importing another feature's internals | Changing one feature breaks another | Share through a contract, enforced by lint (section 4) |

## References

Official sources. Where one disagrees with an accepted decision here, the decision applies until it is changed.

- [Fastify documentation](https://fastify.dev/docs/latest/)
- [TypeBox](https://github.com/sinclairzx81/typebox)
- [Pino](https://getpino.io/)
