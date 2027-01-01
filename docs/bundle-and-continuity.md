# Source bundle and continuity

The current GitHub `main` branch is authoritative. A ZIP, old local copy or AI summary is not authoritative when history has moved forward.

## Clone and navigate

```bash
git clone https://github.com/codexveer-tech/codexveer-engineering-standard.git
cd codexveer-engineering-standard
```

Start with [README](../README.md), then [project context](../PROJECT_CONTEXT.md), [roadmap](../ROADMAP.md), [AI handoff](../AI-HANDOFF.md) and [agent instructions](../AGENTS.md).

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
- API architecture: `03-architecture-decisions/0008-api-contract-openapi.md` and `01-cookbooks/api/`.
- Database Engineering: `03-architecture-decisions/0006-database-default-postgresql.md`, `03-architecture-decisions/0007-database-mongodb-alternative.md` and `01-cookbooks/database/`.
- Reserved, not-yet-accepted engineering domains: `08-future-domains/`.
- Reusable template for opening a domain: `05-templates/domain-pack/`.

The frontend starter deliberately does not choose a backend, database or hosting provider. The backend starter follows accepted ADR-0005 and persists to PostgreSQL under ADR-0006; identity provider and hosting remain undecided.

## Quality commands

```bash
node scripts/verify.mjs             # every CI gate
node scripts/verify.mjs --changed   # only what differs from origin/main
```

Backend tests need Docker. The sign-in test across both starters needs PostgreSQL 18 at `DATABASE_URL`.

## Public / private boundary

Do not add credentials, client data, private incidents, confidential commercial terms or restricted runbooks. Use synthetic examples. Internal projects can inform public standards only after the owner has approved the specific non-confidential lesson to share.
