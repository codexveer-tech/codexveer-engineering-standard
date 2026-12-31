# Codexveer Engineering Standard — Master Roadmap

**Baseline date:** 30 December 2026  
**Rule:** committed source, local build, remote CI, deployed service and production-proven product are different statuses. Never combine them.

## Priority overview

| Priority | Workstream | Outcome | Current status |
|---|---|---|---|
| P0 | Repository foundation | Public repo, governance, approved standards, templates and link check | Complete |
| P1 | React + Vite cookbook | Complete navigable 28-chapter reference | Source published; technical review continues |
| P2 | Canonical React + Vite starter | Reusable frontend scaffold with vertical slice, tests and CI | Source scaffold committed; lockfile/build verification pending |
| P3 | Four-path documentation portal | Explore, Learn, Engineering and Reference website | Source committed; static build/accessibility/deployment pending |
| P4 | Learning library | Progressive learning paths, sources, exercises | Initial paths committed; content enrichment ongoing |
| P5 | Professional reference library | API contracts, checklists, troubleshooting, migrations | Initial reference pages committed; review/enrichment ongoing |
| P6 | Project blueprints and governance | Product-specific approaches and end-to-end delivery practice | Initial blueprints exist; expansion planned |
| P7 | Reference applications | Admin, CRM and AI products validate the standard | Planned |
| P8 | Developer onboarding and public knowledge | Practical assessments, articles, diagrams and case studies | Planned |
| P9 | Backend Engineering | Server-side principles, framework evaluation, cookbook, proposed starter, learning and reference | Foundation, starter, committed lockfile and backend CI verification complete; framework approval pending |
| P10 | Other engineering domains | Database/API/DevOps/AI/system-design/security/mobile packs | Reserved structure; no technical choices approved |

## P0 — Repository foundation

- [x] Establish public `codexveer-engineering-standard`.
- [x] Publish approved frontend baseline and React + Vite / Next.js selection rules.
- [x] Record ADR-0001 and production quality gates.
- [x] Add governance, contribution, AI instructions, security and confidentiality rules.
- [x] Add templates, initial product blueprints and learning resource index.
- [x] Add dependency-free Markdown link check and GitHub Actions workflow.

## P1 — React + Vite cookbook

- [x] Publish the complete 28-chapter Masterbook and five appendices.
- [x] Maintain editable Mermaid diagrams for selection, data flow, architecture, realtime, CI, AI and monorepos.
- [x] Add focused companion chapters and navigation.
- [x] Replace unavailable raster references with editable diagram links.
- [ ] Human technical/source review of every chapter and code example.
- [ ] Re-check fast-changing version snapshots and service terms before scaffolding client work.
- [ ] Complete learning exercises and verified video/talk references for major defaults.

## P2 — Canonical React + Vite starter

### Source committed

The starter lives in `starters/react-vite/`. It includes:
- React + Vite, TypeScript strict mode and pnpm package definition;
- React Router Data Mode and nuqs React Router adapter;
- TanStack Query;
- React Hook Form + Zod;
- Tailwind CSS, Base UI button wrapper and Lucide;
- feature-first `tasks` slice with schema, in-memory demo adapter, form and screen;
- shared HTTP helper with runtime validation;
- Vitest, Testing Library setup, MSW tests and Playwright smoke journey;
- lint/format configuration and README.

No backend, database, authentication provider or hosting vendor is selected. The demo adapter is in memory and replaceable.

### Remaining acceptance criteria

- [x] Install dependencies and generate/commit `pnpm-lock.yaml`.
- [x] Review key toolchain compatibility from official guidance and pin the verified stable TypeScript 6 / typescript-eslint combination; retain TypeScript 7 as an explicitly documented evaluation path.
- [x] Verify the website and starter through GitHub Actions using committed frozen lockfiles.
- [x] Frozen clean install succeeds.
- [x] Typecheck, lint, unit/API-boundary tests and production build pass.
- [x] Install Chromium and run the Playwright critical journey.
- [x] Add GitHub Actions CI for starter checks.
- [ ] Review responsive layout, keyboard, focus and screen-reader use.
- [ ] Validate the starter against a real project before calling it production-proven.

Optional recipes, not default dependencies: Storybook, PWA/service worker, IndexedDB/offline sync, Zustand, virtualised data grids, charts, i18n, realtime, telemetry and error monitoring.

## P3 — Four-path documentation portal

### Source committed

The website is under `website/`, built with Astro + Starlight. It uses a dark theme and presents four journeys inspired by the approved information architecture graphic in the root README:

- **Explore:** what we build, product capabilities, system overviews and workflows/diagrams.
- **Learn:** learning paths, concepts, examples and tutorials/exercises.
- **Engineering:** approved standards, architecture, implementation, trade-offs and React + Vite docs.
- **Reference:** API contracts, checklists, troubleshooting and migration guides.

Canonical Markdown remains in root repository folders. `scripts/sync-website-content.mjs` generates a source-library mirror under `website/src/content/docs/source/`. The generated directory must not be edited manually.

### Remaining acceptance criteria

- [x] Install website dependencies and generate/commit `pnpm-lock.yaml`.
- [x] Run canonical source sync and build the static site successfully.
- [x] Fix route/schema/build issues surfaced by the first CI build.
- [x] Add website build workflow to GitHub Actions.
- [ ] Check keyboard focus, keyboard-only navigation, screen-reader landmarks and responsive layout.
- [ ] Review theme contrast and reduced-motion behaviour.
- [ ] Decide hosting, DNS, analytics and deployment separately; do not imply deployment until completed.

## P4 — Learning library

- [x] Create frontend foundations learning path.
- [x] Create React + Vite professional developer path.
- [x] Create AI-assisted engineering path.
- [ ] Add official links, current migration material, specific talks/videos and hands-on exercises to each approved tool.
- [ ] Add assessment rubric, expected outcomes and review dates.
- [ ] Create intern onboarding path and practical projects.

## P5 — Professional reference library

- [x] Add frontend/API boundary reference.
- [x] Add frontend release checklist.
- [x] Add pull-request review checklist.
- [x] Add React + Vite troubleshooting page.
- [x] Add Vite upgrade procedure.
- [ ] Add troubleshooting for routing, forms, tests, performance and deploy configurations based on actual failures.
- [ ] Add migration guides only after testing supported upgrade paths.

## P6 — Project blueprints and governance

- [x] Initial blueprint folders for SaaS, ecommerce, dashboard, CRM and AI platform.
- [x] Initial governance, kickoff, ADR, PR and handover templates.
- [ ] Enrich blueprints with requirements, architecture, state ownership, test, security and release plans.
- [ ] Build a repeatable intake → architecture → implementation → review → release → maintenance → handover process.

## P7 — Reference applications

| Project | Validation purpose |
|---|---|
| Admin workspace | Accessible shell, routes, forms, permission UX and shared UI |
| CRM workspace | URL state, remote-data cache, dense tables, filters and operational states |
| AI workspace | Streaming UI, cancellation, citations, tool approvals, evaluation and safe rendering |

Use reference projects to validate standards, not to copy optional backend/database choices into every product.

## P8 — Onboarding and public engineering knowledge

- Beginner, intermediate and advanced developer paths with practical assessment.
- Public articles, diagrams, walkthroughs and non-confidential case studies.
- Learning material tied back to canonical standards.

## P9 — Backend Engineering foundation

### Initial foundation committed

The backend pack lives in 08-future-domains/backend/. It includes:
- technology-neutral backend engineering principles;
- Node/Python/Go/Java/.NET runtime considerations and Fastify/NestJS/Express comparison;
- seven cookbook chapters covering service foundations, module boundaries, HTTP contracts, authn/authz, security, testing and reliability;
- modular monolith and asynchronous worker blueprints;
- backend learning path, exercises, checklists, troubleshooting and migration guidance;
- a proposed Node.js 26 + Fastify 5 + TypeScript + TypeBox starter;
- a proposal record that explicitly awaits owner review.

### Starter scope

The first API proof of concept contains:
- process/application separation and validated runtime configuration;
- Fastify routes with JSON Schema / TypeBox typing;
- a task feature with domain, application and in-memory repository layers;
- consistent error handling, request ID and safe responses;
- liveness/readiness routes, Helmet and per-process rate limiting;
- Pino structured logging with sensitive header redaction;
- Fastify injection tests and strict TypeScript.

The starter deliberately has no database, authentication provider, message broker, cloud, hosting or observability vendor. It is a learning/proof-of-concept scaffold, not a production-ready service.

### Decision status

Fastify is a proposed candidate for lean Node API services, not an approved company default. NestJS remains a credible choice where module/DI conventions and framework structure better serve the team; Express remains relevant to existing middleware ecosystems. The actual project should select based on requirements and an ADR.

### Acceptance criteria

- [x] Backend CI passes dependency installation, typecheck, lint, unit/HTTP integration tests, production build and repository link validation.
- [x] Commit the verified backend starter pnpm lockfile.
- [x] Review Node.js and Fastify support guidance and compare Fastify with NestJS/Express; framework selection remains a proposal pending owner review.
- [ ] Owner reviews and accepts/rejects the Fastify proposal based on the first intended backend use case.
- [ ] Add real authentication/authorization only after the identity model is selected.
- [ ] Add a database adapter only after Database Engineering selects the persistence technology.
- [ ] Complete security, operational and threat-model reviews before production use.
- [ ] Validate the starter against a real service project before promoting it to an approved default.

## P10 — Other future engineering domains (reserved)

Folders remain reserved in 08-future-domains/ for:
1. Database engineering and data modelling.
2. API architecture (REST, GraphQL, webhooks, events).
3. DevOps/cloud/hosting/infrastructure.
4. AI engineering (LLMs, agents, RAG, embeddings, MCP, evaluations, safety and cost).
5. System design and distributed systems.
6. Security engineering and observability.
7. Mobile and desktop product engineering.

Use the reusable domain-pack template when a new domain is opened. Each domain needs its own standard, selection guide, cookbook, blueprint/starter where appropriate, learning path, references and ADRs. Do not select frameworks or providers in reserved placeholders.

## Execution rules

1. Complete P2 and P3 verification before expanding into many technologies.
2. Do not label source code as tested, build-ready or deployed without evidence.
3. Use owner-approved decisions; ask only about genuinely unresolved product requirements.
4. Update README, project context, handoff and this roadmap with each material change.
5. Measure success by maintainability, onboarding, defect reduction and delivery confidence—not raw folder count.
