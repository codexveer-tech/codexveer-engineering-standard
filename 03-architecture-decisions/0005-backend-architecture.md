# Backend ADR-0005: Node.js + Fastify Backend Architecture

- **Status:** Accepted
- **Date:** 1 January 2027
- **Owner:** Codexveer engineering leadership
- **Scope:** Accepted baseline for the Codexveer Backend Engineering domain and its existing Node + Fastify starter
- **Supersedes:** [ADR-0004 — Node.js + Fastify starter proposal](0004-backend-node-fastify-proposal.md)
- **Frontend contracts:** [Frontend ADR-0002 — React + Vite](0002-frontend-architecture.md) and [Frontend ADR-0003 — Next.js](0003-frontend-nextjs.md)

## Context

The backend cookbook is maintained as two guides: the normative Production-Ready Node.js + Fastify + TypeScript Architecture Guide and the non-normative Distributed Backend & Runtime Engineering Practices companion. The normative guide explains implementation beneath this ADR; the companion is educational and cannot add mandatory packages or platform decisions. The seven former cookbook chapters were consolidated and retired in the Step 2 documentation update.

The Backend Engineering domain already contains principles, a technology comparison, a seven-chapter cookbook and a CI-verified Node + Fastify proof-of-concept starter. The starter demonstrates the HTTP lifecycle, health endpoints, a tasks feature, Helmet, rate limiting, Pino logging, TypeBox, Vitest injection tests and a frozen pnpm lockfile. It is the implementation to extend; this decision does not authorize a second starter or a rebuild.

The React + Vite and Next.js frontend architectures are complete. Their authentication endpoints, success payloads, cookie/bearer modes, CSRF requirements and API access pattern are frozen. The backend must implement that wire contract verbatim. It must not redesign either frontend contract.

This ADR accepts the existing Node + Fastify direction and locks the backend domain's baseline. It does not choose a database, ORM, identity provider, cloud platform, hosting provider, API gateway, message broker or organisation-wide observability platform.

## Decision

Adopt **Node.js 26 Active LTS + TypeScript strict mode + Fastify 5.12.x** as the accepted backend baseline. Use a feature-oriented modular monolith, TypeBox-authored JSON Schema, Fastify's Type Provider and OpenAPI generation, Pino structured logging, and Vitest with Fastify's in-process injection API.

The decision applies to the Codexveer backend domain and the existing starter. It is not a claim that one HTTP framework is optimal for every workload. NestJS and Express remain documented alternatives in [Backend Technology Selection](../00-approved-standards/backend-technology-selection.md) when concrete team or product constraints justify a different choice; do not re-open that comparison as part of this implementation.

## Decisions locked

### 1. Runtime, package manager and language

| Concern | Accepted decision |
|---|---|
| Runtime | **Node.js 26 Active LTS**. Use Node 26 in local toolchain configuration and CI. Do not move this starter to Node 24. |
| Package manager | **pnpm only**, with the committed lockfile and `pnpm install --frozen-lockfile` in CI. The current starter uses pnpm 10.34.9. Do not use npm, Yarn or npx. |
| Language | TypeScript strict mode with `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride` and `verbatimModuleSyntax`. |
| Compiler and dependencies | Pin the tested package snapshot in the starter manifest and lockfile. Upgrade through reviewed dependency changes and CI; a lockfile snapshot is not a permanent version guarantee. |

The repository's backend starter already pins Node 26 in `.nvmrc`, declares Node `>=26.0.0` in `package.json`, and has the strict compiler flags above. Node.js 26 entered LTS in October 2026 and is the LTS line for this target. Re-check the official release policy when the project changes its runtime target.

### 2. Framework and service architecture

- **Framework:** Fastify 5.12.x. Use Fastify's plugin encapsulation, built-in Pino integration, schema-driven validation/serialization and `fastify.inject()` for HTTP tests.
- **Minimum patched version:** use **Fastify 5.12.10 or later** within the accepted 5.12.x line. The starter must remain at 5.12.10 or later; 5.12.7 was the pre-auth baseline and is below the accepted security floor. Fastify 5.12.9 and 5.12.10 contain security fixes for high-severity advisories affecting earlier versions. Do not treat the existing 5.12.7 lockfile snapshot as the accepted security baseline.
- **Architecture:** modular monolith, organised by business feature. Each feature owns its domain, application, infrastructure and HTTP adapter:
  ```text
  src/features/<feature>/
    domain/
    application/
    infrastructure/
    http/
  ```
- Keep the existing `src/app/` composition root and `src/server.ts` process entry point. Shared code belongs outside feature folders: `src/lib/`, `src/config/`, `src/types/` and `src/testing/`.
- Do not replace `src/features/` with `src/modules/`. Do not introduce NestJS-style modules or rebuild the existing `tasks` feature.
- Dependency direction is mandatory:
  - A feature never imports another feature.
  - Shared code never imports from `src/features/`.
  - Feature code does not import from the composition root (`src/app/`) or from `src/config/`; dependencies and configuration are supplied by the composition root.
  - Enforce boundaries with ESLint `import/no-restricted-paths` and `import/no-cycle`. Keep negative lint tests for each forbidden import direction.

### 3. Schemas and OpenAPI contract

- **Backend schema authoring:** TypeBox, using JSON Schema and `@fastify/type-provider-typebox` for route request/response inference. Fastify validates requests and serializes responses from declared schemas.
- **OpenAPI:** Production services use `@fastify/swagger` to generate the specification from the same TypeBox route schemas used for runtime validation. The starter generates `src/api/openapi.json` this way and serves it at `/openapi.json` ([ADR-0008](0008-api-contract-openapi.md)).
- **Frontend validation remains Zod.** Do not switch backend validation to Zod. Do not introduce a second backend schema-authoring library or independently hand-maintain a second API schema.
- Runtime validation at HTTP trust boundaries is mandatory; TypeScript types alone do not validate incoming requests.
- Publish response schemas as well as request schemas. Keep internal entities and password/session secrets out of public response schemas.

The existing starter uses TypeBox 1.x and `@fastify/type-provider-typebox` 6.x. The provider's compatibility table supports Fastify 5. The existing manifest currently pins TypeBox 1.1.14 and provider 6.3.1; retain compatible pinned versions and verify them on dependency updates.

### 4. Frozen authentication wire contract

The backend implements these four endpoints exactly. The response shapes below are successful response bodies; `204` means no body.

| Endpoint | Cookie mode (default) | Bearer mode (fallback) |
|---|---|---|
| `POST /auth/login` | Flat `{ user }` response and HttpOnly session cookies | Flat `{ user, accessToken, refreshToken }` response |
| `GET /auth/me` | Flat `{ user }` response | Flat `{ user }` response |
| `POST /auth/refresh` | `204 No Content`, with rotated cookies | Flat `{ accessToken, refreshToken }` response ([ADR-0012](0012-bearer-refresh-token-rotation.md)) |
| `POST /auth/logout` | `204 No Content`, with cookies cleared | `204 No Content`, with the server-side session/tokens revoked |

The request contract remains:

- `POST /auth/login` receives `{ email, password }`.
- `GET /auth/me` receives the selected session cookie or bearer `Authorization` header.
- Bearer-mode `POST /auth/refresh` receives `{ refreshToken }`; cookie-mode refresh uses the session cookie and returns no JSON body.
- `POST /auth/logout` revokes the active session in the selected mode and returns no JSON body.

The public `user` object follows the frontend `User` type: `{ id: string, email: string, name: string, role: "admin" | "user" | "manager" }`. Never return password hashes, session identifiers or refresh-token secrets inside `user`.

**All `/auth/*` success responses are flat. Do not wrap them in `ApiResponse<T>`.** The frontend login flow reads `r.user` directly from the raw response; an envelope around an auth response would break that flow. Cookie-mode refresh and logout are 204 responses and must not be parsed as JSON.

Cookie mode is the default. Bearer mode is a fallback selected as one deployment mode; cookie and bearer flows are not simultaneously active for the same client configuration.

### 5. Session mechanism — Option A accepted

Choose **Option A: stateful opaque server-side sessions**.

- Cookie-mode login creates a server-side session record and sets an opaque HttpOnly session cookie.
- The session repository is behind a backend feature port. The starter now uses a Drizzle/PostgreSQL implementation; [Database ADR-0006](0006-database-default-postgresql.md) owns the engine, schema and migration policy.
- Revocation is immediate: deleting/revoking the session record invalidates that session.
- Cookie-mode refresh rotates the opaque session cookie and returns `204 No Content`.
- Logout deletes/revokes the session record and clears the cookie, returning `204 No Content`.
- Bearer mode is a compatibility fallback. It uses short-lived access tokens, with the server-side session record as the refresh/revocation anchor; refresh returns `{ accessToken, refreshToken }` and each refresh token works once ([ADR-0012](0012-bearer-refresh-token-rotation.md)).
- Backend ADR-0005 does not select database technology. The existing starter's PostgreSQL implementation follows Database ADR-0006 and is maintained in the Database Engineering domain. Do not add MongoDB to the starter; MongoDB requires an accepted project election ADR under Database ADR-0007. Do not choose a token-signing algorithm or external identity provider in this ADR.

**Rationale:** cookie-first is the frontend default; opaque sessions support immediate revocation without waiting for a stateless token to expire; each session is represented by an auditable server-side record; and a modular monolith does not currently require the extra machinery of stateless JWT sessions. The same session record can anchor the bearer fallback without changing the frontend wire contract.

### 6. CSRF, cookies and browser security

- Cookie-mode state-changing requests use the double-submit CSRF pattern.
- The backend issues a JavaScript-readable, non-HttpOnly `csrf_token` cookie before the first login and refresh requests. It rotates the readable token on refresh.
- Cookie-mode state-changing requests must include `X-CSRF-Token`; the backend validates it and rejects a missing or invalid token with `403`.
- Session cookies are HttpOnly and are configured with `Secure` and `SameSite` attributes appropriate to the deployment. The CSRF cookie remains readable by the frontend; do not mark it HttpOnly.
- Production services should use the official `@fastify/cookie` plugin for cookie handling. The minimal starter uses a small local parser/serializer to keep the demo dependency graph small. Use Argon2id for password hashing; the Node 26 starter uses the runtime's asynchronous native Argon2id API. Never store plaintext passwords.
- Keep `@fastify/helmet` enabled. Keep `@fastify/rate-limit` enabled and apply suitable limits to authentication and other abuse-sensitive routes.
- Production services should use the official `@fastify/cors` plugin with `credentials: true` and an explicit origin allowlist. The minimal starter uses a narrowly scoped Fastify hook. Never use wildcard origin reflection with credentialed browser requests; preflight must reflect only allowed origins.
- The browser path accepts credentialed requests from the Vite app and Next.js Client Components. The Next.js Server Component path also works server-to-server with the incoming session cookies forwarded by the frontend's authenticated server fetch helper. CORS is a browser policy, not an authorization mechanism.
- The backend remains the authorization boundary for every request, regardless of frontend redirects or client-side state.

### 7. Error and success envelopes

Use one error shape for every endpoint:

```ts
export type ApiError = {
  message: string;
  code: string;
  details?: Record<string, unknown>;
};
```

- Error responses send this `ApiError` object directly as the response body; do not nest it under another `error` property or wrap it in `ApiResponse<T>`.
- For non-auth success responses, `ApiResponse<T>` may be used where a response envelope is useful:
  ```ts
  export type ApiResponse<T> = {
    data: T;
    message: string;
    status: number;
    success: boolean;
  };
  ```
- `ApiResponse<T>` is optional for non-auth successes. Route schemas document the actual success response for each endpoint.
- The four `/auth/*` success routes remain flat as specified in §4. Do not create a second error shape for authentication.

### 8. Logging and request correlation

- Use Fastify's built-in Pino integration and structured JSON logs.
- Use `x-request-id` for request correlation and retain the request identifier in safe operational diagnostics.
- Redact `Authorization`, `Cookie`, passwords and refresh tokens from logs.
- Never log raw request bodies for authentication routes. Do not log password hashes, opaque session values, CSRF values or token material.
- Log errors with safe metadata; avoid serializing credentials or entire auth request objects.

### 9. Testing and quality gates

- Use Vitest for unit and integration tests and `fastify.inject()` for HTTP route tests without opening a network port.
- Integration-first testing is the baseline. Coverage must be explicitly enabled in the Vitest configuration with a **70% statement-coverage threshold**.
- Test every auth route in cookie and bearer modes. Assert that auth success responses are flat and that 204 responses have no body.
- Test password handling, session creation, session revocation, cookie attributes, CSRF issuance/rotation/validation and the 403 failure case.
- Test CORS preflight from an allowed credentialed frontend origin and from a disallowed origin.
- Include a POST-with-JSON-body `401 → refresh → replay` integration scenario. Assert that the replay delivers the original request body intact; this mirrors the frontend's existing ky 2 refresh-and-replay contract.
- Keep the ESLint boundary rules and negative tests described in §2. A feature-to-feature import, shared-to-feature import, or feature import from `src/config/` or `src/app/` must fail lint.
- Required starter commands are `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm lint`, `pnpm test` and `pnpm build`. CI uses the frozen lockfile.

### 10. What does NOT change from the frontend contract

This backend decision implements, and does not redesign, the frontend contracts:

1. The four auth endpoints, HTTP methods and successful response shapes in §4 remain exactly as defined by frontend ADR-0002 and ADR-0003.
2. Cookie mode remains the default; bearer mode remains the fallback. Only one is active per client/deployment configuration.
3. The readable `csrf_token` cookie is issued before cookie-mode login/refresh and is sent as `X-CSRF-Token` on state-changing requests; it rotates on refresh.
4. The Next.js Hybrid decision remains: Server Components call the API server-to-server (`publicServerFetch` for public data and `authedServerFetch` forwarding cookies for authenticated data); Client Components and the Vite app call the API directly from the browser through ky 2 (`ApiService`).
5. Browser API requests use credentialed CORS from explicit frontend origins. Server-to-server authenticated calls forward the session cookies.
6. API base environment names remain `VITE_API_URL` (Vite browser client), `NEXT_PUBLIC_API_URL` (Next.js browser client) and server-only `API_URL` (Next.js server runtime). They identify the same backend base URL for a given deployment.
7. Backend schemas are authored with TypeBox and exposed through generated OpenAPI; frontend runtime validation remains Zod.
8. Auth success responses remain flat. `ApiError` remains the shared error shape. No frontend endpoint, response, cookie or request-header changes are authorised by this ADR.

## Consequences

- Backend Engineering has an accepted baseline and a clear implementation target for the existing starter.
- The current Node + Fastify starter is extended in place; no second starter is created.
- User, session and task repositories now persist through Drizzle/PostgreSQL in the existing starter. The backend feature ports remain the application boundary.
- The starter Fastify pin is now `5.12.10`, meeting the accepted minimum patched version.
- The starter error handler returns direct `ApiError` bodies, not nested `{ error: ... }` objects.
- The starter Vitest configuration enables V8 coverage and enforces the 70% statement threshold.
- The starter uses Node 26's native Argon2id API and narrowly scoped local cookie/CORS adapters and the official Swagger plugin. Production services should also use the official Fastify cookie and CORS plugins.
- This ADR does not select additional database, ORM, cloud/hosting, identity provider, broker, Redis cache or tracing platform technology. PostgreSQL/Drizzle is selected separately by Database ADR-0006.

## Out of scope

- Database engine, ORM, schema/migration strategy, durable session storage, indexes, backups and recovery remain owned by `01-cookbooks/database/`; see Database ADR-0006 (PostgreSQL default) and ADR-0007 (MongoDB election alternative). The starter now implements the accepted PostgreSQL path.
- Hosting, deployment, cloud account, infrastructure, gateway and organisation-wide CI/CD.
- Queues, transactional outbox, Redis cache, OpenTelemetry, circuit breakers and other advanced distributed-runtime capabilities. These remain educational or project-specific practices, not default starter requirements.
- External identity-provider/SSO selection and enterprise identity governance.
- Any change to frontend ADR-0002 or ADR-0003. A proposed change to either frontend contract must be submitted as a separate ADR proposal; do not edit those frontend decisions inline.

## Review triggers

Review this ADR when a real backend project introduces requirements that materially change the accepted runtime/framework or service boundaries; when Node.js or Fastify support/security status changes; when the frozen frontend auth/API contract changes through its own ADR process; or when Database Engineering supplies a persistence decision. Keep any database decision in its own domain.

## Official references

- [Node.js releases and support policy](https://nodejs.org/en/about/previous-releases) — Node.js 26 LTS status and supported-release guidance.
- [Node.js release schedule](https://nodejs.org/en/blog/announcements/evolving-the-nodejs-release-schedule) — Node.js 26 LTS transition and maintenance timeline.
- [Fastify releases](https://github.com/fastify/fastify/releases) — Fastify 5.12.x releases.
- [Fastify GHSA-5jx6-q7gq-p2vm](https://github.com/fastify/fastify/security/advisories/GHSA-5jx6-q7gq-p2vm) — affected Fastify versions below 5.12.9; patched in 5.12.9.
- [Fastify GHSA-7qrp-hgc9-5878](https://github.com/fastify/fastify/security/advisories/GHSA-7qrp-hgc9-5878) — affected Fastify versions below 5.12.10; patched in 5.12.10.
- [Fastify validation and serialization](https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/).
- [Fastify plugins and encapsulation](https://fastify.dev/docs/latest/Reference/Plugins/).
- [Fastify testing](https://fastify.dev/docs/latest/Guides/Testing/).
- [TypeBox Fastify Type Provider](https://github.com/fastify/fastify-type-provider-typebox) — v6+ supports Fastify 5.
- [Fastify Swagger](https://github.com/fastify/fastify-swagger) — OpenAPI generation from Fastify route schemas.

## Changelog

- 2027-01-01: Accepted Node.js 26 + Fastify 5.12.x as the Codexveer backend-domain baseline; adopted Option A opaque server-side sessions and the frozen frontend auth/API contract; superseded backend proposal 0004.
- 2027-01-01: Extended the existing starter in place with the agreed cookie/bearer auth contract, opaque stateful sessions, native Argon2id hashing, CSRF validation, explicit credentialed CORS, protected dashboard routes, direct ApiError bodies, a minimal OpenAPI demonstration and a V8 coverage gate. Fastify was upgraded to 5.12.10.
- 2027-01-01: Replaced the starter's in-memory user, session and task repositories with Drizzle/PostgreSQL implementations under Database ADR-0006. The database ADR owns persistence, migrations and operational data policy; the backend auth wire contract remains unchanged.
- 2027-01-01: Consolidated the former cookbook chapters `01-service-foundations.md`, `02-modular-monolith-and-feature-modules.md`, `03-http-apis-validation-and-errors.md`, `04-authentication-authorization-and-tenancy.md`, `05-security-privacy-and-abuse-controls.md`, `06-testing-and-quality.md` and `07-reliability-observability-and-delivery.md` into the normative Production-Ready Node.js + Fastify + TypeScript Architecture Guide and the educational Distributed Backend & Runtime Engineering Practices companion. The normative guide controls implementation detail; the companion is non-normative.
- 2027-01-01: Corrected descriptive text about the starter's OpenAPI generation and the superseded proposal's number. No decision changed.
