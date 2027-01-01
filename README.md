![Six connected areas: front end, back end, database, API, DevOps and security](docs/assets/banner.svg)

# Codexveer Engineering Standard

The architecture decisions, technology selections, cookbooks, starters and reference material behind how Codexveer builds software. Use it two ways: as **study material** and as the **engineering roadmap**.

**[Not technical? Start here](docs/plain-language-guide.md)** · **[Study it](#study-path)** · **[Run it](#run-the-starters)** · **[Find a decision](#domain-index)** · **[See the roadmap](#roadmap)** · **[Change it](#make-a-change)**

## Start here, by goal

| If you want to… | Start with | Then |
|---|---|---|
| Understand this without writing code | [Plain-language guide](docs/plain-language-guide.md) | The [roadmap](#roadmap) |
| Learn how it is built | [Study path](#study-path) | [Learning packs](04-learning-resources/packs/README.md) |
| See it working | [Run the starters](#run-the-starters) | Sign in and look around |
| Start a new project | [Project setup guide](docs/start-a-new-project.md) | Answer its questions; it writes your plan |
| Know why a tool was chosen | [What we use and why](#what-we-use-and-why) | The linked decision record |
| Fix or improve something | [Make a change](#make-a-change) | Open a pull request |

## Quick links

| I need… | Go to |
|---|---|
| Frontend architecture | [ADR-0002 React + Vite](03-architecture-decisions/0002-frontend-architecture.md) · [ADR-0003 Next.js](03-architecture-decisions/0003-frontend-nextjs.md) |
| Backend architecture | [ADR-0005 Node.js + Fastify](03-architecture-decisions/0005-backend-architecture.md) |
| Database architecture | [ADR-0006 PostgreSQL](03-architecture-decisions/0006-database-default-postgresql.md) · [ADR-0007 MongoDB alternative](03-architecture-decisions/0007-database-mongodb-alternative.md) |
| API contract | [ADR-0008 REST + OpenAPI](03-architecture-decisions/0008-api-contract-openapi.md) · [ADR-0009 alternatives](03-architecture-decisions/0009-api-protocol-alternatives.md) |
| Security | [ADR-0013 baseline](03-architecture-decisions/0013-security-baseline.md) · [cookbook](01-cookbooks/security/README.md) |
| A plain-language explanation | [Guide for non-developers](docs/plain-language-guide.md) |
| Deployment and hosting | [ADR-0010 requirements](03-architecture-decisions/0010-deployment-architecture.md) · [ADR-0011 options](03-architecture-decisions/0011-hosting-options.md) |
| The frontend/backend contract | [Frontend side](07-reference/frontend-api-boundary.md) · [Backend side](07-reference/backend-api-contract.md) |
| Code to start from | [Starters index](06-examples-and-starters/README.md) |
| Every decision | [Architecture decision records](03-architecture-decisions/README.md) |

## Domain index

| Domain | Status | Decision | Cookbook | Starter |
|---|---|---|---|---|
| Frontend (React + Vite) | Accepted, primary | [ADR-0002](03-architecture-decisions/0002-frontend-architecture.md) | [frontend/react-vite](01-cookbooks/frontend/react-vite/README.md) | [react-vite](starters/react-vite/README.md) |
| Frontend (Next.js) | Accepted, secondary | [ADR-0003](03-architecture-decisions/0003-frontend-nextjs.md) | [frontend/nextjs](01-cookbooks/frontend/nextjs/README.md) | Deferred |
| Backend | Accepted | [ADR-0005](03-architecture-decisions/0005-backend-architecture.md) | [backend/node-fastify](01-cookbooks/backend/node-fastify/README.md) | [node-fastify](starters/node-fastify/README.md) |
| Database (PostgreSQL) | Accepted, default | [ADR-0006](03-architecture-decisions/0006-database-default-postgresql.md) | [database](01-cookbooks/database/README.md) | Inside [node-fastify](starters/node-fastify/README.md) |
| Database (MongoDB) | Accepted, by project election | [ADR-0007](03-architecture-decisions/0007-database-mongodb-alternative.md) | [database](01-cookbooks/database/README.md) | None |
| API architecture | Accepted | [ADR-0008](03-architecture-decisions/0008-api-contract-openapi.md) | [api](01-cookbooks/api/README.md) | Inside [node-fastify](starters/node-fastify/README.md) |
| DevOps and cloud | Accepted; nothing deployed | [ADR-0010](03-architecture-decisions/0010-deployment-architecture.md) · [ADR-0011](03-architecture-decisions/0011-hosting-options.md) | [devops](01-cookbooks/devops/README.md) | Not yet |
| Security | Accepted; not penetration tested | [ADR-0013](03-architecture-decisions/0013-security-baseline.md) · [ADR-0012](03-architecture-decisions/0012-bearer-refresh-token-rotation.md) | [security](01-cookbooks/security/README.md) | Inside both starters |
| Observability | Future | None yet | [Reserved](08-future-domains/security-observability/README.md) | None |
| AI engineering | Future | None yet | [Reserved](08-future-domains/ai-engineering/README.md) | None |
| System design | Future | None yet | [Reserved](08-future-domains/system-design/README.md) | None |
| Mobile and desktop | Future | None yet | [Reserved](08-future-domains/mobile-desktop/README.md) | None |

**Status legend:** *Accepted* is the Codexveer standard for that domain. *Proposed* is under review. *Future* is reserved, with nothing chosen. *Superseded* has been replaced by a newer ADR.

## How the accepted stack fits together

```mermaid
flowchart LR
  subgraph Browser
    V["React + Vite app<br/>ADR-0002"]
    N["Next.js app<br/>ADR-0003"]
  end
  subgraph Server
    F["Node.js + Fastify<br/>ADR-0005"]
  end
  subgraph Data
    P[("PostgreSQL + Drizzle<br/>ADR-0006")]
    M[("MongoDB<br/>ADR-0007")]
  end
  V -- "REST + OpenAPI, ADR-0008" --> F
  N -- "REST + OpenAPI, ADR-0008" --> F
  F --> P
  F -. "only by project ADR" .-> M
```

## What we use and why

| Part | Choice | Why, in one line | Decision |
|---|---|---|---|
| Screens | React + Vite + TypeScript | Fast feedback while building, and mistakes caught before running | [ADR-0002](03-architecture-decisions/0002-frontend-architecture.md) |
| Moving between pages | TanStack Router | Addresses and search filters are type-checked | [ADR-0002](03-architecture-decisions/0002-frontend-architecture.md) |
| Data from the server | TanStack Query | Loading, errors and refreshing handled in one place | [ADR-0002](03-architecture-decisions/0002-frontend-architecture.md) |
| Forms | React Hook Form + Zod | Input is checked before it is sent | [ADR-0002](03-architecture-decisions/0002-frontend-architecture.md) |
| Server | Node.js + Fastify | One language on both sides, with a schema on every route | [ADR-0005](03-architecture-decisions/0005-backend-architecture.md) |
| Database | PostgreSQL + Drizzle | Rules enforced by the database, changes reviewed as SQL | [ADR-0006](03-architecture-decisions/0006-database-default-postgresql.md) |
| API | REST described by OpenAPI | Widely understood, and the description is generated from the code | [ADR-0008](03-architecture-decisions/0008-api-contract-openapi.md) |
| Sign-in | Cookies, with a bearer fallback | Scripts in the page cannot read the session cookie | [ADR-0013](03-architecture-decisions/0013-security-baseline.md) |

## Which document wins

```mermaid
flowchart LR
  A["1 · ADR<br/>the mandatory record"] --> S["2 · Standard<br/>defaults and pointers"] --> C["3 · Cookbook<br/>implementation detail"] --> T["4 · Starter<br/>verified reference"] --> E["5 · Companion<br/>educational only"]
```

When two documents disagree, follow the one further left and fix the other. A project may override a default only through its own accepted ADR.

## Study path

New here? Follow the stages in order. Each ends with something you can show.

| Stage | Read | Do | You can now |
|---|---|---|---|
| 1. Foundations | [Frontend foundations](04-learning-resources/learning-paths/frontend-foundations.md) | Run both starters | Explain how a request travels from screen to database |
| 2. Frontend | [React + Vite path](04-learning-resources/learning-paths/react-vite-professional.md) · [ADR-0002](03-architecture-decisions/0002-frontend-architecture.md) | Add a feature with its own tests | Place code in the right layer |
| 3. Backend | [Backend path](04-learning-resources/learning-paths/backend-engineering.md) · [exercises](04-learning-resources/learning-paths/backend-exercises.md) | Add a route with schemas | Validate input and return safe errors |
| 4. Data | [Database cookbook](01-cookbooks/database/README.md) | Add a table and migration | Change a schema without breaking the running app |
| 5. Contract | [API cookbook](01-cookbooks/api/README.md) | Regenerate the OpenAPI file | Change an API without surprising its clients |
| 6. Delivery | [DevOps path](04-learning-resources/learning-paths/devops-cloud.md) | Put both starters behind one address | Release and recover a service |
| 7. Security | [Security path](04-learning-resources/learning-paths/security.md) | Break your own copy, then fix it | Protect accounts and data |
| 8. Judgement | [Blueprints](02-project-blueprints/README.md) · companion guides | Write an [ADR](05-templates/architecture-decision-record.md) | Defend a trade-off |

**Starting a real project?** [Create it with one command](docs/start-a-new-project.md): it asks the questions that are real choices and keeps the rules that are not. Also use the [kickoff template](05-templates/project-kickoff.md), read the ADR for each domain you need, then copy the starters.

## What the starters look like

The React starter signed in against the Fastify back end, with the local demo account. Deliberately plain: it is the place to start your own design.

| Sign in | Dashboard |
|---|---|
| ![Sign-in form with email and password fields](docs/assets/screenshots/sign-in.png) | ![Dashboard welcoming the signed-in demo account, with a sign-out button](docs/assets/screenshots/dashboard.png) |

<details>
<summary><b>More sign-in and phone screens</b></summary>
<br>

Click a picture to open it full size.

| Missing details | Wrong password |
|---|---|
| <a href="docs/assets/screenshots/sign-in-validation.png"><img src="docs/assets/screenshots/sign-in-validation.png" width="280" alt="Sign-in form with a message under each empty field"></a> | <a href="docs/assets/screenshots/sign-in-refused.png"><img src="docs/assets/screenshots/sign-in-refused.png" width="280" alt="Sign-in form saying the email address or password is incorrect"></a> |

| Phone: sign in | Phone: dashboard |
|---|---|
| <a href="docs/assets/screenshots/phone-sign-in.png"><img src="docs/assets/screenshots/phone-sign-in.png" width="140" alt="Sign-in form on a phone"></a> | <a href="docs/assets/screenshots/phone-dashboard.png"><img src="docs/assets/screenshots/phone-dashboard.png" width="140" alt="Dashboard on a phone"></a> |

</details>

<details>
<summary><b>The learning workbench (practice labs, not the standard)</b></summary>
<br>

A separate app for studying: [what it is and how to run it](labs/react-vite/README.md).

| Feature boundaries | React patterns | Error recovery |
|---|---|---|
| <a href="docs/assets/screenshots/lab-home.png"><img src="docs/assets/screenshots/lab-home.png" width="280" alt="Projects table in the workbench"></a> | <a href="docs/assets/screenshots/lab-react.png"><img src="docs/assets/screenshots/lab-react.png" width="280" alt="React patterns lab"></a> | <a href="docs/assets/screenshots/lab-errors.png"><img src="docs/assets/screenshots/lab-errors.png" width="280" alt="Error recovery lab"></a> |

| Between tabs | Memory leaks | Offline drafts |
|---|---|---|
| <a href="docs/assets/screenshots/lab-tabs.png"><img src="docs/assets/screenshots/lab-tabs.png" width="280" alt="Cross-tab messaging lab"></a> | <a href="docs/assets/screenshots/lab-memory.png"><img src="docs/assets/screenshots/lab-memory.png" width="280" alt="Memory diagnosis lab"></a> | <a href="docs/assets/screenshots/lab-offline.png"><img src="docs/assets/screenshots/lab-offline.png" width="280" alt="Offline drafts lab"></a> |

| Lazy loading |
|---|
| <a href="docs/assets/screenshots/lab-reports.png"><img src="docs/assets/screenshots/lab-reports.png" width="280" alt="Lazy loaded reports lab"></a> |

</details>

<details>
<summary><b>The documentation website, run locally</b></summary>
<br>

Built from this repository by `website/`.

| Home | A topic page |
|---|---|
| <a href="docs/assets/screenshots/site-home.png"><img src="docs/assets/screenshots/site-home.png" width="420" alt="Documentation website home page"></a> | <a href="docs/assets/screenshots/site-database.png"><img src="docs/assets/screenshots/site-database.png" width="420" alt="Database page on the documentation website"></a> |

</details>

## Run the starters

You need Node.js 26, pnpm and PostgreSQL 18. With Docker, `docker compose up -d --wait` in `starters/node-fastify/` starts one that matches `.env.example`.

**1. Backend**, in `starters/node-fastify/`, on port 4000. Set `DATABASE_URL` in `.env` before migrating.

```bash
corepack enable
pnpm install --frozen-lockfile
cp .env.example .env
pnpm db:migrate
pnpm dev
```

**2. Frontend**, in `starters/react-vite/`, on port 3000:

```bash
pnpm install --frozen-lockfile
cp .env.example .env
pnpm dev
```

Sign in with the local demo account from the [backend starter](starters/node-fastify/README.md).

![The React starter's dashboard after signing in to the Fastify starter](docs/assets/starter-dashboard.png)

## Roadmap

```mermaid
flowchart LR
  F["Frontend ✓"] --> B["Backend ✓"] --> D["Database ✓"] --> A["API ✓"] --> O["DevOps and cloud ✓"] --> S["Security ✓"] --> R["Observability · System design<br/>AI · Mobile<br/>reserved"]
```

✓ means accepted and documented, not deployed. Open work is listed in the [roadmap](ROADMAP.md).

## Make a change

1. Architecture changes and new technologies need an ADR. Use the [ADR template](05-templates/architecture-decision-record.md), or the [domain pack](05-templates/domain-pack/README.md) for a whole new domain.
2. Never change an accepted rule silently. If it is in an ADR or a guide's decisions log, edit the ADR first.
3. Update the affected standard, cookbook and starter in the same pull request.
4. Verify locally, then push once:

```bash
node scripts/verify.mjs             # every gate, in parallel
node scripts/verify.mjs --changed   # only what differs from origin/main
```

CI runs the same gates on pull requests, and only for the areas you touched. Backend database tests need Docker locally; the sign-in test across both starters needs PostgreSQL 18.

See [CONTRIBUTING](CONTRIBUTING.md) and [GOVERNANCE](GOVERNANCE.md) for the full process.

## Repository map

| Folder | What goes here |
|---|---|
| [`00-approved-standards/`](00-approved-standards/README.md) | Short company defaults, technology selections and quality gates |
| [`01-cookbooks/`](01-cookbooks/README.md) | Normative guides and educational companions, by domain |
| [`02-project-blueprints/`](02-project-blueprints/README.md) | Starting shapes for products and services |
| [`03-architecture-decisions/`](03-architecture-decisions/README.md) | Every ADR, in one global sequence |
| [`04-learning-resources/`](04-learning-resources/README.md) | Learning paths, exercises and primary sources |
| [`05-templates/`](05-templates/README.md) | ADR, kickoff, review, handover and domain-pack templates |
| [`06-examples-and-starters/`](06-examples-and-starters/README.md) | Index of runnable code |
| [`07-reference/`](07-reference/README.md) | Contracts, checklists, troubleshooting and upgrade routines |
| [`08-future-domains/`](08-future-domains/README.md) | Domains that are not accepted yet |
| `starters/` | [React + Vite](starters/react-vite/README.md) and [Node + Fastify](starters/node-fastify/README.md) source |
| [`labs/`](labs/react-vite/README.md) | Advanced practice workbench, not a standard |
| [`website/`](website/README.md) | Astro + Starlight documentation site, not yet deployed |
| [`docs/`](docs/README.md) · [`scripts/`](scripts/README.md) | Repository documentation and tooling |

## Index of everything

<details>
<summary>Standards</summary>

- [Frontend standard](00-approved-standards/frontend-standard.md) · [technology selection](00-approved-standards/frontend-technology-selection.md)
- [Backend standard](00-approved-standards/backend-standard.md) · [technology selection](00-approved-standards/backend-technology-selection.md)
- [Database standard](00-approved-standards/database-standard.md) · [technology selection](00-approved-standards/database-technology-selection.md)
- [API standard](00-approved-standards/api-standard.md) · [technology selection](00-approved-standards/api-technology-selection.md)
- [DevOps standard](00-approved-standards/devops-standard.md) · [technology selection](00-approved-standards/devops-technology-selection.md)
- [Security standard](00-approved-standards/security-standard.md)
- [Production quality gates](00-approved-standards/production-quality-gates.md)

</details>

<details>
<summary>Cookbooks</summary>

- React + Vite: [normative guide](01-cookbooks/frontend/react-vite/Production-Ready%20React%20%2B%20Vite%20%2B%20TypeScript%20Architecture%20Guide.md) · [companion](01-cookbooks/frontend/react-vite/Runtime%20and%20Distributed%20Front-End%20Engineering%20Practices.md)
- Next.js: [reference](01-cookbooks/frontend/nextjs/README.md)
- Node + Fastify: [normative guide](01-cookbooks/backend/node-fastify/Production-Ready%20Node.js%20%2B%20Fastify%20%2B%20TypeScript%20Architecture%20Guide.md) · [companion](01-cookbooks/backend/node-fastify/Distributed%20Backend%20%26%20Runtime%20Engineering%20Practices.md) · [principles (proposed)](01-cookbooks/backend/node-fastify/backend-engineering-principles.md)
- API: [overview](01-cookbooks/api/README.md) · [normative guide](01-cookbooks/api/Production-Ready%20REST%20%2B%20OpenAPI%20%2B%20TypeScript%20API%20Guide.md) · [principles](01-cookbooks/api/principles.md) · [alternatives](01-cookbooks/api/API%20Protocol%20Alternatives%20Guide.md) · [companion](01-cookbooks/api/API%20Contract%20%26%20Distributed%20Practices.md)
- Database: [shared rules](01-cookbooks/database/README.md) · [PostgreSQL guide](01-cookbooks/database/Production-Ready%20PostgreSQL%20%2B%20Drizzle%20Guide.md) · [MongoDB guide](01-cookbooks/database/MongoDB%20Alternative%20Guide.md) · [companion](01-cookbooks/database/Distributed%20Data%20%26%20High-Scale%20Practices.md)
- DevOps: [overview](01-cookbooks/devops/README.md) · [deployment guide](01-cookbooks/devops/Production-Ready%20Deployment%20Guide.md) · [principles](01-cookbooks/devops/principles.md) · [hosting and costs](01-cookbooks/devops/Hosting%20Options%20and%20Costs.md) · [companion](01-cookbooks/devops/Operations%20and%20Scale%20Practices.md)
- Security: [overview](01-cookbooks/security/README.md) · [guide](01-cookbooks/security/Production-Ready%20Security%20Guide.md) · [principles](01-cookbooks/security/principles.md) · [threat model](01-cookbooks/security/threat-model.md) · [repository settings](01-cookbooks/security/repository-settings.md)

</details>

<details>
<summary>Decisions</summary>

- [ADR-0001 Frontend baseline](03-architecture-decisions/0001-frontend-standard-baseline.md) (superseded)
- [ADR-0002 React + Vite](03-architecture-decisions/0002-frontend-architecture.md)
- [ADR-0003 Next.js](03-architecture-decisions/0003-frontend-nextjs.md)
- [ADR-0004 Node + Fastify proposal](03-architecture-decisions/0004-backend-node-fastify-proposal.md) (superseded)
- [ADR-0005 Backend architecture](03-architecture-decisions/0005-backend-architecture.md)
- [ADR-0006 PostgreSQL default](03-architecture-decisions/0006-database-default-postgresql.md)
- [ADR-0007 MongoDB alternative](03-architecture-decisions/0007-database-mongodb-alternative.md)
- [ADR-0008 API contract](03-architecture-decisions/0008-api-contract-openapi.md)
- [ADR-0009 API protocol alternatives](03-architecture-decisions/0009-api-protocol-alternatives.md)
- [ADR-0010 Deployment architecture](03-architecture-decisions/0010-deployment-architecture.md)
- [ADR-0011 Hosting options](03-architecture-decisions/0011-hosting-options.md)
- [ADR-0012 Refresh token rotation](03-architecture-decisions/0012-bearer-refresh-token-rotation.md)
- [ADR-0013 Security baseline](03-architecture-decisions/0013-security-baseline.md)

</details>

<details>
<summary>Blueprints and learning</summary>

- Products: [SaaS](02-project-blueprints/saas/README.md) · [ecommerce](02-project-blueprints/ecommerce/README.md) · [dashboard](02-project-blueprints/dashboard/README.md) · [CRM](02-project-blueprints/crm/README.md) · [AI platform](02-project-blueprints/ai-platform/README.md)
- Services: [modular monolith API](02-project-blueprints/backend/modular-monolith-api.md) · [async worker](02-project-blueprints/backend/async-worker.md)
- [Learning packs](04-learning-resources/packs/README.md) for the front-end tools
- Paths: [frontend foundations](04-learning-resources/learning-paths/frontend-foundations.md) · [React + Vite](04-learning-resources/learning-paths/react-vite-professional.md) · [backend](04-learning-resources/learning-paths/backend-engineering.md) · [backend exercises](04-learning-resources/learning-paths/backend-exercises.md) · [AI-assisted engineering](04-learning-resources/learning-paths/ai-assisted-engineering.md) · [DevOps and cloud](04-learning-resources/learning-paths/devops-cloud.md) · [database](04-learning-resources/learning-paths/database.md) · [API](04-learning-resources/learning-paths/api.md) · [security](04-learning-resources/learning-paths/security.md)

</details>

<details>
<summary>Reference and templates</summary>

- Checklists: [frontend release](07-reference/checklists/frontend-release.md) · [backend release](07-reference/checklists/backend-release.md) · [pull request review](07-reference/checklists/pull-request-review.md) · [deployment release](07-reference/checklists/deployment-release.md) · [database change](07-reference/checklists/database-change.md) · [API change](07-reference/checklists/api-change.md) · [security release](07-reference/checklists/security-release.md)
- Troubleshooting: [React + Vite](07-reference/troubleshooting/react-vite.md) · [Node + Fastify](07-reference/troubleshooting/node-fastify.md) · [deployment](07-reference/troubleshooting/deployment.md) · [database](07-reference/troubleshooting/database.md) · [API](07-reference/troubleshooting/api.md) · [security](07-reference/troubleshooting/security.md)
- Upgrades: [Vite](07-reference/migrations/vite-upgrades.md) · [Node + Fastify](07-reference/migrations/node-fastify-upgrades.md)
- Templates: [ADR](05-templates/architecture-decision-record.md) · [kickoff](05-templates/project-kickoff.md) · [code review](05-templates/code-review.md) · [handover](05-templates/project-handover.md) · [domain pack](05-templates/domain-pack/README.md)

</details>

<details>
<summary>Project and governance</summary>

- [Project context](PROJECT_CONTEXT.md) · [roadmap](ROADMAP.md) · [changelog](CHANGELOG.md) · [repository map](docs/repository-map.md)
- [Agent instructions](AGENTS.md) · [AI handoff](AI-HANDOFF.md) · [bundle and continuity](docs/bundle-and-continuity.md)
- [Governance](GOVERNANCE.md) · [contributing](CONTRIBUTING.md) · [security](SECURITY.md) · [code of conduct](CODE_OF_CONDUCT.md)

</details>

---

This is a public repository. Never commit credentials, client data, production identifiers or private runbooks; see [SECURITY](SECURITY.md). Material is distributed under the [LICENSE](LICENSE) unless a file states otherwise: documents under [CC BY-SA 4.0](LICENSE), source code under [MIT](LICENSE-CODE). Re-check versions and support windows against official sources before relying on them.
