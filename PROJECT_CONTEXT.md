# Codexveer Engineering Standard — Project Context

**Repository:** `codexveer-tech/codexveer-engineering-standard`  
**Default branch:** `main`  
**Owner:** `@codexveer-tech`  
**Context baseline:** 1 January 2027  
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

React + Vite is an active frontend domain. Its complete mandatory architecture is recorded in [ADR-0002](03-architecture-decisions/0002-frontend-architecture.md) and the normative [Production-Ready React + Vite + TypeScript Architecture Guide](01-cookbooks/frontend/react-vite/Production-Ready%20React%20%2B%20Vite%20%2B%20TypeScript%20Architecture%20Guide.md). The [Runtime and Distributed Front-End Engineering Practices](01-cookbooks/frontend/react-vite/Runtime%20and%20Distributed%20Front-End%20Engineering%20Practices.md) document is educational only. This file does not duplicate stack decisions.

### 4.2 Secondary framework: Next.js

Next.js is a separate framework option when requirements justify server rendering, public SEO/metadata, server components or integrated server capabilities. A Next.js project follows its own routing and rendering conventions. Evaluate product requirements and deployment boundaries before selecting a framework.

The accepted Next.js 16.5.x App Router delta is recorded in [ADR-0003](03-architecture-decisions/0003-frontend-nextjs.md), with a short entry point in `01-cookbooks/frontend/nextjs/README.md`. ADR-0003 shares the backend authentication and API contract with ADR-0002.

A mixed public website and authenticated workspace may be separate applications or one framework if shared requirements make that simpler. Choose based on rendering, ownership, deployment, security and maintenance boundaries—not popularity.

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

Backend and Database Engineering have since been accepted and promoted into the top-level folders. The remaining domains stay in `08-future-domains/`, separate and reserved until requirements and owner approval justify them.

### 4.5 Backend Engineering — accepted domain baseline

Backend Engineering is a separate active domain documented in `01-cookbooks/backend/node-fastify/` and governed by accepted Backend ADR-0005. Its accepted domain baseline is Node.js 26 Active LTS, TypeScript strict mode, Fastify 5.12.x (security floor 5.12.10+), TypeBox, Pino and Vitest with Fastify injection tests. This is an accepted backend-domain baseline, not a company-wide framework mandate for every service.

The cookbook has two maintained guides: the normative Production-Ready Node.js + Fastify + TypeScript Architecture Guide and the educational Distributed Backend & Runtime Engineering Practices companion. The existing `starters/node-fastify/` is extended in place and demonstrates cookie-default/bearer-fallback auth, opaque stateful sessions, Argon2id hashing, CSRF, explicit credentialed CORS and protected dashboard routes.

The existing starter now persists users, sessions, audit events and tasks in PostgreSQL through Drizzle, following Database ADR-0006. MongoDB is documented as an opt-in alternative under Database ADR-0007 and is not shipped by the starter. External identity, API gateway, broker, cloud/hosting and observability choices remain separate.

### 4.6 Database Engineering — accepted default and election path

Database Engineering is an active domain documented in `01-cookbooks/database/`. [Database ADR-0006](03-architecture-decisions/0006-database-default-postgresql.md) accepts PostgreSQL 18.x as the default, with Drizzle ORM, pg through @fastify/postgres, Drizzle Kit migrations and Vitest/Testcontainers. The canonical backend starter ships only this PostgreSQL path.

[Database ADR-0007](03-architecture-decisions/0007-database-mongodb-alternative.md) documents MongoDB 8.x as an alternative, not a competing default. A project must make and obtain approval for an explicit election ADR citing ADR-0007 before introducing MongoDB. The cookbook contains shared rules, a normative PostgreSQL guide, a MongoDB election guide and an engine-agnostic distributed-data companion.

Database code is bounded from backend business logic: repository ports remain in backend feature domain/application layers; engine adapters live in the matching feature infrastructure; `src/db/` contains only client/schema/migration concerns and never imports backend features. Frontend auth/API contracts are unchanged.

### 4.7 API Architecture — accepted contract

[API ADR-0008](03-architecture-decisions/0008-api-contract-openapi.md) accepts REST described by OpenAPI 3.1, versioned in the base URL with `ApiError` errors. [API ADR-0009](03-architecture-decisions/0009-api-protocol-alternatives.md) allows GraphQL, gRPC or WebSockets only through a project election ADR. Guides are in `01-cookbooks/api/`.

## 5. Frontend source of truth

[ADR-0002](03-architecture-decisions/0002-frontend-architecture.md) controls the primary React + Vite architecture. [ADR-0003](03-architecture-decisions/0003-frontend-nextjs.md) controls the secondary Next.js 16.5.x App Router delta and shares the backend contract with ADR-0002. The React + Vite Architecture Guide is normative for its framework; the Runtime and Distributed Front-End Engineering Practices companion is educational only. Do not duplicate frontend stack rules here. Project-specific exceptions must follow repository governance and the ADR process.

## 6. Keep four document types distinct

1. **Approved standard:** concise, authoritative defaults and quality gates.
2. **Cookbook:** detailed how-to, alternatives, examples, trade-offs and failure modes; it does not make every tool mandatory.
3. **Project blueprint:** product-specific architecture adapted to real requirements.
4. **ADR:** rationale, alternatives, consequences and review triggers for a material decision.

The learning library is separate: primary docs, migration guides, selected practitioner writing, named talks/videos, exercises and expected outcomes.

## 7. Project references and boundaries

- `codexveer-nexus` is a private internal project. It may inform company/monorepo governance when the owner supplies that context. Never publish private code, secrets or confidential details.
- `crm-workspace` is a public practical product reference, not a universal template. Evaluate its patterns against the current domain decisions; do not copy unrelated product complexity.
- Do not copy a private or public project wholesale. Extract lessons that fit the current product.

## 8. First three deliverables

### 8.1 React + Vite architecture guides

The two canonical guides and ADR-0002 replace the former React + Vite Masterbook and focused cookbook fragments. The Architecture Guide is the normative implementation source; its companion is educational only. Their content is stored in `01-cookbooks/frontend/react-vite/`.

### 8.2 Canonical React + Vite starter

The canonical React + Vite starter is on `main`. PR #6 merged after its product checks (frozen install, typecheck, lint, 70% coverage, production build, analyzer and Playwright login journey), documentation checks and advanced-workbench checks passed. ADR-0003 is the Next.js 16.5.x reference; a Next.js starter remains deliberately deferred until a real project arrives.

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

1. `03-architecture-decisions/` — accepted ADRs, the mandatory record.
2. `00-approved-standards/` — concise defaults, quality gates and pointers to the owning ADR.
3. Project-specific approved blueprint/ADR.
4. `01-cookbooks/` — normative guides and alternatives.
5. `starters/` — CI-verified reference implementations.
6. Companions, learning resources and informal examples — educational only.

README and roadmap navigate work; they do not override technical standards. Current Git history outranks old ZIPs and AI summaries.

## 11. Production quality contract

Every production project should address requirements/acceptance criteria; server-enforced auth/permissions; runtime validation; accessibility and responsive states; measured performance budgets; loading/empty/error/stale/offline/denied UX where relevant; meaningful tests; lockfile and CI; release/rollback; privacy/security/dependency review; observability and handover.

AI-created code must be bounded, reviewable and tested. Humans own merges, security-sensitive actions, architecture changes and client acceptance.

## 12. Public confidentiality boundary

Never commit API keys, tokens, credentials, private keys, client personal data, production identifiers, private incident details, confidential contracts/pricing or restricted runbooks. Use synthetic examples and keep internal operational material in access-controlled systems.

## 13. Current repository status — 1 January 2027

### Published on main

- Repository foundation, governance, portal navigation and backend-domain foundation remain in place.
- ADR-0002 is committed on `main` and controls the React + Vite architecture.
- The React + Vite starter reconstruction and canonical guides are merged on `main`. PR #6 passed product checks, documentation checks and advanced-workbench checks before merge.
- Backend Engineering has an accepted domain baseline in Backend ADR-0005 and the existing Node + Fastify starter.
- Database Engineering has an accepted PostgreSQL 18.x default in Database ADR-0006, a MongoDB project-election alternative in ADR-0007 and the PostgreSQL-backed starter implementation.

### Current frontend boundary

- React + Vite remains the primary baseline for client-driven authenticated applications.
- Next.js 16.5.x is the secondary framework when rendering/SEO requirements justify it. This documentation change adds ADR-0003 and its cookbook; after merge, ADR-0003 will control the App Router, server/client component, data-access, proxy and shared backend contract.
- Do not create a Next.js starter until a real project pins its runtime, hosting, cookie, caching and rendering requirements.

### Next workstream

The frontend fast-path documentation closes after the ADR, cookbook, pointer alignment and website content synchronization are verified. Backend Engineering is active under Backend ADR-0005. Database Engineering is active under Database ADR-0006 (PostgreSQL default) and ADR-0007 (MongoDB alternative election). Read the owning ADR and normative guide before changing either domain; no hosting, external identity or observability vendor is implied.
