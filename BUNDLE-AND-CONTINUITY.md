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
- Backend Engineering foundation and proposed Fastify starter: `08-future-domains/backend/`.
- Other reserved future engineering domains: `08-future-domains/`.
- Reusable template for opening a domain: `05-templates/domain-pack/`.

The frontend starter deliberately does not choose a backend, database or hosting provider. The backend pack now has a proposed Node + Fastify proof of concept with in-memory data; it does not choose a database, identity provider or hosting platform and is not an approved company-wide stack.

## Quality commands

```bash
node scripts/check-links.mjs
node scripts/sync-website-content.mjs
cd website && pnpm install --frozen-lockfile && pnpm build
cd ../starters/react-vite && pnpm install --frozen-lockfile && pnpm typecheck && pnpm lint && pnpm test:run && pnpm build
cd ../../08-future-domains/backend/starters/node-fastify && pnpm install --frozen-lockfile && pnpm typecheck && pnpm lint && pnpm test:run && pnpm build
```

For Playwright, install Chromium with `pnpm exec playwright install chromium` and run `pnpm test:e2e`.

## Public / private boundary

Do not add credentials, client data, private incidents, confidential commercial terms or restricted runbooks. Use synthetic examples. Internal projects can inform public standards only after the owner has approved the specific non-confidential lesson to share.
