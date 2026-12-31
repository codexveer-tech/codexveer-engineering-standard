# ADR-0004 — Node.js + Fastify Backend Starter Proposal

- **Status:** Superseded by ADR-0005 — Backend Architecture
- **Date:** 31 December 2026
- **Scope:** Initial backend learning/reference starter only
- **Review trigger:** First real backend project or material framework/runtime support change

## Context

Codexveer has an established React + TypeScript frontend standard. A backend reference path should make it straightforward to build a typed Node service while keeping server-side rules, identity, persistence and runtime ownership explicit.

No backend framework had previously been selected. The backend domain also must not decide the database, identity provider, cloud platform or API governance.

## Candidate

- Node.js 26 Active LTS.
- TypeScript strict mode.
- Fastify 5.12.x.
- TypeBox JSON Schema authoring and Fastify Type Provider.
- Fastify's Pino-based structured logging.
- Fastify plugin encapsulation.
- Fastify inject for HTTP integration tests.
- pnpm and a frozen lockfile.

A minimal in-memory tasks API is used to demonstrate the request lifecycle without selecting a database.

## Alternatives considered

### NestJS

Prefer NestJS when a team needs stronger module conventions, dependency injection, guards, pipes, interceptors and framework-level structure. Its official documentation supports Express, Fastify and Node HTTP adapters. This adds framework concepts but can improve consistency for larger, more structured teams.

### Express 5

Prefer Express when maintaining an existing Express estate or when a required middleware ecosystem makes it the lowest-risk choice. For a new service, the team must deliberately supply schema validation, response serialization, application structure and other conventions.

### Other runtimes/frameworks

Python, Go, Java/.NET and multi-runtime frameworks remain valid when domain libraries, deployment requirements, CPU/concurrency profile, team expertise or platform constraints justify them.

## Rationale for the proof of concept

Fastify provides plugin encapsulation, schema-driven request validation and response serialization, TypeScript support and HTTP injection tests. This gives the starter a compact, inspectable lifecycle without imposing a larger application framework.

TypeBox provides a way to author JSON Schema and infer TypeScript types using the Fastify Type Provider. The official provider compatibility table identifies v6 for Fastify 5. Runtime validation remains necessary.

Node.js 26 is Active LTS as of 31 December 2026. Production should use a supported LTS line, not an Alpha or EOL release.

## Consequences and limits

- This is a candidate for a lean modular HTTP API, not all backend workloads.
- The sample task repository is in memory; there is no database or ORM decision.
- No authentication is implemented. Do not expose protected business routes until an identity/authorization design exists.
- No cloud, deployment, secret manager, gateway, broker or observability vendor is selected.
- The package lockfile proves that the chosen snapshot installs together; it does not prove every version is the best long-term choice.
- NestJS remains a credible alternative for a larger team or more complex service.

## Approval needed

Review the intended first service shape, team preference and whether the framework-level conventions of NestJS are needed. If the owner accepts the candidate, promote it into a backend standard and record an Accepted decision. If requirements point elsewhere, retain this as a rejected or superseded proposal with the reason.

## Primary sources

- Node.js release policy: https://nodejs.org/en/about/previous-releases
- Fastify validation/serialization: https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/
- Fastify plugins: https://fastify.dev/docs/latest/Reference/Plugins/
- Fastify tests: https://fastify.dev/docs/latest/Guides/Testing/
- TypeBox provider: https://github.com/fastify/fastify-type-provider-typebox
- NestJS architecture: https://docs.nestjs.com/first-steps
- NestJS HTTP adapters: https://docs.nestjs.com/techniques/performance
