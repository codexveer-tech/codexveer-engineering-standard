# Backend Technology Selection

**Status:** Proposed comparison · Last reviewed: 31 December 2026

This page records an initial evaluation for Node.js backend services. It does not declare a company-wide default. Re-check each version, support policy, licensing status and plugin compatibility before selecting a stack for a client project.

## 1. Runtime selection

| Runtime option | Strengths | Trade-offs / when it fits |
|---|---|---|
| Node.js + TypeScript | Shared language/tooling with React frontend teams; broad ecosystem; suitable for I/O-heavy APIs | Must plan CPU-heavy work, runtime validation and dependency maintenance |
| Python | Strong data/ML ecosystem and broad backend use | Separate language/tooling ecosystem from a TypeScript-first frontend team |
| Go | Compiled binaries, straightforward concurrency and deployment characteristics | Different language and ecosystem; use when runtime/deployment or team requirements justify it |
| Java/.NET | Mature enterprise ecosystems and structured application patterns | More platform/runtime choices and ecosystem overhead; appropriate for established enterprise teams |

The first Codexveer backend proof of concept uses Node.js. This is a candidate, not a rule that all backend services must use the frontend's language.

## 2. Node.js version policy

Use an Active LTS or Maintenance LTS release for production—not an Alpha, Current-only or end-of-life release. As of 31 December 2026, Node.js 26 (Lithium) is Active LTS; Node.js 24 is Maintenance LTS. Pin the major version in a toolchain file and run CI against the selected version.

Official support policy: https://nodejs.org/en/about/previous-releases

## 3. HTTP framework comparison

| Framework | Model | Strengths | Trade-offs | Good fit |
|---|---|---|---|---|
| **Fastify 5** | Plugin-oriented HTTP framework | Schema-driven validation/serialization, encapsulated plugins, TypeScript support, built-in Pino integration, HTTP injection tests | Team must define application/module conventions; schema/plugin ecosystem compatibility needs attention | Lean API services, modular monoliths and performance-conscious Node services |
| **NestJS** | Opinionated application framework | Modules, providers, dependency injection, guards/pipes/filters, platform adapters and strong conventions | More abstraction and framework surface; teams must learn and follow its lifecycle | Larger teams, complex modules, stronger convention/DI needs |
| **Express 5** | Minimal middleware framework | Large ecosystem, familiar model and broad community knowledge | More architectural conventions are left to the application; schema/serialization practices need deliberate setup | Existing Express estate or specific middleware ecosystem requirement |
| **Hono** | Small multi-runtime web framework | Useful where the same API code needs Node and edge/serverless runtimes | Verify adapter, runtime API and ecosystem constraints for the actual deployment target | Edge or multi-runtime product requirements |

### Proposed first choice: Fastify

Use Fastify as the first starter candidate because its plugin encapsulation and schema validation/serialization provide a clear foundation without imposing a larger application framework. Its official documentation recommends JSON Schema for route validation and response serialization. Keep business logic outside handlers.

Use NestJS instead when the project genuinely benefits from framework-level modules, dependency injection, guards, pipes, interceptors and team-wide conventions. Nest's official docs support Express, Fastify and Node HTTP adapters; verify adapter-specific middleware compatibility before choosing one.

Do not choose a framework based on a generic benchmark headline. Benchmark the real routes, schemas, payloads, database queries and deployment shape.

## 4. Accepted TypeScript/schema approach

- TypeScript strict mode for application code.
- JSON Schema as the HTTP contract/validation model.
- TypeBox as the accepted typed way to author JSON Schema in this Fastify backend domain.
- The Fastify Type Provider to infer request/response types from route schemas.
- Runtime validation remains mandatory; TypeScript compile-time types do not validate incoming JSON.
- Keep request and response schemas explicit and avoid exposing internal entities.

Fastify 5's TypeBox provider v6 supports Fastify 5. Review the provider's compatibility table and peer dependencies before upgrading. This is a proposed choice, not a policy for every backend framework.

## 5. Logging

Fastify uses Pino when logging is enabled. Use structured JSON logs in production; define redaction for credentials, cookies, tokens and sensitive headers. Avoid logging whole request bodies by default. Use a request identifier and consistent fields; correlate logs with traces when a project adopts distributed tracing.

## 6. Testing

Proposed default layers:
- Vitest or Node's built-in test runner for application/domain behaviour.
- Fastify inject for HTTP integration tests without opening a network port.
- Database-specific integration tests once a database has been selected.
- Contract/E2E tests for critical client/service behaviour.

Do not force Playwright into a backend-only project. Browser E2E belongs with the product's actual frontend.

## 7. Persistence is intentionally undecided

Do not choose PostgreSQL, MongoDB, Redis, an ORM or a query builder inside this backend pack. That is owned by Database Engineering. Define repository interfaces and transaction requirements only where useful, then use the selected database standard.

## 8. Candidate package snapshot for the proof of concept

| Component | Candidate snapshot | Status |
|---|---|---|
| Node.js | 26 Active LTS | Runtime candidate |
| Fastify | 5.12.x | Framework candidate |
| TypeScript | 6.x stable compiler line | Tooling candidate; verify linter compatibility |
| TypeBox | 1.x | JSON Schema builder candidate |
| Fastify Type Provider for TypeBox | 6.x for Fastify 5 | Compatibility-checked candidate |
| Pino | Via Fastify | Structured logger |
| pnpm | 10.x | Package manager candidate |
| Vitest / Fastify inject | Current compatible releases | Test candidate |

Exact versions are pinned in the starter lockfile. The lockfile and green CI prove this snapshot installs and runs; they do not make it the permanent company standard.

## Official decision sources

- Node.js releases: https://nodejs.org/en/about/previous-releases
- Fastify getting started: https://fastify.dev/docs/latest/Guides/Getting-Started/
- Fastify validation and serialization: https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/
- Fastify TypeScript: https://fastify.dev/docs/latest/Reference/TypeScript/
- Fastify Type Providers: https://fastify.dev/docs/latest/Reference/Type-Providers/
- Fastify plugin encapsulation: https://fastify.dev/docs/latest/Reference/Plugins/
- Fastify testing: https://fastify.dev/docs/latest/Guides/Testing/
- NestJS first steps and adapters: https://docs.nestjs.com/first-steps
- NestJS adapter performance and compatibility: https://docs.nestjs.com/techniques/performance
- Express version support: https://expressjs.com/en/support/
- OWASP API Security: https://owasp.org/www-project-api-security/
