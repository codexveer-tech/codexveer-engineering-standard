# Codexveer Engineering Standard

**A practical engineering system for choosing, building, testing, shipping and maintaining software.**

> Build the smallest architecture that safely satisfies the product's real requirements. Prefer clear defaults, explain trade-offs, record meaningful exceptions, and improve the standard from evidence gathered in real projects.

**Repository:** [codexveer-tech/codexveer-engineering-standard](https://github.com/codexveer-tech/codexveer-engineering-standard)  
**Owner:** [@codexveer-tech](https://github.com/codexveer-tech)  
**Edition:** Foundation 0.2.x · **Context baseline:** 30 December 2026

## Start here

| Goal | Source |
|---|---|
| Understand purpose, scope and complete plan | [Project context](PROJECT_CONTEXT.md) · [Roadmap](ROADMAP.md) |
| Start a React + Vite product | [React + Vite cookbook](01-cookbooks/frontend/react-vite/README.md) |
| Read the complete frontend reference | [React + Vite Masterbook — 28 chapters](01-cookbooks/frontend/react-vite/MASTERBOOK.md) |
| Check company frontend defaults | [Approved frontend standard](00-approved-standards/frontend-standard.md) |
| Select React + Vite or Next.js | [Frontend technology selection](00-approved-standards/frontend-technology-selection.md) |
| Apply quality gates | [Production quality gates](00-approved-standards/production-quality-gates.md) |
| Continue with an AI coding agent | [AI handoff](AI-HANDOFF.md) · [AGENTS.md](AGENTS.md) |
| Understand decisions/governance | [Governance](GOVERNANCE.md) · [ADR-0001](03-architecture-decisions/0001-frontend-standard-baseline.md) |

## What Codexveer is building

This repository is the public, non-confidential source of truth for Codexveer engineering standards and learning material. It serves the owner and technical leads, developers/collaborators, interns/learners, and clients/stakeholders. It is intended to improve consistency, maintainability, onboarding, product quality and delivery confidence—not to collect every popular library.

## Scope

### Active now: frontend engineering

**React + Vite is the primary stack** for interactive web applications: SaaS workspaces, CRM/ERP systems, admin panels, dashboards, internal tools, customer portals and AI interfaces.

**Next.js is the secondary React framework**, used when requirements justify SSR, public SEO/metadata, React Server Components or integrated server capabilities. It is not the default for every project.

The React + Vite cookbook covers product/rendering selection, setup, architecture, components, routing, URL and remote state, forms, browser/API integration, realtime/offline capabilities, accessibility, performance, security boundaries, reliability, testing, CI/CD, versioning, release, AI-assisted development and professional delivery.

### Future domains: separate standards and cookbooks

These are deliberately outside the frontend standard and will each receive a separate standard, cookbook, learning path and appropriate starter/blueprints:

- Backend engineering and service architecture.
- Database engineering and data modelling.
- API architecture: REST, GraphQL, webhooks and event contracts.
- DevOps, CI/CD, cloud, hosting and infrastructure.
- AI engineering and AI-native products.
- System design, distributed systems, scalability and reliability.
- Security engineering and observability.
- Mobile, desktop and specialised product platforms.

Frontend chapters may define browser-side integration contracts; they do not select backend frameworks, databases, API servers, hosting providers or cloud architecture.

## Approved frontend baseline

| Concern | Company default | Boundary |
|---|---|---|
| Primary application stack | React + Vite | Default for interactive application experiences |
| Secondary React framework | Next.js | Use for justified SSR, SEO/metadata, Server Components or integrated server features |
| Language | TypeScript strict mode | Production baseline |
| Package manager | pnpm | Commit lockfile; frozen installs in CI |
| Architecture | Feature-first with explicit public boundaries; FSD-style where useful; Clean Architecture selectively | Keep simple apps simple; add layers only when they solve real complexity |
| Routing | React Router Data Mode for Vite | Next.js apps use Next.js routing |
| URL state | nuqs for substantial shareable search/filter/sort/page state | Native params suffice for simple cases |
| Remote state | TanStack Query as the one canonical browser remote-data cache | Avoid duplicate caches |
| Local/shared UI state | Native React state first; Zustand only for shared client-only state when needed | Do not mirror server records into another store |
| Forms and validation | React Hook Form + Zod | Validate untrusted runtime data |
| Styling/UI | Tailwind CSS + shadcn/ui with Base UI for new projects | Existing Radix systems remain valid |
| Tests | Vitest + Testing Library + MSW + Playwright | Retain equivalent coverage for existing team tools |
| Accessibility | WCAG 2.2 AA target; automated and manual checks | A score alone does not prove conformance |
| Repository | One repo per app by default | pnpm workspaces/Turborepo when apps/packages genuinely share code |
| AI development | Bounded tasks, repo instructions, tests, reviewable diffs and human approval | AI output is untrusted until reviewed |

The cookbook explains alternatives and trade-offs. **A tool appearing in a chapter does not make it mandatory.** The approved standard is the policy layer.

## Deliverables and actual status

| Deliverable | Completion means | Status |
|---|---|---|
| React + Vite cookbook | Complete reference on product choice, setup, architecture, state/data, quality, security, tests, delivery and AI workflows | **Complete source edition:** 28 chapters and appendices published in the Masterbook |
| Canonical React + Vite starter | Clean-clone runnable starter, approved stack, vertical slice, lockfile, tests and CI | **Next — not published yet** |
| Public docs portal | Explore / Learn / Engineering experience sourced from canonical Markdown | **Planned after starter** |
| Learning library | Official docs, migration guides, practitioner resources and exercises | Planned |
| Reference applications | Admin, CRM and AI workspace validate standards in real use | Planned |
| Broader standards | Separate backend/database/API/DevOps/AI/system-design guides | Future |

See [ROADMAP.md](ROADMAP.md) for the full sequence and acceptance criteria. A source document or scaffold is not production-verified until its checks pass.

## Repository map

| Path | Purpose |
|---|---|
| `00-approved-standards/` | Concise company defaults, selection rules and quality gates |
| `01-cookbooks/` | Detailed how-to material, alternatives, examples and trade-offs |
| `02-project-blueprints/` | Product-specific approaches: SaaS, ecommerce, dashboard, CRM, AI platform |
| `03-architecture-decisions/` | Material decision rationale, consequences and review triggers |
| `04-learning-resources/` | Curated primary documentation and learning material |
| `05-templates/` | Kickoff, README, ADR, code review and handover templates |
| `06-examples-and-starters/` | Example/starter navigation |
| `docs/` | Repository navigation and learner guidance |
| `PROJECT_CONTEXT.md` | Durable charter, decisions, boundaries and future scope |
| `AI-HANDOFF.md` and `AGENTS.md` | Instructions for future contributors and AI agents |
| `ROADMAP.md` | Priorities, workstreams and completion criteria |

## How decisions are made

1. Capture product requirements and delivery constraints before selecting tools.
2. Start from the approved standard and check whether it fits.
3. If it does not fit, compare credible alternatives and record an exception or ADR.
4. Keep the approved standard concise; put implementation detail in the cookbook.
5. Keep project-specific architecture in that project's blueprint/ADR.
6. Revisit recommendations when upstream releases, security guidance or real project evidence changes.

See [GOVERNANCE.md](GOVERNANCE.md) and [CONTRIBUTING.md](CONTRIBUTING.md).

## Quality checks

Run from the repository root:

```bash
node scripts/check-links.mjs
```

GitHub Actions runs this check on pushes to `main` and pull requests. Inspect the actual run for the current commit before describing CI as green.

- [Documentation Checks workflow](https://github.com/codexveer-tech/codexveer-engineering-standard/actions/workflows/docs-check.yml)
- [Security policy](SECURITY.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)

## Public / private boundary

This is a public standards and learning repository. Never commit credentials, API keys, private keys, client personal data, production identifiers, private incident records, confidential commercial terms, restricted runbooks or unapproved client-specific architecture. Use synthetic examples. Keep internal operational material in access-controlled systems.

## Licensing and reuse

Unless a file states otherwise, repository material is distributed under the repository's [LICENSE](LICENSE). Third-party names, marks, quoted works and linked resources remain their owners' property. Verify licence and commercial-use terms before reusing external code, media or hosted services.

---

**Maintenance rule:** recommendations are living guidance, not permanent package mandates. Re-check official documentation, support windows, security advisories and service terms at implementation/upgrade time.
