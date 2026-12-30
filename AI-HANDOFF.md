# AI Handoff — Operating Instructions for Future Agents

This file is the continuity contract for ChatGPT, Codex, Claude Code, Copilot and other developer agents. No previous chat is required.

## Read first

1. README.md
2. PROJECT_CONTEXT.md
3. ROADMAP.md
4. GOVERNANCE.md and AGENTS.md
5. 00-approved-standards/frontend-standard.md
6. 03-architecture-decisions/0001-frontend-standard-baseline.md
7. 01-cookbooks/frontend/react-vite/README.md and MASTERBOOK.md
8. starters/react-vite/README.md
9. website/README.md

Before work, inspect current GitHub issues, PRs, branches, Actions runs and repository status. Do not ask the owner to repeat decisions recorded here.

## Repository identity and owner

- Repository: codexveer-tech/codexveer-engineering-standard
- Main branch: main
- Owner: @codexveer-tech
- Public, non-confidential standards and learning repository.

## Decisions already approved

React + Vite primary; Next.js only when SSR, public SEO, server components or framework server capabilities justify it. Strict TypeScript; pnpm; hybrid feature-first + FSD-style public boundaries + selective Clean Architecture; React Router Data Mode; nuqs for substantial URL state; TanStack Query for server state; native React state first and Zustand when shared client state is truly required; React Hook Form + Zod; Tailwind + shadcn/ui using Base UI; Vitest + Testing Library + MSW + Playwright; Storybook for shared/complex products; single repo first, then pnpm workspaces + Turborepo as needed; AI work remains bounded, tested and human-reviewed. Backend/database/API/hosting selections are future separate standards.

## Non-negotiable content rules

- Approved standards are authoritative; cookbooks explain implementation, alternatives and trade-offs.
- A package appearing in a cookbook does not mean every project installs it.
- Prefer official current primary sources. Date fast-changing claims and verify versions.
- Never invent benchmarks, citations, video links or compatibility claims.
- Explain when not to use each technology.
- Lighthouse/axe do not prove WCAG conformance; include manual keyboard and representative screen-reader testing.
- Never publish secrets, client data, private runbooks or incidents.
- Keep the React + Vite cookbook frontend-focused; do not prescribe backend, database or product hosting choices.
- Preserve all nine previously approved diagrams as original assets. Do not silently replace or redraw them.
- Canonical Markdown in the repository is the source of truth for the docs portal. Run the sync script; do not hand-edit generated site content.

## Required workflow

- Work in focused, reviewable commits.
- Update ROADMAP.md, relevant GitHub issues and ADRs when progress or decisions change.
- Run node scripts/check-links.mjs.
- Run node scripts/sync-docs-site.mjs --check after syncing docs.
- Run the docs build and starter checks when dependencies are available.
- Verify GitHub Actions status/logs before claiming success.
- If local registry/network is unavailable, state that clearly and use GitHub Actions evidence where possible.
- Never state a deployment or accessibility audit passed without checking the actual result.

## First three deliveries and acceptance

1. Cookbook: all 15 parts, full integrated book, untouched original source edition, nine original approved visuals, Codexveer default overlay, links, examples, references and technical review.
2. Starter: clean install from a committed lockfile; dev server; strict typecheck; lint; unit/component tests; production build; Playwright critical journey; architecture and setup docs.
3. Docs portal: Explore/Learn/Engineering navigation; canonical Markdown sync; 35+ generated pages; all nine images; accessible responsive navigation and search; successful CI build and verified Pages deployment.

Do not mark source preparation as equivalent to a verified production release.

## AI implementation policy

AI may research, draft, implement and test. Human owner retains approval for architecture defaults, security-sensitive decisions, confidential client delivery and merges. Every task should state scope, requirements, acceptance criteria, constraints and verification evidence.
