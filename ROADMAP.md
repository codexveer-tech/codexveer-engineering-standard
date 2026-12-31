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
| P9 | Backend Engineering | Server-side principles, framework evaluation, proposed starter and learning/reference material | Foundation and CI verified independently; framework approval pending |
| P10 | Other engineering domains | Database/API/DevOps/AI/system-design/security/mobile packs | Reserved structure; no technical choices approved |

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

Backend Engineering remains separate under `08-future-domains/backend/`. Its Node.js + Fastify starter remains a proposed proof of concept, not an approved company-wide backend stack. Do not change the backend proposal or `08-future-domains/backend/decisions/` as part of frontend adoption.

## P10 — Other future engineering domains (reserved)

Database, API architecture, DevOps/cloud, AI engineering, system design, security/observability and mobile/desktop remain reserved. Use the domain-pack template when a domain is formally opened. Do not select technologies in placeholders.

## Execution rules

1. Follow ADR-0002 and the normative guide for frontend implementation.
2. Keep the companion educational; do not ship its optional capabilities by default.
3. Use frozen lockfile installs in CI; dependency changes arrive through reviewed commits.
4. Do not label source code as tested, build-ready or deployed without evidence.
5. Update README, project context, handoff and this roadmap with material changes.
6. Measure success by maintainability, onboarding, defect reduction and delivery confidence—not raw folder count.
