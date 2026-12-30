# AI Handoff — Operating Instructions for Future Contributors

This is the continuity contract for ChatGPT, Codex, Claude Code, Copilot and human developers. No previous conversation is required.

## Read first

1. `README.md` — purpose, scope, repository map and status.
2. `PROJECT_CONTEXT.md` — owner-approved decisions, boundaries and long-term intent.
3. `ROADMAP.md` — priority order and acceptance criteria.
4. `AGENTS.md`, `GOVERNANCE.md`, `CONTRIBUTING.md`.
5. `00-approved-standards/frontend-standard.md` and `frontend-technology-selection.md`.
6. `03-architecture-decisions/0001-frontend-standard-baseline.md`.
7. `01-cookbooks/frontend/react-vite/README.md` and `MASTERBOOK.md`.
8. Relevant product blueprint, template and learning resources.

Before editing, inspect the current GitHub tree, main branch head, open issues/PRs and latest Actions run. Never trust a stale local bundle over current main.

## Repository identity and mission

- Repository: `codexveer-tech/codexveer-engineering-standard`
- Branch: `main`
- Owner: `@codexveer-tech`
- Mission: public, non-confidential engineering standards and learning library.
- Active domain: React + Vite frontend engineering.
- Next milestones: canonical runnable React + Vite starter, then public Explore/Learn/Engineering documentation portal.

## Owner-approved frontend decisions — do not ask the owner to repeat them

- React + Vite is the default for interactive web applications.
- Next.js is the secondary React framework for justified SSR, public SEO/metadata, Server Components or integrated server capabilities.
- Production frontend uses TypeScript strict mode and pnpm.
- Architecture is feature-first with explicit public module boundaries, FSD-style organisation where useful, and Clean Architecture selectively within complex features.
- React Router Data Mode is the Vite SPA routing default. Next.js uses its native router.
- nuqs is preferred for meaningful URL-backed state; canonical URL state contributes to the TanStack Query key.
- TanStack Query is the one canonical remote-data cache.
- Native React state first; Zustand only for shared client-only state when required.
- React Hook Form + Zod for forms and runtime validation.
- Tailwind + shadcn/ui using Base UI foundations for new projects; existing Radix projects remain valid.
- Testing baseline: Vitest + Testing Library + MSW + Playwright.
- WCAG 2.2 AA is the accessibility target, with manual checks in addition to automation.
- One repository per app by default; pnpm workspaces/Turborepo when shared apps/packages justify them; Nx only for complex project graphs.
- AI changes must be bounded, tested, reviewable and human-approved.

Do not silently change company defaults. For a company-wide change, collect evidence, write an ADR, update approved standards, then align cookbooks, blueprints and starter.

## Scope boundaries

The frontend standard does not select backend frameworks, database engines, GraphQL servers, hosting/cloud vendors, container infrastructure or organisation-wide DevOps. Those are separate future standards. Frontend content may describe browser-side API contracts, runtime validation, session UX and error mapping.

Future domains: backend, databases, API design, DevOps/cloud, AI engineering, system design/reliability, security/observability, mobile and desktop.

## Keep artefact types distinct

- Approved standards: concise authority.
- Cookbooks: detailed how-to, alternatives, examples, trade-offs and failure modes; not every tool is mandatory.
- Project blueprints: product-specific starting points adapted to requirements.
- ADRs: material decision rationale, consequences and review triggers.
- Learning resources: official docs, migration notes, selected articles/talks and exercises.

## Mandatory working rules

1. Inspect the current tree and relevant file content before writing.
2. Read the relevant approved standard and ADR first.
3. Do not ask again about decisions already recorded in `PROJECT_CONTEXT.md`.
4. Do not invent owner approval, package versions, benchmarks, citations, test results or deployment status.
5. Verify version/security claims against official sources and date the review.
6. Label content Default, Required, Optional, Advanced, Experimental or Deprecated.
7. A cookbook tool is not automatically required in every project.
8. Preserve approved material and minimise unnecessary changes.
9. Update navigation and cross-links when adding/moving content.
10. Use synthetic data; never publish secrets, customer personal data, private incidents or confidential information.
11. Keep standards, cookbooks, ADRs, blueprints and starter aligned.
12. Distinguish source completion from verified CI, runnable builds and production deployment.

## Verification

Documentation:
```bash
node scripts/check-links.mjs
```

Canonical starter (when present): frozen clean install, typecheck, lint, unit/component tests, production build and Playwright critical journeys.

Docs portal (when present): source-sync check, static build, keyboard and accessibility review.

## CI rules

- Inspect the newest Actions run for the relevant commit.
- Inspect failed job and step logs, not only the badge.
- Fix root causes before retrying.
- Verify a new run against the new commit before saying CI passed.
- A successful historical run does not prove the current commit is green.

## Current work queue

1. Keep the complete 28-chapter React + Vite Masterbook accurate and navigable.
2. Review chapters, code examples and version claims against primary sources and approved defaults.
3. Build canonical React + Vite starter with one end-to-end vertical slice and frozen lockfile.
4. Build the Astro Starlight Explore/Learn/Engineering portal from canonical Markdown, after validating the framework choice.
5. Build technology-specific learning packs.
6. Validate standards through admin, CRM and AI reference projects.
7. Expand separate engineering domains only after the first three foundations are useful.

## Source-of-truth rules

- Current approved standards outrank cookbook prose.
- Accepted ADRs explain material decisions.
- Project-approved blueprint/ADR outranks generic defaults for that project.
- Current official docs outrank stale version snapshots.
- Current Git history outranks old ZIP archives.
- If an asset is missing, do not claim it was committed. Use editable source or report the absence.
- Never say a build, test, deployment or CI passed unless its actual result was checked.

## Completion report

For each unit, report changed paths, content/decisions added, commands/tests actually run, CI run URL/conclusion if available, and remaining gaps. Keep it factual and concise.
