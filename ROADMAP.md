# Codexveer Engineering Standard — Master Roadmap

**Baseline date:** 1 January 2027  
**Rule:** committed source, local build, remote CI, deployed service and production-proven product are different statuses. Never combine them.

## Priority overview

| Priority | Workstream | Outcome | Current status |
|---|---|---|---|
| P0 | Repository foundation | Public repo, governance, standards, templates and link checks | Complete |
| P1 | React + Vite architecture | ADR-0002 and two canonical architecture guides | ADR on main; guide publication/alignment on working branch |
| P2 | Canonical React + Vite starter | Clean implementation of the approved auth/session contract and protected-route example | Reconstructed on working branch; lockfile and all requested verification pending |
| P3 | Four-path documentation portal | Explore, Learn, Engineering and Reference website | Source committed; build/accessibility/deployment must be rechecked after content alignment |
| P4 | Learning library | Progressive learning paths, sources and exercises | Initial paths committed; content enrichment ongoing |
| P5 | Professional reference library | Pointers, checklists, troubleshooting and migrations | Initial pages aligned; review/enrichment ongoing |
| P6 | Project blueprints and governance | Product-specific approaches and end-to-end delivery practice | Product-specific guidance exists; further evidence-based expansion planned |
| P7 | Reference applications | Admin, CRM and AI products validate standards | Planned |
| P8 | Developer onboarding and public knowledge | Practical assessments, articles, diagrams and case studies | Planned |
| P9 | Backend Engineering | Accepted Node.js + Fastify backend domain and PostgreSQL-backed auth/task starter | ADR accepted; database integration implemented with this delivery |
| P10 | Database Engineering | PostgreSQL 18 default, MongoDB alternative, database guides and PostgreSQL starter path | ADRs and cookbook accepted; starter integration implemented with this delivery |
| P11 | Other engineering domains | DevOps/AI/system-design/security/mobile packs | Reserved structure; no technical choices approved |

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
- [ ] Publish the two supplied guides in the canonical cookbook location and finish repository-wide stale-reference cleanup.
- [ ] Recheck guide code examples against a fresh project and current supported dependency graph.

The former multi-file React + Vite Masterbook/cookbook is superseded by the two canonical guides. Do not reintroduce its stack instructions or restate architecture rules in other documentation.

## P2 — Canonical React + Vite starter

### Source reconstruction

The starter is being rebuilt from scratch against ADR-0002. Its new vertical slice demonstrates login, a server-owned session query, protected route composition and a dashboard. The guide and ADR are the only sources for detailed stack decisions.

### Remaining acceptance criteria

- [ ] Regenerate and commit `starters/react-vite/pnpm-lock.yaml` from the new package manifest.
- [ ] Run `pnpm tsc -b`.
- [ ] Run `pnpm lint`, including all three intentional boundary-violation checks.
- [ ] Run `pnpm test` with V8 coverage and the 70% statement threshold.
- [ ] Run `pnpm build`.
- [ ] Run `pnpm analyze` and confirm `dist/stats.html` exists.
- [ ] Run `pnpm exec playwright test` and confirm the login journey.
- [ ] Verify POST-with-body 401 replay, cookie-mode 204 refresh, SPA deep-link fallback and hidden production source maps.
- [ ] Complete keyboard, focus, screen-reader and responsive review.
- [ ] Validate the starter against a real project before describing it as production-proven.

**Status rule:** the reconstructed source is not verified or merge-ready until the lockfile is regenerated and every required check has actual passing output.

## P3 — Four-path documentation portal

The website is under `website/`, built with Astro + Starlight. It presents Explore, Learn, Engineering and Reference.

Canonical Markdown remains in root repository folders. The website build runs `scripts/sync-website-content.mjs` before compiling its generated, read-only source mirror. Do not edit generated content directly.

### Remaining acceptance criteria

- [ ] Run the canonical content sync and website build after the guide and documentation changes.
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
- [x] Extend the existing Node + Fastify starter in place with cookie/bearer auth, opaque in-memory sessions, Argon2id, CSRF, allowlisted credentialed CORS, protected routes and HTTP integration tests.
- [x] Raise Fastify to the accepted 5.12.10 security floor and enable V8 coverage with the 70% statements gate.
- [x] Align AGENTS, handoff, project context, standards index, root README, backend navigation and website-generated source process.
- [x] Promote backend and database out of `08-future-domains/` into the top-level folders with global ADR numbers.
- [ ] Confirm backend checks, documentation checks and Astro site build pass on the current pull request before merge.

The accepted Node 26 + Fastify 5.12.x baseline applies to the backend domain, not every company service. The existing starter remains an in-memory demo, not a production deployment. Database, ORM, external identity, hosting and platform choices remain separate. Do not change frontend ADR-0002/0003 or database-domain files as part of backend adoption.

## P10 — Other future engineering domains (reserved)

DevOps/cloud, AI engineering, system design, security/observability and mobile/desktop remain reserved. Use the domain-pack template when a domain is formally opened. Do not select technologies in placeholders.

## API Architecture

- [x] Accept ADR-0008 and ADR-0009 and publish the API cookbook.
- [x] Generate the starter specification, add contract tests and serve under `/api/v1/`.
- [ ] Return 400, not 500, for malformed JSON and non-UUID ids.
- [ ] Implement pagination and idempotency keys when an endpoint needs them.

## Execution rules

1. Follow ADR-0002 and the normative guide for frontend implementation.
2. Keep the companion educational; do not ship its optional capabilities by default.
3. Use frozen lockfile installs in CI; dependency changes arrive through reviewed commits.
4. Do not label source code as tested, build-ready or deployed without evidence.
5. Update README, project context, handoff and this roadmap with material changes.
6. Measure success by maintainability, onboarding, defect reduction and delivery confidence—not raw folder count.
