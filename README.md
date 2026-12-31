# Codexveer Engineering Standard

**A practical engineering system for exploring, learning, building and referencing reliable software.**

> Build the smallest architecture that safely satisfies the product's real requirements. Prefer clear defaults, explain trade-offs, record meaningful exceptions, and improve the standard from evidence gathered in real projects.

**Repository:** [codexveer-tech/codexveer-engineering-standard](https://github.com/codexveer-tech/codexveer-engineering-standard)  
**Owner:** [@codexveer-tech](https://github.com/codexveer-tech)  
**Edition:** Foundation 0.3.x · **Context baseline:** 30 December 2026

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
| Read the complete frontend cookbook | [React + Vite Masterbook — 28 chapters](01-cookbooks/frontend/react-vite/MASTERBOOK.md) |
| Start a React + Vite project | [Canonical starter](starters/react-vite/README.md) |
| Check company frontend defaults | [Approved frontend standard](00-approved-standards/frontend-standard.md) |
| Choose React + Vite or Next.js | [Frontend technology selection](00-approved-standards/frontend-technology-selection.md) |
| Follow the learning path | [Learning resources](04-learning-resources/README.md) |
| Find implementation checklists | [Reference library](07-reference/README.md) |
| Continue using another AI or developer | [AI handoff](AI-HANDOFF.md), then [AGENTS.md](AGENTS.md) |

## Current technical scope

### Active: frontend engineering

**React + Vite is the primary application stack** for interactive products such as SaaS workspaces, CRM/ERP systems, admin panels, dashboards, internal tools, customer portals and AI interfaces.

**Next.js is the secondary React framework**, selected when requirements justify server rendering, public SEO/metadata, React Server Components or integrated server capabilities. It is not the default for every application.

The frontend standard covers React, Vite, strict TypeScript, pnpm, feature-first architecture, React Router Data Mode, nuqs, TanStack Query, React Hook Form, Zod, Tailwind, Base UI, accessibility, performance, browser security boundaries, testing, delivery, AI-assisted development and professional handover.

### In progress: Backend Engineering

Backend Engineering has now started as a separate domain. Its initial principles, technology comparison, seven-chapter cookbook, blueprints, learning path, reference guides and proposed Node + Fastify API starter are in [08-future-domains/backend](08-future-domains/backend/README.md).

The first starter evaluates Node.js 26 LTS + TypeScript + Fastify 5 + TypeBox. **This is a proposed proof of concept, not an approved company-wide stack.** No database, ORM, identity provider, API gateway, message broker or hosting provider is selected. See the [backend technology proposal](08-future-domains/backend/01-technology-selection.md) and [proposal record](08-future-domains/backend/decisions/0001-node-fastify-proposal.md).

### Separate engineering boundaries

The frontend standard does not prescribe backend implementation. Backend Engineering defines server-side service patterns but does not choose database, API governance, cloud/hosting, identity or observability vendors. Those domains have their own packs in [08-future-domains](08-future-domains/README.md).

## Approved frontend baseline

| Area | Default | Decision boundary |
|---|---|---|
| Application | React + Vite | Next.js only when server rendering/SEO/server capabilities justify it |
| Language | TypeScript strict mode | Production baseline |
| Package manager | pnpm | Commit lockfile; use frozen installs in CI |
| Architecture | Feature-first with explicit public module boundaries | FSD-style concepts where useful; Clean Architecture selectively within complex features |
| Routing | React Router Data Mode | Next.js applications use their native router |
| URL-backed state | nuqs | Use for shareable search, filters, sorting and pagination |
| Remote data | TanStack Query | One canonical remote-data cache |
| Local state | Native React state first | Zustand only for genuinely shared client-only state |
| Forms and validation | React Hook Form + Zod | Validate untrusted runtime data |
| Styling/UI | Tailwind CSS + shadcn/ui on Base UI foundations | Existing Radix systems remain valid |
| Tests | Vitest + Testing Library + MSW + Playwright | Equivalent coverage may be retained in existing projects |
| Accessibility | WCAG 2.2 AA target | Automated and manual checks; a score is not proof of conformance |
| Repositories | One repo per app by default | pnpm workspaces/Turborepo when shared apps/packages justify them |
| AI development | Bounded tasks, repository instructions, tests and human-reviewed PRs | AI output is untrusted until reviewed |

The standard is the policy layer. The cookbook explains alternatives; a package mentioned in a chapter is not automatically required in every project.

## What is in this repository

| Directory | Role |
|---|---|
| [`00-approved-standards/`](00-approved-standards/README.md) | Concise, authoritative company defaults and quality gates |
| [`01-cookbooks/`](01-cookbooks/frontend/react-vite/README.md) | Detailed guides, examples, trade-offs and failure modes |
| [`02-project-blueprints/`](02-project-blueprints/README.md) | Product-specific starting approaches |
| [ADR-0001](03-architecture-decisions/0001-frontend-standard-baseline.md) | Material decision rationale and review triggers |
| [`04-learning-resources/`](04-learning-resources/README.md) | Learning paths and curated primary sources |
| [Domain pack template](05-templates/domain-pack/README.md) | Kickoff, ADR, review, handover and new-domain templates |
| [`06-examples-and-starters/`](06-examples-and-starters/README.md) | Example/starter navigation |
| [`07-reference/`](07-reference/README.md) | Checklists, API boundaries, troubleshooting and migrations |
| [`08-future-domains/`](08-future-domains/README.md) | Backend foundation started; other domain packs reserved and technology decisions separate |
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

Run the starter checks:

```bash
pnpm typecheck
pnpm lint
pnpm test:run
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

The sample task feature uses an in-memory adapter deliberately. No backend or database has been selected. The starter has committed pnpm lockfile and passed the CI typecheck, lint, unit/MSW tests, production build and Playwright smoke journey. These checks validate the scaffold; each product still needs its own security, API and production acceptance review.

## Current delivery status

| Deliverable | Status |
|---|---|
| Approved frontend standard and ADR | Published |
| Complete React + Vite Masterbook | Published: 28 chapters and five appendices |
| Four-lane documentation information architecture | Published in README and website source |
| Astro + Starlight documentation portal | Source, committed lockfile and static build verified in CI; accessibility review and production deployment pending |
| Canonical React + Vite starter | Source, committed lockfile and CI verification complete (typecheck, lint, tests, build and Playwright); product-specific adaptation remains |
| Learning paths and practical reference pages | Frontend library published; backend learning and reference foundations started |
| Backend Engineering | Principles, cookbook, blueprints, learning/reference and Node + Fastify starter; CI verified with committed lockfile, framework approval pending |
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
