# Codexveer Engineering Standard — Master Roadmap

## Executive priority overview

| Priority | Phase | Outcome | Completion rule |
|---|---|---|---|
| P0 | Foundation | Repository, owner-approved standards, governance and CI | Initial foundation is published |
| P1 | React + Vite cookbook | Complete, accurate and navigable frontend reference | All chapters, images, examples and resources reviewed |
| P2 | Canonical starter | Reusable working React + Vite foundation | Clean install, checks, build and browser tests pass |
| P3 | Public docs portal | Explore, Learn and Engineering website | CI build, responsive/a11y checks and public deployment verified |
| P4 | Learning library | Deep learning packs for all defaults | Curated official docs, articles, named videos and exercises |
| P5 | Reference applications | Validate standard against real products | Documented evidence from progressively complex projects |
| P6 | Governance | Project intake through handover lifecycle | Templates, decision flow and release gates adopted |
| P7 | Team learning | Intern/developer onboarding | Learning paths with assessed projects |
| P8 | Public engineering brand | Articles, diagrams, videos and case studies | Content derived from verified work |
| P9 | Other engineering domains | Backend, DB, DevOps, AI and system design standards | Each domain has its own approved defaults and cookbook |

## P0 — Engineering foundation

- [x] Create public GitHub repository and navigation.
- [x] Record owner-approved frontend defaults.
- [x] Create ADR-0001.
- [x] Establish governance, contribution rules and AGENTS.md.
- [x] Add project kickoff, ADR, code review and handover templates.
- [x] Add project blueprints and learning-resource conventions.
- [x] Add Mermaid diagrams and documentation link validation.
- [ ] Confirm all new deliverables and full source package are published and verified.

## P1 — Complete React + Vite cookbook

### Workstreams
1. Preserve the original December 2026 masterbook as an untouched source snapshot.
2. Retain a Codexveer-integrated masterbook with approved decisions.
3. Split content into 15 navigable parts plus a usage/index guide.
4. Preserve the nine previously approved images and add meaningful alt descriptions.
5. Expand each default technology with mental model, rationale, when/when-not, alternatives and decision criteria.
6. Provide multiple folder structures with the Codexveer hybrid as the recommended option.
7. Include folder trees, data-flow diagrams, code examples and implementation walkthroughs.
8. Cover accessibility (WCAG 2.2 AA, Lighthouse/axe/manual testing), performance, security, testing, state, realtime, offline, CI and version upgrades.
9. Curate official docs, specific articles, named YouTube videos, courses and exercises.
10. Verify version-sensitive guidance and add last-reviewed dates.

**Acceptance:** all chapters render in GitHub and docs site; image links resolve; code examples are consistent with the approved stack; changing claims are sourced.

## P2 — Canonical React + Vite starter

1. Strict TypeScript and pinned Node/pnpm.
2. React + Vite and React Router Data Mode.
3. nuqs for substantial URL state.
4. TanStack Query as the remote/server cache.
5. React state first; Zustand recipe, not mandatory dependency.
6. React Hook Form + Zod.
7. Tailwind + shadcn/ui using Base UI + Lucide.
8. Typed fetch boundary and runtime validation.
9. Vitest + Testing Library + MSW + Playwright.
10. ESLint + Prettier, GitHub Actions and environment example without secrets.
11. Feature-first folders and public module entry points.
12. Runnable vertical slice with loading/empty/error/success states.
13. Generate and commit pnpm lockfile; use frozen installs thereafter.
14. Optional extension recipes for Storybook, PWA, tables, virtualisation, i18n, realtime, Zustand and monitoring.

**Acceptance:** clean clone can install from committed lockfile, run locally, pass typecheck/lint/tests/build and complete critical browser tests.

## P3 — Public documentation experience

**First implementation:** Astro Starlight. It provides a docs-focused accessible theme, Markdown/MDX, configurable navigation and local search. VitePress and Docusaurus are recorded alternatives; revisit if docs versioning or React-specific customisation becomes a primary requirement.

### Audience pathways
- Explore: customers, stakeholders and non-developers — what the standard is, delivery approach and system diagrams.
- Learn: interns and learners — paths, concepts, exercises, resources and knowledge checks.
- Engineering: developers and technical leads — approved standards, architecture, implementation, trade-offs, quality gates and ADRs.

### Workstreams
1. Build a three-pathway homepage.
2. Responsive navigation, keyboard support and search.
3. Generate site content from canonical repository Markdown.
4. Include the nine approved images with alternative descriptions.
5. Add metadata, sitemap and accessible code samples.
6. Run static build and accessibility spot checks.
7. Keep production product hosting as a separate DevOps standard; use GitHub Pages for this public standards portal.

**Acceptance:** site builds from clean checkout, source sync passes, links work, all audiences have useful entry points and Pages deployment is verified.

## P4 — Technology learning library

For every default, maintain official documentation/migration guides, conceptual deep dive, practitioner critique, practical tutorial, specific videos, exercises, expected outputs, reference implementations and last-verified date. Prioritise React, Vite, TypeScript, pnpm, React Router, nuqs, TanStack Query, RHF/Zod, Tailwind, shadcn/Base UI and the testing tools.

## P5 — Reference implementations

| Application | Validate |
|---|---|
| Admin workspace | Routing, accessible UI, forms, authentication UI and shared components |
| CRM | Large tables, URL state, Query cache, optimistic updates, concurrency, offline read policy and safe releases |
| AI workspace | Streaming UI, conversation state, tool approval, cancellation, safe model output and status announcements |

Use Nexus as company governance reference and CRM Workspace as practical React + Vite reference. Do not blindly copy either.

## P6 — Engineering governance

Project intake, product classification, framework selection, architecture review, ADRs, code review, branch/PR policy, quality gates, security/privacy review, accessibility sign-off, release management, maintenance, dependency updates, handover and retrospectives.

## P7 — Developer and intern onboarding

- Beginner: HTML/CSS/JS/TS, browser and React mental model.
- Intermediate: Vite, routing, URL/server/client state, forms, APIs and architecture.
- Advanced: accessibility, security, performance, testing, monorepos, realtime, offline and AI-assisted workflow.

Each level has project work and practical assessment, not just reading.

## P8 — Public engineering knowledge

Publish articles, case studies, diagrams, short videos, technical comparisons and LinkedIn series from verified cookbook work. Never disclose client-confidential information.

## P9 — Separate future domains

1. Backend engineering and API architecture.
2. Database engineering: PostgreSQL, MongoDB, modelling, indexing, transactions, migrations and backups.
3. DevOps and hosting: CI/CD, cloud, Docker, deployment, monitoring, observability and recovery.
4. AI engineering: LLMs, agents, RAG, embeddings, vector databases, MCP, evaluation, safety and cost controls.
5. System design: distributed systems, event-driven architecture, caching, queues, consistency, scalability and reliability.
6. Mobile, desktop and advanced product engineering.

Each domain gets its own approved defaults, cookbook, starter/blueprints and learning resources.

## First-three-deliverable status

### Deliverable 1 — Cookbook
- [x] Preserve original December 2026 source.
- [x] Prepare 15 navigable parts and usage guide.
- [x] Add approved Codexveer overlay.
- [x] Preserve nine approved diagrams.
- [x] Include full source and integrated editions.
- [ ] Complete expert review and verify examples/references chapter by chapter.

### Deliverable 2 — Starter
- [x] Build source tree and working vertical slice.
- [x] Include approved stack and test foundations.
- [x] Include setup, architecture and recipes.
- [ ] Obtain successful remote install, typecheck, lint, test, build and Playwright evidence.
- [ ] Commit generated pnpm lockfile.
- [ ] Validate on a real reference project.

### Deliverable 3 — Documentation site
- [x] Build Astro Starlight site source with Explore/Learn/Engineering pathways.
- [x] Generate 35 pages from canonical Markdown.
- [x] Include nine approved images.
- [x] Add source sync and link checks.
- [x] Add GitHub Actions build and Pages deployment workflow.
- [ ] Verify remote build and Pages deployment.
- [ ] Conduct desktop/mobile, keyboard and screen-reader spot checks.

## Execution rules

- Complete P1, P2 and P3 before broad expansion into other engineering domains.
- Update this roadmap, issues and relevant ADRs when status or decisions change.
- Treat standards as authoritative, cookbooks as learning, ADRs as decision history.
- Measure project startup, consistency, quality, onboarding and reduced rework—not document count.
- Never mark a build, test, deployment or audit complete without checked evidence.
