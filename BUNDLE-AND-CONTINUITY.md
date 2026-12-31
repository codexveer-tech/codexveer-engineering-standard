# Source bundle and continuity

The current GitHub `main` branch is authoritative. A ZIP, old local copy or AI summary is not authoritative when history has moved forward.

## Clone and navigate

```bash
git clone https://github.com/codexveer-tech/codexveer-engineering-standard.git
cd codexveer-engineering-standard
```

Start with `README.md`, then `PROJECT_CONTEXT.md`, `ROADMAP.md`, `AI-HANDOFF.md` and `AGENTS.md`.

## Four documentation paths

- Explore — stakeholder-friendly product and system explanation.
- Learn — learning paths, concepts, examples and practical exercises.
- Engineering — approved standards, architecture, implementation and decisions.
- Reference — API boundaries, checklists, troubleshooting and migration guides.

The website source is `website/`; canonical Markdown remains in the root folders. Do not edit generated copies in `website/src/content/docs/source/`.

## Starter and docs portal

- Canonical React + Vite frontend starter: `starters/react-vite/`.
- Astro + Starlight portal: `website/`.
- Backend Engineering: `03-architecture-decisions/0005-backend-architecture.md`, `01-cookbooks/backend/node-fastify/` and `starters/node-fastify/`.
- Database Engineering: `03-architecture-decisions/0006-database-default-postgresql.md`, `03-architecture-decisions/0007-database-mongodb-alternative.md` and `01-cookbooks/database/`.
- Reserved, not-yet-accepted engineering domains: `08-future-domains/`.
- Reusable template for opening a domain: `05-templates/domain-pack/`.

The frontend starter deliberately does not choose a backend, database or hosting provider. The backend starter follows accepted ADR-0005 and persists to PostgreSQL under ADR-0006; identity provider and hosting remain undecided.

## Quality commands

```bash
node scripts/verify.mjs   # everything below, in parallel
node scripts/check-links.mjs
node scripts/sync-website-content.mjs
cd website && pnpm install --frozen-lockfile && pnpm build
cd ../starters/react-vite && pnpm install --frozen-lockfile && pnpm typecheck && pnpm lint && pnpm test:run && pnpm build
cd ../node-fastify && pnpm install --frozen-lockfile && pnpm typecheck && pnpm lint && pnpm test:run && pnpm build
```

For Playwright, install Chromium with `pnpm exec playwright install chromium` and run `pnpm test:e2e`.

## Public / private boundary

Do not add credentials, client data, private incidents, confidential commercial terms or restricted runbooks. Use synthetic examples. Internal projects can inform public standards only after the owner has approved the specific non-confidential lesson to share.
