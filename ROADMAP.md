# Codexveer Engineering Standard — Master Roadmap

**Baseline date:** 1 January 2027  
**Rule:** committed source, local build, remote CI, deployed service and production-proven product are different statuses. Never combine them.

## Where we are

```mermaid
flowchart LR
  F["Frontend<br/>done"] --> B["Backend<br/>done"] --> D["Database<br/>done"] --> A["API<br/>done"] --> O["DevOps and cloud<br/>documented, not deployed"] --> S["Security<br/>done"] --> R["Observability, system design,<br/>AI, mobile<br/>reserved"]
  classDef done fill:#d8f3dc,stroke:#2d6a4f,color:#081c15
  classDef next fill:#fff3bf,stroke:#b08900,color:#3d2f00
  class F,B,D,A,S done
  class O next
```

"Done" means accepted decisions, guides and, where the domain has one, a starter that passes CI. It does not mean deployed or proven in a product.

## Priority overview

| Priority | Workstream | Outcome | Current status |
|---|---|---|---|
| P0 | Repository foundation | Public repo, governance, standards, templates and link checks | Complete |
| P1 | React + Vite architecture | ADR-0002 and two canonical architecture guides | Complete; guide examples to be rechecked |
| P2 | Canonical React + Vite starter | Auth, session and protected-route example | Passing in CI; manual reviews open |
| P3 | Four-path documentation portal | Explore, Learn, Engineering and Reference website | Builds in CI; not deployed |
| P4 | Learning library | Learning paths, sources and exercises | Paths and front-end packs; video timestamps and a few sources open |
| P5 | Professional reference library | Pointers, checklists, troubleshooting and migrations | Initial pages; enrichment open |
| P6 | Project blueprints and governance | Product-specific starting points | Outlines; needs project evidence |
| P7 | Reference applications | Admin, CRM and AI products validate standards | Planned |
| P8 | Developer onboarding and public knowledge | Assessments, articles and case studies | Planned |
| P9 | Backend Engineering | Node.js + Fastify domain and starter | Accepted; passing in CI |
| P10 | Database Engineering | PostgreSQL default and MongoDB alternative | Accepted; starter uses PostgreSQL |
| P11 | API architecture | REST + OpenAPI contract and alternatives | Accepted; passing in CI |
| P12 | DevOps and cloud | Vendor-neutral deployment and hosting | Accepted; backend deployable, nothing deployed |
| P13 | Security | Baseline, cookbook and protected starters | Accepted; not penetration tested |
| P14 | Other engineering domains | Observability, system design, AI, mobile | Reserved; no technical choices approved |

## P0 — Repository foundation

- [x] Establish the public engineering-standard repository.
- [x] Add governance, contribution, agent instructions, confidentiality rules and templates.
- [x] Add production quality gates and dependency-free Markdown link checks.
- [x] Establish independent decision records for frontend and future domains.

## P1 — React + Vite architecture guides

- [x] Approve ADR-0002 as the controlling frontend architecture record.
- [x] Preserve ADR-0001 as a historical record and mark it superseded without rewriting its body.
- [x] Adopt the Production-Ready React + Vite + TypeScript Architecture Guide as normative.
- [x] Adopt Runtime and Distributed Front-End Engineering Practices as educational companion only.
- [x] Publish the two guides in the canonical cookbook location.
- [ ] Recheck guide code examples against a fresh project and current supported dependency graph.

The former multi-file React + Vite Masterbook/cookbook is superseded by the two canonical guides. Do not reintroduce its stack instructions or restate architecture rules in other documentation.

## P2 — Canonical React + Vite starter

The starter demonstrates login, a server-owned session query, protected route composition and a dashboard.

- [x] Committed lockfile, typecheck, lint, 70% statement coverage, production build, bundle report and browser login journey pass in CI.
- [x] Signing in works against the real backend starter, checked by a test that runs both.
- [ ] Run the three intentional boundary-violation checks.
- [ ] Verify SPA deep-link fallback and hidden production source maps on a deployed build.
- [ ] Complete keyboard, focus, screen-reader and responsive review.
- [ ] Generate client types and an `ApiError` type from the OpenAPI file.
- [ ] Validate the starter against a real project before describing it as production-proven.

## P3 — Four-path documentation portal

The website is under `website/`, built with Astro + Starlight. It presents Explore, Learn, Engineering and Reference.

Canonical Markdown remains in root repository folders. The website build runs `scripts/sync-website-content.mjs` before compiling its generated, read-only source mirror. Do not edit generated content directly.

### Remaining acceptance criteria

- [x] Content sync and website build pass in CI.
- [ ] Confirm generated pages point to the new canonical sources and contain no superseded forward-looking rules.
- [ ] Check keyboard focus, keyboard-only navigation, screen-reader landmarks, responsive layout, contrast and reduced motion.
- [ ] Decide hosting, DNS, analytics and deployment separately; do not imply deployment until completed.

## P4 — Learning library

- [x] Create frontend foundations and React + Vite professional learning-path navigation.
- [ ] Add verified official resources, specific talks/videos, exercises, expected outcomes and review dates.
- [ ] Add assessment rubrics and practical intern onboarding projects.

## P5 — Professional reference library

- [x] Align the frontend/API boundary and troubleshooting pages as pointers to the controlling architecture sources.
- [x] Keep frontend release and pull-request checklists.
- [x] Add a version-aware Vite upgrade procedure.
- [ ] Add troubleshooting from verified failures and tested upgrade paths.

## P6 — Project blueprints and governance

- [x] Maintain product-specific blueprint outlines for SaaS, ecommerce, dashboard, CRM and AI platform.
- [x] Maintain governance, kickoff, ADR, PR and handover templates.
- [ ] Enrich blueprints from real requirements and project evidence without duplicating frontend stack rules.

## P7 — Reference applications

| Project | Validation purpose |
|---|---|
| Admin workspace | Accessible workflows, permissions, form and release behavior |
| CRM workspace | Dense operational workflows, concurrency and data integrity |
| AI workspace | Streaming UX, action approvals, cancellation, provenance and safe rendering |

Use reference projects to validate standards, not to copy optional backend/database choices into every product.

## P8 — Onboarding and public engineering knowledge

- Beginner, intermediate and advanced developer paths with practical assessment.
- Public articles, diagrams, walkthroughs and non-confidential case studies.
- Learning material tied back to canonical standards.

## P9 — Backend Engineering foundation

- [x] Accept Backend ADR-0005 for the backend-domain runtime, framework, modular-monolith structure and frozen frontend auth contract.
- [x] Consolidate the former seven-chapter cookbook into a normative architecture guide and an educational distributed-runtime companion.
- [x] Extend the starter with cookie and bearer auth, opaque server-side sessions, Argon2id, CSRF, allowlisted CORS and protected routes.
- [x] Raise Fastify to the accepted 5.12.10 security floor and enforce 70% statement coverage.
- [x] Promote accepted domains into the top-level folders with one ADR number sequence.

The Node 26 + Fastify 5.12.x baseline applies to the backend domain, not every company service. The starter is a reference implementation, not a production deployment.

## P10 — Database Engineering

- [x] Accept ADR-0006 and ADR-0007 and publish the database cookbook and comparison record.
- [x] Persist users, sessions, audit records and tasks in PostgreSQL with committed migrations.
- [x] Delete expired sessions.
- [x] Use separate runtime and migration database roles, as ADR-0006 requires.

## P11 — API architecture

- [x] Accept ADR-0008 and ADR-0009 and publish the API cookbook.
- [x] Generate the starter specification, add contract tests and serve under `/api/v1/`.
- [x] Return 400, not 500, for malformed JSON and non-UUID ids.
- [ ] Implement pagination and idempotency keys when an endpoint needs them.

## P12 — DevOps and cloud

- [x] Accept ADR-0010 and ADR-0011.
- [x] Publish the standard, cookbook, checklist, troubleshooting and learning path.
- [x] Add a container file, proxy trust, separate database roles, expired-session cleanup and first-user creation to the backend starter.
- [x] Write the Render Blueprint and runbook for the reference demo.
- [ ] Deploy the reference demo and prove sign-in through the `/api` rewrite. Deferred by the owner on 1 January 2027; the [runbook](01-cookbooks/devops/Render%20and%20Neon%20Runbook.md#what-is-expected-to-work) records what is expected.
- [x] Add dependency and code scanning to CI.
- [ ] Decide whether CI also checks formatting ([quality gates](00-approved-standards/production-quality-gates.md)).

## P13 — Security

- [x] Review both starters, fix the main gaps and accept ADR-0012 and ADR-0013.
- [x] Publish the standard, cookbook, checklist, troubleshooting and learning path.
- [ ] Open items G7, G10 and G15 in the [threat model](01-cookbooks/security/threat-model.md).
- [ ] Password change and multi-factor sign-in (needs a decision).

## P14 — Other future engineering domains (reserved)

AI engineering, system design, observability, and mobile and desktop stay reserved; each opens only through the [domain pack](05-templates/domain-pack/README.md).

## Execution rules

1. Follow ADR-0002 and the normative guide for frontend implementation.
2. Keep the companion educational; do not ship its optional capabilities by default.
3. Use frozen lockfile installs in CI; dependency changes arrive through reviewed commits.
4. Do not label source code as tested, build-ready or deployed without evidence.
5. Update README, project context, handoff and this roadmap with material changes.
6. Measure success by maintainability, onboarding, defect reduction and delivery confidence—not raw folder count.
