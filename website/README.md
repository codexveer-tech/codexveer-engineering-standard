# Codexveer Engineering — Documentation Website

The public documentation portal follows four entry paths:

1. **Explore** — customers and non-technical stakeholders.
2. **Learn** — interns, learners and people developing engineering skills.
3. **Engineering** — developers and technical leads working from approved standards.
4. **Reference** — professional checklists, API boundaries, troubleshooting and migration notes.

The site uses Astro + Starlight. Its `pnpm-lock.yaml` is committed, and the static production build passed GitHub Actions. This directory is the implementation source; production hosting and deployment are separate infrastructure decisions.

## Run locally

Requirements: Node.js 22.12 or newer and pnpm 10.34.9 or compatible current pnpm 10.

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

Build a static site:

```bash
pnpm build
pnpm preview
```

## Canonical content rule

Approved standards and detailed cookbook content remain canonical in the repository root. Before development or production build, `scripts/sync-website-content.mjs` mirrors those source directories into `src/content/docs/source/`. Do not edit generated source copies; edit canonical files and rebuild.

Explore, Learn, Engineering and Reference pages are audience-oriented navigation and explanations. They link into canonical technical content rather than forking company rules.

## Information architecture

- **Explore:** what Codexveer builds, product capabilities, system overviews and workflow diagrams.
- **Learn:** progressive paths, concepts, examples and practical exercises.
- **Engineering:** approved defaults, architecture, implementation, trade-offs and the React + Vite Masterbook/starter.
- **Reference:** frontend/API contracts, quality checklists, troubleshooting and migration guidance.
- **Source library:** generated read-only mirror of standards, cookbooks, blueprints, ADRs, learning resources and templates.

## Design principles

- Keep navigation aligned with the four user journeys.
- Ensure visible keyboard focus, responsive layout and reduced-motion support.
- Prefer editable Mermaid source diagrams.
- Never present future backend or infrastructure work as a delivered capability.
- Keep hosting, DNS, analytics and production deployment as separate decisions.
