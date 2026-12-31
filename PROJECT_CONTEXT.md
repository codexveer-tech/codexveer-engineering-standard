# Codexveer Engineering Standard — Project Context

**Repository:** `codexveer-tech/codexveer-engineering-standard`  
**Default branch:** `main`  
**Owner:** `@codexveer-tech`  
**Context baseline:** 30 December 2026  
**Purpose:** durable project charter. A new developer or AI agent must be able to continue without the original conversation.

## 1. Why this project exists

Codexveer needs a reusable engineering knowledge base for learning and delivery. It should help the owner, collaborators, interns and future developers understand which tools are used, why defaults exist, what alternatives are credible, when not to use a tool, how to implement a vertical slice, and how quality is verified.

The intended result is a working system of:
- approved standards for consistent decisions;
- cookbooks for implementation and learning;
- project blueprints for common product shapes;
- ADRs for material decisions and review conditions;
- reusable templates for intake, review and handover;
- a canonical starter and public documentation experience;
- reference applications that validate standards in actual projects.

This is not an uncurated list of libraries or fashionable stacks.

## 2. Governing principle

> Build the smallest architecture that safely satisfies the product's real requirements. Prefer clear, supported defaults; record meaningful exceptions; and improve the standard from real project evidence.

Prioritise understandable, maintainable, secure, accessible and economically practical software. Distinguish open-source licensing, self-hosting costs and vendor-hosted usage costs. Never promise that a free tier will remain free.

## 3. Audiences

| Audience | What this repository provides |
|---|---|
| Owner / technical lead | Decision authority, engineering strategy, quality gates and roadmap |
| Developers / collaborators | Approved defaults, examples, patterns and templates |
| Interns / learners | Learning sequence, exercises, primary sources and starter projects |
| Clients / stakeholders | Public explanation of engineering approach and delivery discipline |
| Future AI agents | Self-contained context, bounded instructions, decision history and verified status |

## 4. Scope boundaries

### 4.1 Active domain: frontend engineering

The first active domain is **React + Vite as the primary frontend application stack**. It targets interactive SaaS workspaces, CRM/ERP products, admin panels, internal tools, dashboards, customer portals and AI interfaces.

The cookbook covers:
- product classification and rendering-model selection;
- React, Vite, strict TypeScript, Node and pnpm setup;
- feature-first architecture, public module APIs and selective FSD/Clean Architecture;
- components, design systems and UI foundations;
- routing, URL state, remote/server state and local state ownership;
- API contracts, runtime validation and browser-side integration;
- forms, tables, charts, uploads/imports/exports and operational UX;
- realtime, multi-tab coordination, PWA and offline browser capabilities;
- accessibility, performance, responsive UX and frontend SEO;
- browser security, privacy boundaries, errors, reliability and observability;
- unit/component/integration/E2E testing and CI/CD;
- repository design, workspaces, dependency/version upgrades and release management;
- product-specific capabilities and specialised frontend systems;
- AI-assisted coding and AI features in frontend products;
- professional product delivery, documentation, governance and handover.

### 4.2 Secondary framework: Next.js

Next.js is the secondary React framework, selected when requirements justify server rendering, public SEO/metadata, React Server Components or integrated server capabilities. A Next.js project follows Next.js routing/rendering conventions; do not add React Router by default.

A mixed public website and authenticated workspace may be separate Next.js and Vite apps or a single framework if shared requirements make that simpler. Choose based on rendering, ownership, deployment, security and maintenance boundaries—not popularity.

### 4.3 Explicitly outside the frontend standard

Do not make company-wide choices about:
- backend framework and server-side implementation;
- database engine, schema strategy, indexes, migrations and backups;
- API server architecture, GraphQL server choices or event broker infrastructure;
- hosting provider, cloud account, container platform and infrastructure-as-code;
- organisation-wide DevOps, secrets management, observability platform or disaster recovery.

Frontend guidance may specify browser-side request/response contracts, runtime validation, auth/session UX, cancellation, error mapping, pagination and browser security. It must not select server or data-store implementation.

### 4.4 Future separate domains

Create separate standards, cookbooks, starters/blueprints and learning paths for:
1. Backend engineering and service architecture.
2. Database engineering and data modelling.
3. API architecture: REST, GraphQL, webhooks and event contracts.
4. DevOps, CI/CD, cloud, hosting and infrastructure.
5. AI engineering: LLMs, agents, RAG, embeddings, vector search, MCP, evaluations, safety and cost.
6. System design: distributed systems, caching, queues, consistency, scalability and reliability.
7. Security engineering and observability.
8. Mobile, desktop and advanced product engineering.

Backend Engineering has now been opened as the next active workstream. The remaining domains stay separate and reserved until requirements and owner approval justify them.

### 4.5 Backend Engineering — foundation started

Backend Engineering is a separate active workstream under 08-future-domains/backend/. It starts with technology-neutral service principles, framework evaluation, a backend cookbook, modular-monolith/worker blueprints, learning materials, references and a proposed Node API starter.

The first proof of concept evaluates Node.js 26 Active LTS, TypeScript strict mode, Fastify 5, TypeBox JSON Schema, Pino and Fastify injection tests. This is **Proposed**, not an approved company-wide backend standard. The decision record is 08-future-domains/backend/decisions/0001-node-fastify-proposal.md.

The starter uses in-memory data and intentionally does not choose a database, ORM, identity provider, API gateway, broker, cloud/hosting or observability vendor. Database Engineering and the other related domains retain their own decision authority.

## 5. Owner-approved frontend decisions

These are the company baseline. Do not reopen them casually. Project exceptions are allowed when requirements justify them; a company-wide change requires evidence, an ADR and consistent document updates.

| Area | Approved baseline | Boundary |
|---|---|---|
| Primary stack | React + Vite | Default for interactive application experiences |
| Secondary framework | Next.js | Justified SSR, SEO/metadata, Server Components or integrated server features |
| Language | TypeScript strict mode | Production baseline |
| Package manager | pnpm | Commit lockfile; frozen install in CI |
| Architecture | Feature-first with explicit public boundaries | FSD-style concepts where useful; Clean Architecture selectively in complex features |
| Routing (Vite SPA) | React Router Data Mode | Next.js apps use Next.js routing |
| URL state | nuqs for substantial shareable URL state | Simple route params may stay native |
| Remote/server state | TanStack Query | One canonical client-side cache |
| Local UI state | React state/reducer | Keep state close to its owner |
| Shared client-only state | Zustand only when required | Do not duplicate server/query data without a reason |
| Forms | React Hook Form | Default form lifecycle |
| Validation | Zod | Runtime validation; TypeScript is not runtime validation |
| Styling | Tailwind CSS | Use coherent design tokens |
| UI primitives | shadcn/ui + Base UI foundation for new projects | Existing Radix projects remain valid |
| Icons | Lucide | Default unless product system already exists |
| HTTP | Native `fetch` behind typed API boundary | Centralise cancellation, parsing, validation, error mapping |
| Unit/component tests | Vitest + Testing Library | Default |
| Network mocking | MSW | API-boundary tests |
| Browser E2E | Playwright | Critical user journeys |
| Accessibility | WCAG 2.2 AA target | Automation plus keyboard/manual assistive-technology review |
| Component workbench | Storybook | Shared libraries/design systems/complex products; optional for small apps |
| Repository model | One repo per app | Default for one independent delivery boundary |
| Workspaces | pnpm workspaces | Multiple apps/packages with genuine shared code |
| Task orchestration | Turborepo | When pipelines/caching add value; Nx only for complex project graph |
| AI development | AGENTS.md, bounded tasks, tests and human-reviewed PRs | AI output is untrusted until reviewed |

### 5.1 State ownership

- Shareable search/filter/sort/pagination state belongs in the URL; use nuqs for substantial state.
- Remote records and API responses belong to backend plus TanStack Query cache.
- Transient UI state belongs in the closest component or feature.
- Cross-feature client-only preferences may use Context or Zustand when necessary.
- Form draft/dirty/touched/errors belong to React Hook Form.
- Durable offline records need an explicit IndexedDB and sync/conflict strategy.
- Cross-tab messaging must not broadcast credentials, tokens or sensitive records.
- Parsed canonical URL state contributes to TanStack Query keys so URL and cache do not disagree.

### 5.2 Architecture contract

- Start with `app/`, `features/`, `shared/` and a clear entry point.
- Keep feature API, components, hooks, schemas and model close to feature ownership.
- Expose narrow public entry points; never import another feature's private implementation paths.
- Keep `shared/` genuinely generic, not a dumping ground.
- Add entities/widgets/pages layers when they improve ownership and composition.
- In complex features, use domain/application/ports/adapters/presentation boundaries only when justified.
- Avoid premature micro-frontends, packages, empty layers and abstractions without a real consumer.

### 5.3 Monorepo contract

Start with one repo per app. Evolve to pnpm workspaces when multiple apps or packages share code and ownership. Add Turborepo when task caching/orchestration provides value. Evaluate Nx only for a genuinely complex project graph, generators and boundary enforcement. A monorepo is not the default for a single app.

## 6. Keep four document types distinct

1. **Approved standard:** concise, authoritative defaults and quality gates.
2. **Cookbook:** detailed how-to, alternatives, examples, trade-offs and failure modes; it does not make every tool mandatory.
3. **Project blueprint:** product-specific architecture adapted to real requirements.
4. **ADR:** rationale, alternatives, consequences and review triggers for a material decision.

The learning library is separate: primary docs, migration guides, selected practitioner writing, named talks/videos, exercises and expected outcomes.

## 7. Project references and boundaries

- `codexveer-nexus` is a private internal project. It may inform company/monorepo governance when the owner supplies that context. Never publish private code, secrets or confidential details.
- `crm-workspace` is a public practical React + Vite reference, not a universal template. Its backend, database, PWA, IndexedDB, virtualised tables and workspace tooling are optional choices.
- Do not copy a private or public project wholesale. Extract lessons that fit the current product.

## 8. First three deliverables

### 8.1 Complete React + Vite cookbook

28 chapters and five appendices spanning product selection, setup, architecture, components, data/state, integration, browser capabilities, accessibility, performance, security, reliability, testing, CI/CD, monorepos, upgrades, product capabilities, AI engineering, professional delivery and production readiness.

Acceptance: complete navigable Masterbook; companions aligned to defaults; diagrams resolve or have editable Mermaid source; links pass CI; version-sensitive claims checked before implementation; code examples undergo human technical review.

### 8.2 Canonical React + Vite starter

Baseline: strict TypeScript, pnpm, React + Vite, React Router Data Mode, nuqs, TanStack Query, React Hook Form + Zod, Tailwind + shadcn/Base UI, Lucide, Vitest, Testing Library, MSW, Playwright, lint/format, CI and a useful vertical slice.

Acceptance: frozen clean install; dev server, typecheck, lint, tests, build and critical Playwright journey pass; runtime validation and loading/empty/error/success states demonstrated; optional recipes separated.

### 8.3 Public documentation portal

Astro Starlight is a proposed implementation, not an irreversible approved decision. Validate with a proof of concept.

- **Explore:** engineering approach, product delivery and diagrams for stakeholders.
- **Learn:** prerequisites, progressive paths, concepts, exercises, resources and checks.
- **Engineering:** standards, cookbooks, architecture, examples, trade-offs, quality gates and ADRs.

Acceptance: clean build; canonical Markdown remains the source of truth; search and navigation work; keyboard/accessibility review completed; hosting/deployment decision documented separately.

## 9. Later work

- Technology learning packs for every approved default: official docs, upgrade guide, conceptual reading, practitioner critique, exercise, expected outcome, sample code and review date.
- Reference admin, CRM and AI workspace applications.
- Intake, requirements, architecture review, ADR, code review, quality/security/accessibility gates, release, maintenance and handover.
- Beginner/intermediate/advanced developer onboarding with practical assessment.
- Public articles, diagrams, videos and case studies using non-confidential material only.

## 10. Source-of-truth hierarchy

1. Current approved standards in `00-approved-standards/`.
2. Accepted ADRs in `03-architecture-decisions/`.
3. Project-specific approved blueprint/ADR.
4. Cookbook implementation guidance.
5. Learning resources and informal examples.

README and roadmap navigate work; they do not override technical standards. Current Git history outranks old ZIPs and AI summaries.

## 11. Production quality contract

Every production project should address requirements/acceptance criteria; server-enforced auth/permissions; runtime validation; accessibility and responsive states; measured performance budgets; loading/empty/error/stale/offline/denied UX where relevant; meaningful tests; lockfile and CI; release/rollback; privacy/security/dependency review; observability and handover.

AI-created code must be bounded, reviewable and tested. Humans own merges, security-sensitive actions, architecture changes and client acceptance.

## 12. Public confidentiality boundary

Never commit API keys, tokens, credentials, private keys, client personal data, production identifiers, private incident details, confidential contracts/pricing or restricted runbooks. Use synthetic examples and keep internal operational material in access-controlled systems.

## 13. Current repository status — 30 December 2026

### Published and present in main

- Repository foundation, governance, approved frontend baseline and ADR exist.
- Complete React + Vite Masterbook: 28 chapters and five appendices.
- Editable Mermaid architecture diagram catalogue.
- Root README reorganised around Explore, Learn, Engineering and Reference.
- Portal information architecture SVG included at `docs/assets/portal-information-architecture.svg`.
- Astro + Starlight website source includes the four-path sidebar, responsive dark styling, audience pages and canonical Markdown sync. Its committed lockfile and static production build passed GitHub Actions.
- React + Vite starter source created with app shell, router/provider setup, task feature, in-memory demo data adapter, Zod schemas, API boundary, tests and Playwright smoke test.
- Initial learning paths, professional references and reusable future-domain templates created.
- Backend Engineering foundation includes principles, framework comparison, seven-chapter cookbook, blueprints, learning/reference pack, proposed Node + Fastify starter and independent CI. Node + Fastify starter passed install, typecheck, lint, unit/HTTP tests, production build and link validation; the verified lockfile is committed. Fastify remains a proposal, not an approved company default.
- Reserved domain-pack directories remain for database, API, DevOps/cloud, AI engineering, system design, security/observability and mobile/desktop. Their technologies are not selected.

### Still requires verification or completion

- Continue running frozen installs and website/starter/backend quality workflows for subsequent changes.
- Complete manual keyboard, screen-reader and responsive review of the website and starter.
- Keep dependency versions and migration notes current against official sources.
- Complete keyboard/screen-reader review, responsive review and content/source verification on the site.
- Configure hosting/DNS/deployment only after infrastructure is separately approved.
- Continue human technical review of all Masterbook examples and version-sensitive claims.
- Grow learning exercises, verified talk/video lists, troubleshooting entries and product blueprints.
- Do not mark future technology domains as approved until requirements, sources and ADRs have been reviewed.

### CI status rule

Frontend and website workflows passed previously on commit `f6f1898e41ceb40c3f6d29345f9481ab6b4dd499`. Backend Checks run #52921264239 passed on 31 December 2026 on the backend source commit and verified dependency installation, typecheck, lint, unit/HTTP integration tests, production build and repository link validation; its lockfile was committed afterward. The backend workflow has now been tightened to frozen installs. Re-check the newest run after this workflow change before treating the frozen backend install as verified.

Keep this section and `ROADMAP.md` in sync with actual GitHub content and workflow evidence. A committed scaffold is not the same as a built, tested or deployed product.
