# Codexveer Engineering Standard — Master Roadmap

**Baseline date:** 30 December 2026  
**Rule:** a file existing is not proof that a build or deployment works. Keep completed, in-progress, planned and future work distinct.

## Priority order

| Priority | Workstream | Outcome | Current status |
|---|---|---|---|
| P0 | Repository foundation | Public repository, approved standards, governance, templates and CI link check | Complete |
| P1 | React + Vite cookbook | Complete, navigable 28-chapter frontend reference | Complete source edition published; editorial review continues |
| P2 | Canonical React + Vite starter | Runnable starter with one vertical slice and CI | Next |
| P3 | Public documentation portal | Explore / Learn / Engineering site from canonical Markdown | Planned after P2 |
| P4 | Learning packs | Practical learning for each approved default | Planned |
| P5 | Reference applications | Admin, CRM and AI workspace validate the standard | Planned |
| P6 | Governance and delivery operations | Intake-to-handover and release/maintenance workflow | Planned |
| P7 | Developer/intern onboarding | Progressive paths with practical assessments | Planned |
| P8 | Public engineering knowledge | Articles, diagrams, talks and case studies | Planned |
| P9 | Additional engineering domains | Separate backend/database/API/DevOps/AI/system design | Future |

## P0 — Repository foundation (complete)

- [x] Establish public `codexveer-engineering-standard` repository.
- [x] Publish approved frontend baseline and React + Vite / Next.js selection rules.
- [x] Record ADR-0001 and production quality gates.
- [x] Add governance, contribution, agent, security and confidentiality rules.
- [x] Add kickoff, project README, ADR, code review and handover templates.
- [x] Add initial product blueprints and learning-resource index.
- [x] Add dependency-free Markdown link checker and GitHub Actions workflow.

## P1 — React + Vite cookbook

### Coverage

The full Masterbook has 28 chapters and five appendices. Keep it available as one navigable book even if the docs portal later splits it into separate web pages.

It covers:
- React + Vite fit/limits, product classification, discovery and vertical-slice planning.
- Approved stack, project setup, configuration and TypeScript.
- Architecture principles, folder patterns, feature boundaries, components and design systems.
- URL state, remote/server state, client state, forms, API boundaries and realtime/offline coordination.
- Accessibility, performance, frontend SEO considerations and product UX.
- Browser security, privacy, errors, reliability and observability.
- Unit/component/integration/E2E testing, CI/CD, environments and release.
- Single-repo/monorepo decisions, dependency and version governance.
- Product capabilities: tables, charts, rich text, uploads, search, i18n and operational UX.
- AI-assisted coding, AI interfaces, streaming, retrieval and safety/quality/cost.
- Professional delivery, client scope, ADRs, versioning, feature flags, production gate and build sequence.

### Completion and continuing quality work

- [x] Publish full 28-chapter Masterbook source.
- [x] Align core recommendations with approved frontend defaults.
- [x] Maintain editable Mermaid diagrams for selection, data flow, architecture, realtime, CI, AI and monorepos.
- [x] Replace unavailable PNG links in the source book with links to editable Mermaid diagrams.
- [ ] Human technical/source review of every chapter and code example.
- [ ] Re-check version snapshots and hosted-service terms against official sources before project scaffolding.
- [ ] Add exercises and verified talks/videos for each major default.
- [ ] Split chapters into independent docs-site pages when the portal is built; preserve the one-file Masterbook.

**Canonical source:** `01-cookbooks/frontend/react-vite/MASTERBOOK.md`  
**Companion pages:** `01-cookbooks/frontend/react-vite/parts/`  
**Editable diagrams:** `01-cookbooks/frontend/react-vite/assets/architecture-diagrams.md`

## P2 — Canonical React + Vite starter

### Approved baseline

- Strict TypeScript, Node LTS aligned locally and in CI, pnpm and committed lockfile.
- React + Vite and React Router Data Mode.
- nuqs for meaningful URL state; include parsed URL state in Query keys.
- TanStack Query as the one remote-data cache.
- React Hook Form + Zod; typed `fetch` feature boundary and runtime response validation.
- Tailwind + shadcn/ui using Base UI foundations; Lucide.
- Feature-first architecture and narrow public feature APIs.
- Vitest + Testing Library + MSW + Playwright.
- ESLint + Prettier (or one explicitly selected equivalent), CI and secret-free environment example.
- A real vertical slice with loading, empty, error and success states.

### Optional recipes — not default dependencies

Storybook, PWA/service worker, IndexedDB/offline sync, Zustand, virtualised grids, charts, i18n, realtime, telemetry and error monitoring.

### Acceptance criteria

- [ ] Clean clone installs with committed frozen lockfile.
- [ ] Development server starts using documented steps.
- [ ] Typecheck, lint, unit/component tests and production build pass.
- [ ] MSW tests verify network-boundary behaviour and runtime validation.
- [ ] Playwright completes a critical user journey.
- [ ] No secrets or environment-specific identifiers are committed.
- [ ] README explains baseline versus optional recipes.
- [ ] A real project validates the starter before it is labelled production-proven.

## P3 — Public documentation portal

**Proposed implementation:** Astro Starlight, subject to proof of concept and compatibility review.

### Audience pathways

- **Explore:** engineering approach, product delivery process and diagrams for stakeholders.
- **Learn:** prerequisites, progressive paths, concepts, exercises, resources and knowledge checks.
- **Engineering:** approved standards, cookbooks, architecture, examples, trade-offs, quality gates and ADRs.

### Workstreams

1. Validate framework selection with a small proof of concept.
2. Keep canonical content in repository Markdown; generate/sync the site rather than maintaining duplicate prose.
3. Build accessible responsive navigation, local search and entry pages.
4. Include diagrams with alt text and source links.
5. Add metadata, sitemap and code samples.
6. Add link, sync and static-build checks to CI.
7. Keep hosting, DNS and public deployment as separate infrastructure decisions.

### Acceptance criteria

- [ ] Clean install and static production build succeed.
- [ ] Source-sync check proves site content derives from canonical sources.
- [ ] All three pathways have clear entry points.
- [ ] Keyboard-only navigation and screen-reader review completed.
- [ ] Hosting/deployment choice documented separately.

## P4 — Learning library

For each approved default, curate official docs/getting-started guide, migration notes, conceptual reading, practitioner critique, a tutorial/course, specifically named talks/videos, a hands-on exercise and expected result, a reference implementation, and last-verified date/version.

Prioritise React, Vite, TypeScript, pnpm, React Router, nuqs, TanStack Query, React Hook Form, Zod, Tailwind, shadcn/Base UI, Vitest, Testing Library, MSW and Playwright.

## P5 — Reference applications

| Project | Validation goals |
|---|---|
| Admin workspace | Routing, accessible shell/navigation, forms, permission UX and shared UI |
| CRM workspace | Dense lists, URL state, query cache, filters, concurrency and clear loading/error UX |
| AI workspace | Streaming UI, cancellation, citations, tool approval, evaluation and safe rendering |

Use existing internal/public projects as references, not copy-and-paste starter templates. Backend, database and deployment choices remain project-specific.

## P6 — Governance and delivery operations

Create and adopt project intake/requirements/acceptance criteria; product/framework classification; architecture review and ADRs; PR/code review; type/lint/test/build gates; security/privacy/dependency review; accessibility sign-off and performance budgets; release/rollback/maintenance ownership; and handover/retrospective.

## P7 — Developer and intern onboarding

- **Beginner:** HTML/CSS/JavaScript/TypeScript, browser basics, Git and React mental model.
- **Intermediate:** Vite, routing, URL/server/local state, forms, API boundaries, feature architecture and tests.
- **Advanced:** accessibility, security, performance, offline/realtime, monorepos, AI-assisted workflows and operations.

Each level includes a practical project and assessment, not just reading.

## P8 — Public engineering knowledge

Publish articles, diagrams, videos, comparisons and case studies from verified, non-confidential work. Link public material back to canonical standards/cookbook pages.

## P9 — Future separate domains

1. Backend engineering and service architecture.
2. Database engineering: PostgreSQL, MongoDB, modelling, indexes, transactions, migrations and backup.
3. API architecture: REST, GraphQL, webhooks, event schemas and versioning.
4. DevOps/cloud/hosting: containers, CI/CD, environments, monitoring and disaster recovery.
5. AI engineering: LLMs, agents, RAG, embeddings, vector stores, MCP, evaluations, safety and cost.
6. System design: distributed systems, messaging, queues, cache, consistency and scalability.
7. Security engineering and observability.
8. Mobile and desktop platforms.

Each domain receives its own standards, cookbook, blueprint/starter, learning pack and governance. Keep these decisions out of the frontend baseline.

## Execution principles

- Finish P1 editorial review, then P2, then P3 before broad expansion.
- Do not label scaffolds as completed products.
- Do not mark CI, tests, builds or deployment complete without evidence.
- Update this roadmap and linked issues/ADRs when milestones change.
- Measure value by consistency, maintainability, onboarding, defect reduction and delivery confidence—not page count.
