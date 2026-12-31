# Codexveer Engineering Standard

**A practical engineering system for exploring, learning, building and referencing reliable software.**

> Build the smallest architecture that safely satisfies the product's real requirements. Prefer clear defaults, explain trade-offs, record meaningful exceptions, and improve the standard from evidence gathered in real projects.

**Repository:** [codexveer-tech/codexveer-engineering-standard](https://github.com/codexveer-tech/codexveer-engineering-standard)  
**Owner:** [@codexveer-tech](https://github.com/codexveer-tech)  
**Edition:** Foundation 0.4.x · **Context baseline:** 1 January 2027

---

## The documentation experience

The repository and the planned public documentation website are organised around four user journeys. This information architecture is the main navigation model; it does not imply that every future technology domain has already been implemented.

![Codexveer Engineering portal information architecture](docs/assets/portal-information-architecture.svg)

| Path | Audience | What belongs here |
|---|---|---|
| [Explore](website/src/content/docs/explore/index.md) | Customers and non-technical stakeholders | What we build, product capabilities, system overviews, workflows and diagrams |
| [Learn](website/src/content/docs/learn/index.md) | Interns, learners and developing engineers | Learning paths, concepts, examples, tutorials and exercises |
| [Engineering](website/src/content/docs/engineering/index.md) | Developers and technical leads | Approved standards, architecture, implementation, trade-offs and decisions |
| [Reference](website/src/content/docs/reference/index.md) | Practitioners during delivery | API references, checklists, troubleshooting and migration guides |

**Website source:** [`website/`](website/README.md). It is built with Astro + Starlight; the site source is committed, but a production deployment has not been configured or verified.

## Start here

| Your goal | Start with |
|---|---|
| Understand the project, scope and decisions | [Project context](PROJECT_CONTEXT.md) |
| See what is complete and what comes next | [Master roadmap](ROADMAP.md) |
| Read the frontend architecture guides | [Normative Architecture Guide](01-cookbooks/frontend/react-vite/Production-Ready%20React%20%2B%20Vite%20%2B%20TypeScript%20Architecture%20Guide.md) and [Educational Companion](01-cookbooks/frontend/react-vite/Runtime%20and%20Distributed%20Front-End%20Engineering%20Practices.md) |
| Start a React + Vite project | [Canonical starter](starters/react-vite/README.md) |
| Check company frontend defaults | [Approved frontend standard](00-approved-standards/frontend-standard.md) |
| Check database defaults | [Approved database standard](00-approved-standards/database-standard.md), [PostgreSQL ADR-0001](08-future-domains/database/decisions/0001-database-default-postgresql.md) and [MongoDB ADR-0002 alternative](08-future-domains/database/decisions/0002-mongodb-alternative.md) |
| Choose React + Vite or Next.js | [Frontend technology selection](00-approved-standards/frontend-technology-selection.md) |
| Follow the learning path | [Learning resources](04-learning-resources/README.md) |
| Find implementation checklists | [Reference library](07-reference/README.md) |
| Continue using another AI or developer | [AI handoff](AI-HANDOFF.md), then [AGENTS.md](AGENTS.md) |

## Current technical scope

### Active: frontend engineering

**React + Vite is the primary application stack** for interactive products such as SaaS workspaces, CRM/ERP systems, admin panels, dashboards, internal tools, customer portals and AI interfaces.

**Next.js is the secondary React framework**, selected when requirements justify server rendering, public SEO/metadata, React Server Components or integrated server capabilities. It is not the default for every application.

The binding React + Vite frontend architecture is recorded in [ADR-0002](03-architecture-decisions/0002-frontend-architecture.md) and its two canonical guides. The companion is educational only; it does not add mandatory implementation requirements.

### Active: Backend Engineering

Backend Engineering is now an active domain governed by [Backend ADR-0002](08-future-domains/backend/decisions/0002-backend-architecture.md). Its accepted baseline is Node.js 26 LTS + TypeScript strict mode + Fastify 5.12.x (security floor 5.12.10+) + TypeBox + Pino + Vitest. This is a backend-domain decision, not a company-wide framework mandate.

The backend cookbook has two canonical guides: the [normative Production-Ready Node.js + Fastify + TypeScript Architecture Guide](08-future-domains/backend/cookbook/Production-Ready%20Node.js%20%2B%20Fastify%20%2B%20TypeScript%20Architecture%20Guide.md) and the [educational Distributed Backend & Runtime Engineering Practices companion](08-future-domains/backend/cookbook/Distributed%20Backend%20%26%20Runtime%20Engineering%20Practices.md). The existing [Node + Fastify starter](08-future-domains/backend/starters/node-fastify/README.md) now persists users, sessions, audit records and tasks in PostgreSQL 18 through Drizzle, with cookie-default/bearer-fallback auth, Argon2id, CSRF and allowlisted credentialed CORS. Database ADR-0001 controls the PostgreSQL default; MongoDB is a documentation-only alternative requiring a project election ADR under Database ADR-0002.

### Separate engineering boundaries

The frontend standard does not prescribe backend implementation. Backend Engineering defines server-side service patterns but does not choose API governance, cloud/hosting, enterprise identity or observability vendors. Database Engineering is active under its own PostgreSQL ADR-0001; MongoDB remains an opt-in project alternative under ADR-0002. Other domains have their own packs in [08-future-domains](08-future-domains/README.md).

## Approved frontend baseline

The React + Vite frontend standard is defined by [ADR-0002](03-architecture-decisions/0002-frontend-architecture.md) and the two canonical guides:

- [Production-Ready React + Vite + TypeScript Architecture Guide](01-cookbooks/frontend/react-vite/Production-Ready%20React%20%2B%20Vite%20%2B%20TypeScript%20Architecture%20Guide.md) — normative.
- [Runtime and Distributed Front-End Engineering Practices](01-cookbooks/frontend/react-vite/Runtime%20and%20Distributed%20Front-End%20Engineering%20Practices.md) — educational companion only.

Do not restate or independently reinterpret the stack here. ADR-0002's Decisions log is the controlling record.

## What is in this repository

| Directory | Role |
|---|---|
| [`00-approved-standards/`](00-approved-standards/README.md) | Concise, authoritative company defaults and quality gates |
| [`01-cookbooks/`](01-cookbooks/frontend/react-vite/README.md) | Detailed guides, examples, trade-offs and failure modes |
| [`02-project-blueprints/`](02-project-blueprints/README.md) | Product-specific starting approaches |
| [ADR-0002](03-architecture-decisions/0002-frontend-architecture.md) | Current React + Vite architecture decision; controls the frontend baseline |
| [`04-learning-resources/`](04-learning-resources/README.md) | Learning paths and curated primary sources |
| [Domain pack template](05-templates/domain-pack/README.md) | Kickoff, ADR, review, handover and new-domain templates |
| [`06-examples-and-starters/`](06-examples-and-starters/README.md) | Example/starter navigation |
| [`07-reference/`](07-reference/README.md) | Checklists, API boundaries, troubleshooting and migrations |
| [`08-future-domains/`](08-future-domains/README.md) | Backend and Database Engineering active; other domain packs reserved and technology decisions separate |
| [`starters/react-vite/`](starters/react-vite/README.md) | Canonical React + Vite application scaffold |
| [`website/`](website/README.md) | Astro + Starlight documentation website source |
| [`docs/`](docs/README.md) | Repository documentation and source map |
| [Repository scripts](scripts/README.md) | Content sync and quality-check scripts |

## Run the website locally

Requirements: Node.js 22.12 or newer and pnpm 10.

```bash
corepack enable
cd website
pnpm install --frozen-lockfile
pnpm dev
```

Build and preview:

```bash
pnpm build
pnpm preview
```

The site copies canonical standards, cookbooks, blueprints, ADRs, learning resources, templates, reference content and future-domain placeholders into a generated read-only source section before dev/build. Edit canonical root Markdown, not the generated copies. The site has a committed pnpm lockfile and its static production build passed GitHub Actions. The production site is not yet deployed.

## Start the React + Vite starter

```bash
corepack enable
cd starters/react-vite
pnpm install --frozen-lockfile
pnpm dev
```

Run the starter checks from `starters/react-vite/`:

```bash
pnpm tsc -b
pnpm lint
pnpm test
pnpm build
pnpm analyze
pnpm exec playwright test
```

The starter is a clean auth/dashboard demonstration aligned to ADR-0002. Its source reconstruction is in progress on the `frontend/react-vite-architecture` branch. The package lockfile still needs regeneration and dependency-backed checks; do not treat it as verified or merge-ready until all requested commands and browser checks pass.

## Current delivery status

| Deliverable | Status |
|---|---|
| Approved frontend standard and ADR | Published |
| React + Vite architecture guides | Two canonical guides committed on the working branch; ADR-0002 is current policy |
| Four-lane documentation information architecture | Published in README and website source |
| Astro + Starlight documentation portal | Source, committed lockfile and static build verified in CI; accessibility review and production deployment pending |
| Canonical React + Vite starter | Reconstructed source on working branch; lockfile regeneration and all requested verification remain pending |
| Learning paths and practical reference pages | Frontend library published; backend learning and reference foundations started |
| Backend Engineering | Accepted Backend ADR-0002, two canonical guides, PostgreSQL-backed Node + Fastify auth starter; implementation in this PR |
| Database Engineering | PostgreSQL 18.x default accepted in Database ADR-0001; MongoDB 8.x alternative documented under ADR-0002; PostgreSQL starter integration in this delivery |
| Other future domains | Structure reserved; technologies and standards not selected |
| Production website hosting/deployment | Not configured |

See [ROADMAP.md](ROADMAP.md) for acceptance criteria and remaining tasks. Never describe a source scaffold as deployed or tested unless there is evidence from the relevant build and workflow.

## How standards and decisions are governed

1. Capture product requirements and delivery constraints before selecting tools.
2. Start from the approved standard and check whether it fits.
3. When it does not, compare credible alternatives and record a reasoned exception or ADR.
4. Keep company-wide standards concise and implementation detail in the cookbook.
5. Keep product-specific choices in that project's blueprint/ADR.
6. Verify fast-changing versions and security claims against official sources.
7. Use human review for architecture, security, data and production decisions.

Read [GOVERNANCE.md](GOVERNANCE.md), [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).

## AI and developer continuity

A future contributor should not need this conversation. Read [AI-HANDOFF.md](AI-HANDOFF.md), [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) and [ROADMAP.md](ROADMAP.md) before changing the repository. The instructions in [AGENTS.md](AGENTS.md) apply to coding agents.

## Public / private boundary

This is a public engineering knowledge base. Never commit credentials, API keys, private keys, client personal data, production identifiers, private incident details, confidential commercial terms or restricted runbooks. Use synthetic examples. Keep private client and company operations material in access-controlled systems.

## Licence and reuse

Unless a file states otherwise, repository material is distributed under [LICENSE](LICENSE). Third-party names, marks, quoted works, code and linked media remain the property of their respective owners. Verify licence and commercial-use terms before reuse.

---

**Maintenance principle:** this repository is a living standard, not a permanent list of package versions. Re-check official documentation, support windows, security advisories and service terms at implementation and upgrade time.
