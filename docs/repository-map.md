# Codexveer Engineering — Repository Map

The repository has three connected layers:

1. **Canonical engineering source:** standards, architecture guides, blueprints, ADRs and reference material.
2. **Learning and example layer:** learning paths, starter applications, examples and exercises.
3. **Presentation layer:** a four-path documentation website for Explore, Learn, Engineering and Reference.

## Top-level structure

| Path | Authority / purpose |
|---|---|
| `00-approved-standards/` | Company-approved standards and quality gates; the frontend standard points to ADR-0002 |
| `01-cookbooks/` | Canonical implementation guides and alternatives |
| `02-project-blueprints/` | Product-specific starting architectures |
| `03-architecture-decisions/` | Material decisions, rationale and review triggers |
| `04-learning-resources/` | Primary sources, learning paths, tutorials and exercises |
| `05-templates/` | Reusable engineering and domain-pack templates |
| `06-examples-and-starters/` | Example and starter navigation |
| `07-reference/` | Pointers, checklists, troubleshooting and migrations |
| `08-future-domains/` | Reserved, not-yet-approved engineering domains |
| `starters/react-vite/` | React + Vite starter source |
| `starters/node-fastify/` | Node + Fastify + PostgreSQL starter source |
| `website/` | Astro + Starlight documentation website source |
| `docs/` | Repository instructions, diagrams, navigation and [bundle and continuity](bundle-and-continuity.md) |
| `scripts/` | Quality checks and canonical-content sync |
| `AGENTS.md`, `AI-HANDOFF.md` | Agent instructions and continuity contract |
| `PROJECT_CONTEXT.md`, `ROADMAP.md` | Project charter and delivery plan |

## Four website pathways

| Website path | Canonical content |
|---|---|
| Explore | `website/src/content/docs/explore/` plus public product/system descriptions |
| Learn | `website/src/content/docs/learn/`, `04-learning-resources/` |
| Engineering | `website/src/content/docs/engineering/`, approved standards, canonical guides, blueprints and ADRs |
| Reference | `website/src/content/docs/reference/`, `07-reference/` |

The generated `website/src/content/docs/source/` directory is a read-only mirror created by `scripts/sync-website-content.mjs`. Do not edit it directly. The website build command runs the sync before building.

## Backend and database source of truth

[ADR-0005](../03-architecture-decisions/0005-backend-architecture.md) controls the backend baseline, [ADR-0006](../03-architecture-decisions/0006-database-default-postgresql.md) the PostgreSQL default and [ADR-0007](../03-architecture-decisions/0007-database-mongodb-alternative.md) the MongoDB election path. Their guides are in [01-cookbooks/backend/node-fastify](../01-cookbooks/backend/node-fastify/README.md) and [01-cookbooks/database](../01-cookbooks/database/README.md).

## API source of truth

[ADR-0008](../03-architecture-decisions/0008-api-contract-openapi.md) controls the API contract and [ADR-0009](../03-architecture-decisions/0009-api-protocol-alternatives.md) other protocols. Guides are in [01-cookbooks/api](../01-cookbooks/api/README.md).

## React + Vite source of truth

[ADR-0002](../03-architecture-decisions/0002-frontend-architecture.md) controls the frontend implementation. The Architecture Guide is normative; the Runtime and Distributed Front-End Engineering Practices companion is educational only.
