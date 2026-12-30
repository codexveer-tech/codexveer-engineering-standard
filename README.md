# Codexveer Engineering Standard

A living, practical standard for selecting, building, testing, releasing, and maintaining software at Codexveer.

> Build the smallest architecture that safely satisfies the product's real requirements. Prefer explicit, well-supported defaults; document deviations; improve the standard from evidence gathered in real projects.

## Start here

| I need to… | Start with |
|---|---|
| Understand Codexveer's approved technical defaults | [Approved standards](00-approved-standards/README.md) |
| Start a React + Vite project | [React + Vite cookbook](01-cookbooks/frontend/react-vite/README.md) |
| Choose an architecture for a new product | [Frontend technology selection](00-approved-standards/frontend-technology-selection.md) |
| Understand how the standard is maintained | [Governance](GOVERNANCE.md) |
| Contribute or propose a change | [Contributing](CONTRIBUTING.md) |
| Understand how this repository is organised | [Repository map](docs/repository-map.md) |\n| See what is planned next | [Roadmap](ROADMAP.md) |

## What this repository is

This repository is the public, non-confidential knowledge and standards home for Codexveer engineering. It combines approved standards, practical cookbooks, project blueprints, architecture decision records, curated learning resources, templates, and examples.

It is not a place for client secrets, production credentials, private incident details, confidential contracts, or private runbooks. Those belong in access-controlled company systems.

## Scope and status

**Current focus:** frontend engineering, particularly React + Vite, with Next.js as the secondary React framework when server rendering or framework capabilities are justified.

Backend architecture, database selection, API implementation frameworks, hosting, and infrastructure are intentionally separate future cookbooks. Frontend chapters may explain integration contracts and browser-side concerns without prescribing those other domains.

**Edition:** v0.1.0 foundation. Exact dependency versions are maintained separately and must be verified against official release notes before a project is scaffolded.

## Core principles

- TypeScript strict mode for production frontends.
- pnpm as the package-manager default.
- Feature-first architecture with explicit public module boundaries; apply clean/hexagonal separation inside complex features only.
- React Router Data Mode for React + Vite routing.
- nuqs first for substantial URL-backed search, filter, sort, and pagination state.
- TanStack Query for server state and remote-data caching.
- Native React state first; Zustand only for genuinely shared client state.
- React Hook Form + Zod for forms and runtime validation.
- Tailwind CSS + shadcn/ui using Base UI foundations for new projects.
- Vitest, Testing Library, MSW, and Playwright as the testing baseline.
- WCAG 2.2 AA as the accessibility target, supported by automated and manual testing.
- AI-assisted changes remain task-bounded, tested, reviewed, and human-approved.

## Repository structure

| Directory | Purpose |
|---|---|
| `00-approved-standards/` | Current defaults, selection rules, quality gates |
| `01-cookbooks/` | Detailed technology and practice guides |
| `02-project-blueprints/` | Repeatable product-specific approaches |
| `03-architecture-decisions/` | Material decisions and their history |
| `04-learning-resources/` | Curated primary sources and learning material |
| `05-templates/` | Reusable project and engineering templates |
| `06-examples-and-starters/` | Demonstrations and project starting points |
| `docs/` | Repository navigation and editorial guidance |

## Important distinction

The approved standard is deliberately smaller than the cookbook. A tool appearing in a cookbook does not make it mandatory. A project adopts the approved default when it fits; otherwise, it records a short, reasoned exception in its project documentation or ADR.

## Repository checks

Run `node scripts/check-links.mjs` to validate relative Markdown links. The check is dependency-free.

See [Security](SECURITY.md) and [Code of Conduct](CODE_OF_CONDUCT.md).

## License and reuse

Unless a file says otherwise, documentation and examples are shared under the repository license. Third-party trademarks, logos, quoted material, and linked resources remain the property of their respective owners. See [LICENSE](LICENSE).

## Maintenance

Recommendations are reviewed periodically and after material ecosystem changes. Never treat a point-in-time version snapshot as a permanent version mandate. See [Governance](GOVERNANCE.md).
