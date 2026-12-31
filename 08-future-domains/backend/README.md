# Backend Engineering

**Domain status:** Foundation initiated · **Technology decision:** Proposed, not yet approved · **Edition:** 0.1.0

Backend Engineering is now an active workstream within the Codexveer Engineering Standard. This pack defines server-side application responsibilities, runtime/service architecture, HTTP/API implementation, validation, security, testing, reliability and operations.

It is separate from frontend, database, API architecture, DevOps/cloud, security/observability and system-design domains. It may define integration boundaries with those areas, but it does not silently make their decisions.

## Start here

| Goal | Document |
|---|---|
| Understand backend responsibilities and mandatory engineering principles | [Backend engineering principles](00-backend-engineering-principles.md) |
| Compare frameworks and runtime options | [Technology selection](01-technology-selection.md) |
| Learn implementation patterns | [Backend cookbook](cookbook/README.md) |
| Select a starting architecture | [Project blueprints](blueprints/README.md) |
| Start from a runnable API proof of concept | [Node + Fastify starter](starters/node-fastify/README.md) |
| Follow the learning sequence | [Backend learning path](learning/learning-path.md) |
| Prepare a project/release review | [Backend checklists](reference/checklists.md) |
| Understand the proposal and its limits | [Technology decision proposal](decisions/0001-node-fastify-proposal.md) |

## Current proposal

The first reference implementation is a **Node.js + TypeScript + Fastify modular API**, using JSON Schema authored with TypeBox, Fastify's Type Provider, Pino logging, Fastify's plugin model and Fastify's in-process HTTP injection for route tests.

This is a practical candidate for a lean, typed Node API—not a universal solution. The proposal is intentionally not marked Approved. NestJS and Express remain valid when product constraints or team needs justify them.

As of 31 December 2026, Node.js 26 is Active LTS and the latest Fastify v5 documentation identifies the 5.12.x line. Re-check support, package compatibility and security advisories before new projects or upgrades:
- [Node.js release policy](https://nodejs.org/en/about/previous-releases)
- [Fastify current documentation](https://fastify.dev/docs/latest/)
- [Fastify TypeScript guide](https://fastify.dev/docs/latest/Reference/TypeScript/)
- [Fastify TypeBox provider](https://github.com/fastify/fastify-type-provider-typebox)

## Domain boundaries

| Related domain | Backend responsibility | Separate decision boundary |
|---|---|---|
| Frontend | Serve stable, documented contracts and appropriate auth/session integration | Browser state, UX and rendering choices stay in frontend standards |
| Database | Define repository/transaction needs and persistence contracts | Engine, schema model, indexing, migrations, backup and recovery belong to Database Engineering |
| API architecture | Implement the selected API style safely | Cross-service API governance, GraphQL, webhooks and event schemas belong to API Architecture |
| DevOps/cloud | Expose health, readiness, metrics and runtime configuration needs | Hosting, containers, CI/CD, infrastructure and secrets platform are separate |
| Security/observability | Apply service-level controls and emit safe telemetry | Enterprise threat governance, SIEM, platform observability and incident response have a separate standard |
| System design | Implement service boundaries and resilience needs | Distributed topology, broker and cache architecture require separate design |

## Scope

Included: Node runtimes, service bootstrapping, modular monoliths, feature modules, dependency boundaries, HTTP handlers, request/response schemas, validation, error mapping, authentication/authorization integration, tenant isolation principles, background-work boundaries, testing, security controls, performance, graceful shutdown, logging and operational readiness.

Excluded until separately standardised: choosing a production database, ORM, message broker, cloud provider, API gateway, identity provider, container/orchestration platform or observability vendor.

## Verification status\n\nThe Node + Fastify starter now has an isolated GitHub Actions workflow at [backend-checks.yml](../../../.github/workflows/backend-checks.yml). It runs dependency installation, typecheck, lint, unit/HTTP integration tests, production build and the repository link check. Its generated lockfile is committed only after a successful run. Check the latest run before treating the backend starter as verified.\n\n## Publication and approval rules

- The engineering principles are proposed as the initial baseline for owner review.
- Framework/package versions in the starter are a tested snapshot, not permanent company policy.
- The Fastify starter is a proof of concept with in-memory data. It does not demonstrate production persistence or authentication.
- A new backend default requires comparison, primary-source review, an ADR and owner approval.
- Never present this domain's current proposal as the approved company-wide backend stack.

## Next milestones

1. Review the proposed Node + Fastify path against one real service requirement.
2. Expand the starter with a database adapter only after Database Engineering makes its own decision.
3. Add authentication/authorization integration only after the identity model is selected.
4. Extend CI with coverage, dependency auditing and production-like integration tests.
5. Review the full pack for security completeness and maintainability.
