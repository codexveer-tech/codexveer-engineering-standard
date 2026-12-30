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
- Current technical domain: frontend engineering, React + Vite primary and Next.js secondary where justified.
- Documentation website paths: Explore, Learn, Engineering, Reference.

## Owner-approved technical decisions

React + Vite; Next.js only for justified rendering/server needs; strict TypeScript; pnpm; hybrid feature-first/FSD-style public boundaries with selective Clean Architecture; React Router Data Mode for Vite; nuqs for shareable URL state; TanStack Query as the one remote-data cache; React state first and Zustand only for shared client state; React Hook Form + Zod; Tailwind + shadcn/ui with Base UI foundations; Vitest + Testing Library + MSW + Playwright; WCAG 2.2 AA; single repo per app by default with workspace tooling only when justified; bounded, tested, human-reviewed AI work.

Do not ask the owner to repeat these decisions. Do not silently change them. Company-wide change needs evidence, ADR, owner approval and aligned documents.

## Current repository shape

- `00-approved-standards/`: authoritative policy.
- `01-cookbooks/`: detailed how-to and alternatives, including 28-chapter React + Vite Masterbook.
- `02-project-blueprints/`: product-specific starting approaches.
- `03-architecture-decisions/`: rationale, consequences and review triggers.
- `04-learning-resources/`: source references and learning paths.
- `05-templates/`: ADR, kickoff, review, handover and domain-pack template.
- `06-examples-and-starters/`: navigation to examples and starter.
- `07-reference/`: API boundary, checklists, troubleshooting and migration guides.
- `08-future-domains/`: reserved backend/database/API/DevOps/AI/system-design/security/mobile packs; no technology approvals implied.
- `starters/react-vite/`: frontend-only starter with task demo and in-memory adapter.
- `website/`: Astro + Starlight documentation website source with four-path navigation.
- `docs/`: repository navigation and portal information-architecture diagram.
- `scripts/`: Markdown link validation and website source sync.

## Canonical-source rules

- Approved standards and root Markdown are canonical.
- `website/src/content/docs/source/` is generated; never edit it directly.
- Update audience pages by linking to canonical sources, not by duplicating technical policy.
- The portal source is committed, but static build/deployment must be independently verified.
- The starter source is committed, but lockfile/install/tests/build/browser verification remain required.

## Future domains

Do not select frameworks, vendors or services for backend, databases, API servers, DevOps/cloud, AI engineering, system design, security/observability or mobile/desktop until the domain is deliberately opened. Start from `05-templates/domain-pack/`, collect requirements and alternatives, verify official sources and record approvals/ADRs.

## Next actions in priority order

1. Install dependencies and generate/commit pnpm lockfiles separately for `website/` and `starters/react-vite/`.
2. Run website source sync and Starlight build. Fix navigation, route, content schema and styling issues.
3. Run starter clean install, typecheck, lint, Vitest/MSW tests, production build and Playwright. Fix all failures.
4. Add GitHub Actions workflows for the website build and starter quality gates after local commands are stable.
5. Review the four lanes for completeness, link accuracy, keyboard/screen-reader access, responsive layout and useful content.
6. Verify package versions and migration paths against official documentation; maintain date-stamped version policy.
7. Configure hosting/deployment only after infrastructure ownership and choices are approved.
8. Grow learning paths, reference pages and real project blueprints.
9. Open future engineering domains only when justified by project needs.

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
  Then run dependency-backed builds and tests as described in each subproject README.
- Report exact changed paths, commands run, results and remaining gaps. Perform work in the current task; do not promise background work.

