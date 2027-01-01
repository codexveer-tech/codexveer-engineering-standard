# AI Handoff — Operating Instructions for Future Contributors

This is the continuity contract for ChatGPT, Codex, Claude Code, Copilot and human developers. No previous conversation is required.

## Read in this order

1. `README.md` — purpose, four documentation paths, structure and status.
2. `PROJECT_CONTEXT.md` — owner-approved decisions, scope and future domain boundaries.
3. `ROADMAP.md` — actual priorities and acceptance criteria.
4. `AGENTS.md`, `GOVERNANCE.md`, `CONTRIBUTING.md`.
5. Relevant approved standard and ADR.
6. Relevant cookbook, starter, learning path, blueprint and reference.

Before editing, inspect current main, file tree, commits, issues/PRs and the latest Actions run. Current GitHub main outranks old ZIPs, summaries and generated copies.

## Identity and mission

- Repository: `codexveer-tech/codexveer-engineering-standard`
- Branch: `main`
- Owner: `@codexveer-tech`
- Mission: public non-confidential engineering standards and learning system.
- Current technical domains: frontend baseline (React + Vite primary; Next.js 16.5.x secondary when justified, governed by frontend ADR-0002/0003) Backend (ADR-0005; not a company-wide framework mandate), Database (ADR-0006/0007) and API (ADR-0008/0009).
- Documentation website paths: Explore, Learn, Engineering, Reference.

## React + Vite frontend source of truth

All React + Vite architecture decisions are controlled by [ADR-0002](03-architecture-decisions/0002-frontend-architecture.md) and the two canonical documents in `01-cookbooks/frontend/react-vite/`. The Architecture Guide is normative; the Runtime and Distributed Front-End Engineering Practices companion is educational only. Do not restate, expand or infer the stack from this handoff.
## Next.js frontend source of truth

Next.js is the secondary React framework, selected only when the product needs server rendering, public SEO/metadata or integrated server capabilities. Follow [ADR-0003](03-architecture-decisions/0003-frontend-nextjs.md) and `01-cookbooks/frontend/nextjs/README.md`; the repository target is Next.js 16.5.x, App Router, `src/proxy.ts` and named `proxy` export. ADR-0003 is a delta over ADR-0002 and shares the auth/API contract. No Next.js starter or deferred learning/troubleshooting/migration pack exists yet; do not create one before a real project pins the constraints. The frontend fast-path reference closes with ADR-0003, the cookbook, pointer alignment and generated website-source synchronization.


## Current repository shape

- `00-approved-standards/`: authoritative policy.
- `01-cookbooks/`: the two canonical React + Vite guides plus the short Next.js reference; ADR-0002 and ADR-0003 control their respective authority and precedence.
- `02-project-blueprints/`: product-specific starting approaches.
- `03-architecture-decisions/`: every ADR for every domain, in one global number sequence.
- `04-learning-resources/`: source references and learning paths.
- `05-templates/`: ADR, kickoff, review, handover and domain-pack template.
- `06-examples-and-starters/`: navigation to examples and starter.
- `07-reference/`: API boundary, checklists, troubleshooting and migration guides.
- `01-cookbooks/backend/node-fastify/`: Backend ADR-0005 baseline guides (normative guide, educational companion, proposed principles).
- `01-cookbooks/database/`: Database ADR-0006 PostgreSQL 18.x default, Database ADR-0007 MongoDB alternative election, shared cookbook rules, both engine guides and distributed-data companion.
- `starters/node-fastify/`: PostgreSQL-backed Fastify reference implementation for the backend and database domains.
- `08-future-domains/`: only domains not yet accepted. AI, system-design, observability and mobile remain reserved; security is active under ADR-0013; no technology choices approved.
- `01-cookbooks/devops/`: DevOps ADR-0010 and ADR-0011 guides. The backend starter builds as a container; `render.yaml` describes the free demo; it has not been applied and nothing is deployed.
- `starters/react-vite/`: canonical auth/dashboard starter on `main`; PR #6 merged after product, documentation and advanced-workbench checks passed. No Next.js starter exists yet.
- `website/`: Astro + Starlight documentation website source with four-path navigation.
- `docs/`: repository navigation and portal information-architecture diagram.
- `scripts/`: Markdown link validation and website source sync.

## Canonical-source rules

- Approved standards and root Markdown are canonical.
- `website/src/content/docs/source/` is generated; never edit it directly.
- Update audience pages by linking to canonical sources, not by duplicating technical policy.
- The portal source is committed, but static build/deployment must be independently verified.
- The React + Vite starter is committed on `main`; PR #6 passed its required product, documentation and advanced-workbench checks before merge. A Next.js starter is deliberately deferred.

## Backend and future domains

Backend Engineering is governed by accepted [Backend ADR-0005](03-architecture-decisions/0005-backend-architecture.md). Follow its [normative Node.js + Fastify guide](01-cookbooks/backend/node-fastify/Production-Ready%20Node.js%20%2B%20Fastify%20%2B%20TypeScript%20Architecture%20Guide.md); the [distributed-runtime companion](01-cookbooks/backend/node-fastify/Distributed%20Backend%20%26%20Runtime%20Engineering%20Practices.md) is educational only. The accepted backend-domain baseline is Node.js 26, Fastify 5.12.x (minimum patched 5.12.10), TypeScript strict mode, TypeBox, Pino and Vitest. It is not a company-wide framework mandate.

The existing backend starter now uses PostgreSQL/Drizzle for users, sessions, audit events and tasks while preserving cookie-default/bearer-fallback auth, opaque server-side sessions, Argon2id hashing, CSRF and allowlisted credentialed CORS. Follow Database ADR-0006 for the PostgreSQL path; do not ship MongoDB in the starter. MongoDB requires a project-specific election ADR under Database ADR-0007. Extend the existing starter in place. Do not create a second starter or edit frontend ADR-0002/0003. DevOps/cloud, enterprise identity, observability, AI, system design and mobile/desktop remain separate domains.

## Database Engineering source of truth

- PostgreSQL 18.x is the database default under [Database ADR-0006](03-architecture-decisions/0006-database-default-postgresql.md).
- MongoDB 8.x is a documented alternative elected only through a reviewed project ADR under [Database ADR-0007](03-architecture-decisions/0007-database-mongodb-alternative.md).
- The canonical starter ships only PostgreSQL + Drizzle; Testcontainers tests require Docker locally.
- See the [database-standard pointer](00-approved-standards/database-standard.md) and [database cookbook](01-cookbooks/database/README.md).

## API source of truth

- REST with OpenAPI 3.1 is the default under [API ADR-0008](03-architecture-decisions/0008-api-contract-openapi.md); [API ADR-0009](03-architecture-decisions/0009-api-protocol-alternatives.md) governs other protocols.
- The normative guide is in `01-cookbooks/api/`. Errors are `ApiError`; the `/api/v1/` prefix lives in the base URL.
- `starters/node-fastify/src/api/openapi.json` is generated. Regenerate it with `pnpm openapi:generate`; never edit it.

## Next actions in priority order

1. Keep the single `CI` workflow green (it runs only the areas a pull request touches) with frozen installs on every material change.
2. Review the accepted backend baseline against the first real service use case; use a separate ADR to change material decisions.
3. Confirm backend auth, coverage, website sync and all CI checks pass using the committed frozen lockfile.
4. Maintain PostgreSQL migrations, Testcontainers integration coverage, role boundaries and backup/restore notes under Database ADR-0006.
5. Replace the local demo bootstrap account with the project's approved identity/provisioning flow; do not change the frozen auth contract without a separate ADR.
6. Complete manual keyboard-only, screen-reader and responsive review of the four portal paths and frontend starter.
7. Enrich learning paths with named, verified official resources, exercises, expected outcomes and review dates.
8. Continue technical review of the normative guide examples and dated version claims.
9. Configure hosting, DNS and production deployment only after infrastructure choices and ownership are approved.
10. Enrich product blueprints, troubleshooting guides and migration docs from real engineering evidence; open other domains only when justified.

## Working and verification rules

- Read approved standards and ADRs before changing code.
- Use synthetic data; never expose private/client information or credentials.
- Label source, proposal, scaffold, test result and deployment status accurately.
- Do not claim CI passed from an old run. Inspect the latest run for the current commit.
- Do not claim static site or starter builds pass until actually run.
- Run:
  ```bash
  node scripts/check-links.mjs
  node scripts/sync-website-content.mjs
  ```
  or `node scripts/verify.mjs`, which runs every CI gate locally in parallel.
  Then run dependency-backed builds and tests as described in each subproject README.
- Report exact changed paths, commands run, results and remaining gaps. Perform work in the current task; do not promise background work.

