# The React + Vite Frontend Engineering Masterbook

## The decision, architecture, delivery, and AI-era field guide

# Contents {#contents}

- [How to use this masterbook](#how-to-use)
- [Part I — Choose the right software shape](#part-i)
  - [1. What React + Vite is—and what it is not](#ch-01)
  - [2. Classify the product before writing code](#ch-02)
  - [3. Product discovery, UX, and delivery planning](#ch-03)
- [Part II — A modern, free-first stack](#part-ii)
  - [4. Recommended baseline stack](#ch-04)
  - [5. Create the project correctly](#ch-05)
- [Part III — Architecture and folders](#part-iii)
  - [6. Architecture principles](#ch-06)
  - [7. Folder structures: choose among proven patterns](#ch-07)
  - [8. Component architecture and reusable UI](#ch-08)
- [Part IV — Data, state, API and realtime](#part-iv)
  - [9. State management](#ch-09)
  - [10. Cross-tab, background and real-time communication](#ch-10)
- [Part V — Accessibility, performance, SEO and UX](#part-v)
  - [11. Accessibility engineering](#ch-11)
  - [12. Performance engineering and Lighthouse](#ch-12)
- [Part VI — Security, privacy and reliability](#part-vi)
  - [13. Security for browser applications](#ch-13)
  - [14. Reliability, errors and observability](#ch-14)
- [Part VII — Testing, delivery and operations](#part-vii)
  - [15. Testing strategy](#ch-15)
  - [16. CI/CD](#ch-16)
- [Part VIII — Repositories, monorepos and team design](#part-viii)
  - [17. Repository architecture](#ch-17)
- [Part IX — Version management, dependencies and upgrades](#part-ix)
  - [18. Version strategy](#ch-18)
- [Part X — Product capabilities and specialised frontend systems](#part-x)
  - [19. Choosing capabilities by product requirement](#ch-19)
- [Part XI — AI-assisted engineering and AI features](#part-xi)
  - [20. How AI changes frontend engineering](#ch-20)
- [Part XII — Integration architecture](#part-xii)
  - [21. Choose the backend and API contract](#ch-21)
  - [22. Browser platform capabilities](#ch-22)
  - [23. Forms, imports, exports and operational UX](#ch-23)
- [Part XIII — Delivery, freelance practice and governance](#part-xiii)
  - [24. A professional project lifecycle](#ch-24)
  - [25. Versioning, feature flags and release operations](#ch-25)
- [Part XIV — The master production gate](#part-xiv)
  - [26. Complete production-readiness checklist](#ch-26)
- [Part XV — Quick reference and appendices](#part-xv)
  - [27. The ten decisions before the first sprint](#ch-27)
  - [28. Recommended build sequence](#ch-28)
  - [Appendix A — Example feature module](#app-a)
  - [Appendix B — Repository instruction file](#app-b)
  - [Appendix C — Reusable engineering prompts](#app-c)
  - [Appendix D — Glossary](#app-d)
  - [Appendix E — Official documentation and source library](#app-e)

## About this edition

> **Expanded practice edition:** detailed Vite 8, feature architecture, advanced React, cross-tab, tree-shaking, memory, Error Boundary, IndexedDB and PWA walkthroughs are integrated into their relevant chapters. Runnable examples live in the [React + Vite advanced workbench](../../../../labs/react-vite/workbench/README.md), with lab links inside each chapter.


**Reference edition:** 30 December 2026  
**Audience:** solo developers, freelancers, product engineers, technical leads, and teams building maintainable web frontends  
**Bias:** free-first, open standards, open-source tools where practical, boring defaults before fashionable complexity  
**Status:** a versioned engineering handbook. Re-check current release notes, browser support, and hosting terms before production upgrades.

> **The governing principle:** build the smallest architecture that safely satisfies the product's real requirements, then evolve it through evidence. React + Vite is a strong toolset—not a universal answer to every software problem.

**Diagram source:** decision and architecture diagrams are maintained as editable Mermaid in [the architecture diagram catalogue](assets/architecture-diagrams.md).


---

# How to use this masterbook {#how-to-use}

This is a navigable reference, not a course that must be read linearly. The architecture and examples build on the supplied React + Vite starter reference, while adding software selection, accessibility, testing, security, delivery, monorepos, version governance and AI-era workflows.

| Reader's job | Start here | Then use |
|---|---|---|
| Decide whether React + Vite is right | Part I | Product-type blueprints in Part X |
| Start a new project | Part II | Parts III–IV for structure and data |
| Choose a folder architecture | Chapter 7 | Chapter 6 for principles and boundaries |
| Choose state management | Chapter 9 | Chapter 10 for cross-tab/realtime; Part XII for API and browser integration |
| Build a reusable UI system | Chapter 8 | Chapter 11 for accessibility and Chapter 12 for performance |
| Make the app accessible and fast | Part V | Production gate in Part XIV |
| Scale to multiple apps or teams | Part VIII / Chapter 17 | Part IX for versions; Part VII for CI/CD |
| Choose backend/API and integrations | Part XII | Chapters 21–23 for contracts and browser capabilities |
| Use AI agents safely | Part XI | Appendices B–C for instructions and prompts |
| Freelance or deliver a client project | Chapters 3 and 24 | Chapter 24 for intake, scope, handover and maintenance |

**Reading rule:** do not install every tool in this guide. Pick one default per concern, ship one vertical slice, measure the gaps, and add another tool only when a real requirement justifies it.

## Editorial labels

- **Default:** best starting choice for most new React + Vite applications.
- **Use when:** a specific constraint makes an alternative better.
- **Optional:** useful, but not part of the minimum stack.
- **Advanced:** powerful and easy to misuse; introduce only with a clear need.
- **Paid / limited free tier:** the core tool may be free/open-source, but hosted usage, scale, or advanced features may cost money.

## What “free” means here

A tool can be open-source and free to self-host while its hosted service has limits or paid plans. A free tier may change, impose usage limits, restrict commercial use, or exclude team features. Check current terms before promising a client a service will remain free. The recommended core engineering stack can be built without paying for a proprietary framework.

---

# Part I — Choose the right software shape {#part-i}

# 1. What React + Vite is—and what it is not {#ch-01}

## 1.1 Understand the pieces

| Piece | Responsibility | Mental model |
|---|---|---|
| React | Builds interfaces from components and state | UI composition and rendering |
| TypeScript | Adds static type checking to JavaScript | A design-time safety net, not runtime validation |
| Vite | Development server, build pipeline, plugin system, asset handling | The workshop and packaging line |
| Router | Maps URLs to screens, layouts, loaders, and actions | Navigation and route lifecycle |
| Data/cache layer | Fetches, shares, caches, invalidates, and updates server data | The client-side read model |
| Backend | Authentication, permissions, business rules, validation, persistence | The authority |
| Hosting/CDN | Serves built assets and routes traffic | Distribution |

React + Vite normally produces a client-rendered application. The browser downloads the application shell, JavaScript starts, React renders the interface, and the app talks to backend services. Vite can also participate in server-rendering workflows, but a plain Vite SPA does not automatically provide SSR, durable APIs, authentication, a database, or SEO guarantees.

## 1.2 The SPA request lifecycle

```text
User opens URL
      |
      v
CDN / static host serves index.html + hashed assets
      |
      v
Browser downloads JavaScript and CSS
      |
      v
React starts, router resolves URL, app renders
      |
      v
Feature requests data through API boundary
      |
      v
Backend authenticates, authorises, validates, and queries storage
      |
      v
Response is validated and placed in the query cache
      |
      v
React renders data, loading, empty, or error state
```

**Implication:** the backend must be the security authority. Hiding a button in React is not permission enforcement. Types are not validation of network data. A successful local build does not prove that production routing, cookies, CORS, caching, or headers are correct.

## 1.3 When React + Vite is an excellent fit

- Logged-in SaaS products, internal business tools, admin panels, dashboards, workflow applications, and customer portals.
- Applications where people spend time interacting after login rather than discovering public pages through search.
- Product interfaces with complex filters, forms, tables, charts, editors, and client-side navigation.
- Frontends that consume a separate REST, GraphQL, or event-driven backend.
- Embedded products or browser-based tools where the browser is the primary runtime.

## 1.4 When it is not the best default

| Requirement dominates | Consider first | Why |
|---|---|---|
| Editorial pages, docs, mostly static content | Astro or a static-site generator | Content-first rendering with less client JavaScript |
| Public routes need SSR, server loaders/actions, metadata, or server-first rendering | Next.js or React Router Framework Mode | Server rendering is an architectural feature, not an afterthought |
| Native iOS/Android UX, platform APIs, app-store distribution | React Native or native tools | A browser SPA is not a native mobile app |
| Desktop window, OS integration, native packaging | Tauri or Electron | These provide the desktop shell; React is the UI layer |
| Offline-first/local-first product | React + Vite can work, but design IndexedDB, sync, conflict resolution, and PWA behavior early | Offline support is a data architecture, not a service-worker checkbox |
| Public commerce with complex SEO and transactions | Commerce platform or React framework plus trusted commerce backend | A SPA alone does not solve checkout, inventory, tax, or search indexing |
| Independently deployed micro-frontends | Micro-frontends only if team boundaries demand them | Runtime composition adds versioning, performance, and debugging costs |

## 1.5 Decision tree

[Diagram — Product type decision flow (editable Mermaid source)](assets/architecture-diagrams.md#1-product-and-framework-selection)

Use the diagram as a filter, then ask:

1. Must a route's HTML contain meaningful content before JavaScript runs?
2. Are social previews, search metadata, or crawlable public pages commercially important?
3. Does the product require authenticated server actions or route-level server data?
4. Is the app mostly content or mostly interaction?
5. Must it work offline, install, use background sync, or coordinate with native OS features?
6. Will one team deploy one app, or do several teams need independently released apps?

If questions 1–3 are central, evaluate SSR/framework options before choosing a plain SPA. If question 5 is central, design local data and sync before selecting libraries. If question 6 is central, evaluate a monorepo before micro-frontends.

# 2. Classify the product before writing code {#ch-02}

Different software types need different architectures. A universal React folder template cannot make these requirements disappear.

| Software type | Typical frontend characteristics | Key architecture question | Likely direction |
|---|---|---|---|
| Marketing / landing page | Few routes, forms, analytics, SEO | Must non-developers edit content? | Astro, CMS, or simple Vite if interactive-only |
| Blog / publication | Content model, authors, tags, RSS, metadata | Who publishes, previews, and revises? | CMS + Astro or SSR framework |
| Documentation portal | Search, versioned docs, navigation, code snippets | Multiple product versions and translations? | Docusaurus, VitePress, Astro, or framework |
| SaaS dashboard | Login, roles, tables, forms, workflows, API cache | What is server state and what is permissioned? | React + Vite SPA or framework |
| Admin / back office | Complex forms, audit trails, bulk actions | Can destructive actions be recovered? | React + Vite; explicit permissions and audit |
| E-commerce | Catalog, search, cart, checkout, SEO, inventory | Which system owns price, tax, stock, payments? | Commerce platform/backend + SSR/SSG where useful |
| Marketplace | Multiple actors, listings, moderation, payouts | Who owns each entity and dispute? | Domain-oriented app + robust backend |
| Real-time collaboration | Presence, shared edits, conflict handling | Event-based, CRDT-based, or server-authoritative? | React + WebSocket/SSE + collaboration backend |
| Offline-first field app | Local records, intermittent network, sync queues | How are conflict, privacy, and identity handled? | PWA + IndexedDB + sync engine |
| Analytics | Large tables, charts, filters, exports | How much data can be aggregated server-side? | React + query cache + virtualisation |
| AI assistant/workflow | Streaming, tool results, citations, feedback, evals | What actions can the model request and who authorises? | React UI + backend orchestration + model API |
| Browser extension | Popup, options, content scripts, background worker | What runs in page vs extension context? | React + Vite-compatible extension tooling |
| Embedded widget | Small bundle, isolated styles, host-page constraints | How prevent CSS collisions and version conflicts? | Web Components or isolated React bundle |
| Mobile app | Device capability, offline, native navigation | Is native UX required? | React Native, not Vite SPA alone |
| Desktop app | OS APIs, filesystem, native installer/updater | Does UI access local files/system services? | Tauri/Electron with React UI |

## 2.1 Requirements that change the design

Record users (anonymous/authenticated/admin/staff/customer), access model (public/private/tenant/role/attribute), target devices, connectivity, data volume, freshness requirements, search needs, compliance/privacy obligations, number of apps/teams, release cadence, uptime expectation, and budget for hosting, auth, storage, monitoring, email, and AI.

## 2.2 Convert requirements into acceptance criteria

Weak: “The dashboard should be fast and modern.”

Strong: “On a mid-range mobile device and typical 4G, the projects route shows a meaningful loading state immediately, meets agreed field Core Web Vitals targets at the 75th percentile, supports keyboard-only filtering, preserves filters in the URL, and never exposes another tenant's records.”

A useful requirement names the actor, action, expected result, failure state, and verification method.

# 3. Product discovery, UX, and delivery planning {#ch-03}

## 3.1 Start with a product map

For every feature capture the user goal, actor, route, data entities, ownership, actions, side effects, permissions, loading/empty/error/success/stale/offline states, analytics events, privacy constraints, and accessibility expectations.

## 3.2 Build one vertical slice

```text
User story
   -> route / navigation
   -> screen / components
   -> feature workflow
   -> typed API function
   -> backend contract
   -> loading / empty / error / success states
   -> unit + integration + browser test
   -> accessibility + performance check
   -> release + monitoring
```

Build a complete small path through the stack before ten isolated screens. A vertical slice tests routing, auth, data contracts, error handling, and hosting early.

## 3.3 Plan with risk, not only feature count

Prioritise by user value, uncertainty, impact if wrong, and dependencies. Validate high-risk unknowns first: auth model, payment handoff, offline sync, large data, third-party APIs, real-time editing, accessibility, and public SEO.

## 3.4 Freelancer / client delivery discipline

A professional project needs written scope, assumptions, out-of-scope list, deliverables, content responsibility, acceptance process, revision policy, browser/device support, accessibility target, security responsibilities, hosting ownership, warranty window, maintenance rate, and handover plan. “Make it responsive” is not a measurable specification.

---

# Part II — A modern, free-first stack {#part-ii}

# 4. Recommended baseline stack {#ch-04}

This is the recommended baseline for a conventional logged-in React product. It is intentionally smaller than the ecosystem.

| Concern | Default | Why | Alternative trigger |
|---|---|---|---|
| UI | React 19.3 | Component model and ecosystem | A different runtime better fits the product |
| Language | TypeScript, strict mode | Safer refactoring/contracts | Tiny disposable prototype may use JS |
| Build | Vite 8.4 line | Fast local development and production build | SSR/framework requirements |
| Runtime | Node 26 Active LTS line | Current supported LTS baseline | Documented platform constraint |
| Package manager | pnpm | Reproducible installs and workspaces | Client/team standard requires npm/Yarn |
| Routing | React Router 8 Data Mode | Mature route/data lifecycle | Typed search params are central: TanStack Router |
| Server data | TanStack Query 5 + `fetch` | Cache, mutation, retry, cancellation, invalidation | Redux-centred app: RTK Query |
| Local UI state | React state + Context | Minimal, native, predictable | Shared client state grows: Zustand/Redux Toolkit |
| Forms | React Hook Form + Zod 4 | Efficient form state + runtime schema | Complex typed forms: TanStack Form |
| Styling | CSS Modules or Tailwind 4 | Predictable, production-ready options | Existing tokenised CSS architecture |
| UI primitives | shadcn/ui (choose Base UI or Radix consistently) | Copy-owned components and composable primitives | Complete vendor system: MUI/Mantine |
| Icons | Lucide | Consistent open-source icon set | Bespoke brand icon system |
| Tests | Vitest 5 + Testing Library + MSW | Fast component/integration feedback | Browser workflow: Playwright |
| Browser tests | Playwright | Browser workflows and traces | Existing Cypress standard |
| Quality | ESLint + Prettier, or Biome | Static rules and consistent formatting | Choose one coherent toolchain |
| Accessibility | axe-core + manual testing + Lighthouse | Layered verification | Never rely on a score alone |
| UI workshop | Storybook 11 | Catalogue and reproducible states | Too small to justify another process |
| Dependency automation | Renovate or Dependabot | Reviewable update PRs | Central platform manages updates |
| CI | GitHub Actions | Accessible entry path, usage-limited | Organisation has another CI platform |

## 4.1 Version snapshot — 30 December 2026

| Project | Verified current line/snapshot | Practical note |
|---|---|---|
| React | 19.3 | View Transitions and Fragment Refs stable in this line |
| Vite | 8.4.x; npm listing showed 8.4.6 | Follow Vite support policy before pinning |
| React Router | 8.5.5 | Choose Declarative, Data, or Framework Mode intentionally |
| Vitest | 5.1 | Use current Vite-compatible config |
| TypeScript | 7.1 | Confirm TS plugin/build-tool compatibility before a major upgrade |
| Node.js | 26 Active LTS line | Pin same major locally and in CI |
| Tailwind CSS | 4.x | Official Vite plugin is available |
| Zod | 4.x | Enable strict TS; validate external values at runtime |
| TanStack Query | 5.x | Server-state cache, not a universal global UI store |

**Do not copy this as a permanent lockfile.** It is a point-in-time reference. The lockfile captures exact versions; the release policy controls how they move.

## 4.2 Minimum viable professional stack

Start with React + TypeScript + Vite + pnpm; a router only if multiple routes; `fetch` and local state for a tiny app; Query when server data is shared/cache-sensitive; CSS Modules or Tailwind; Vitest + Testing Library; Playwright for critical journeys; ESLint/Prettier or Biome; strict type check; lockfile; CI build; Lighthouse, axe, keyboard and screen-reader checks. Add tools only as needs emerge.

# 5. Create the project correctly {#ch-05}

## 5.1 Prerequisites

Install current Node LTS, Git, and pnpm. Use the same Node major on developer machines, CI, and deployment. Record it in `.nvmrc`, `.node-version`, Volta config, or the team's chosen tool.

```bash
corepack enable
pnpm --version
node --version
```

## 5.2 Scaffold a Vite React TypeScript application

```bash
pnpm create vite my-app --template react-ts
cd my-app
pnpm install
pnpm dev
```

Open the local URL printed by Vite. Do not replace every generated file immediately. Make a clean baseline commit, then add only necessary systems.

## 5.3 Suggested scripts

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "typecheck": "tsc -b --pretty",
    "lint": "eslint .",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "test": "vitest",
    "test:run": "vitest run",
    "test:e2e": "playwright test"
  }
}
```

Adjust scripts to the installed tools. Avoid scripts that silently succeed if a tool is absent. CI should run the same commands as developers.

## 5.4 Example Vite config

```ts
// vite.config.ts
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    proxy: {
      '/api': { target: 'http://localhost:3000', changeOrigin: true },
    },
  },
});
```

Use Tailwind's plugin only if Tailwind is selected. Mirror `@` in the TypeScript configuration; Vite aliases do not automatically configure TypeScript.

## 5.5 TypeScript configuration principles

Use strict mode, module resolution appropriate to the build tool, separate browser and Node environments where needed, and avoid accidental JavaScript in a TS-only codebase. Do not use `skipLibCheck` as a permanent workaround unless the trade-off is understood.

A strict baseline to consider:

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "noFallthroughCasesInSwitch": true,
    "forceConsistentCasingInFileNames": true,
    "isolatedModules": true,
    "verbatimModuleSyntax": true
  }
}
```

Check exact options against the selected TS version and template. Strictness should improve clarity, not create unsafe casts everywhere.

---

## 5.6 Vite 8 under the hood: development and production are different jobs

Vite is not merely a fast bundler. It gives the browser a development module graph quickly, then produces an optimised production asset graph. These paths solve different problems.

~~~mermaid
flowchart TD
  A["Source files and package imports"] --> B{"Mode"}
  B -->|Development| C["Vite dev server"]
  C --> D["Serve HTML and native ESM modules"]
  D --> E["Transform requested modules"]
  E --> F["Dependency optimisation"]
  F --> G["HMR updates affected module boundaries"]
  B -->|Production| H["Vite build pipeline"]
  H --> I["Rolldown builds the module graph"]
  I --> J["Oxc-powered transforms and optimisation"]
  J --> K["Tree shaking and code splitting"]
  K --> L["Hashed CSS, JS and assets"]
  L --> M["Static hosting and browser cache"]
~~~

| Concern | Development | Production |
|---|---|---|
| Primary goal | Fast feedback while editing | Small, cacheable and reliable output |
| Module delivery | Native ESM requests with on-demand transforms | Bundled and optimised assets |
| Dependency optimisation | Prepares dependencies for browser consumption | Not the same as production tree shaking |
| Updates | HMR updates affected modules where possible | Deployment publishes new versioned assets |
| Diagnostics | Server logs, network requests and HMR behaviour | Build output, chunk sizes, source maps and runtime traces |

Vite 8 uses Rolldown as its unified bundler and Oxc-based tooling. Older tutorials describing an esbuild dependency optimiser plus Rollup production bundler explain an earlier Vite architecture. Keep that history labelled; do not copy old configuration into a current project without checking the major version.

**Version-sensitive configuration:** Vite 8 exposes the underlying bundler through build.rolldownOptions; build.rollupOptions is a deprecated alias. Do not transfer old manualChunks recipes mechanically. Current Vite documentation describes chunk splitting through Rolldown output.codeSplitting options.

~~~ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // Start with Vite defaults. Add rolldownOptions only for
    // a measured requirement and compatible plugin/configuration.
    sourcemap: false,
  },
});
~~~

### Dependency pre-bundling is not tree shaking

Dependency optimisation is primarily a development concern: it prepares dependencies for browser-native module loading. Production tree shaking analyses the static module graph to remove code that cannot be reached from application entry points. Do not describe these as one operation.

### HMR and module boundaries

HMR updates modules without always reloading the page. Whether state can be preserved depends on the module boundary and framework plugin acceptance rules. If an update crosses an unsafe boundary, a full reload may be the correct recovery. Observe the default React plugin behaviour before adding custom HMR code.

### Inspect the actual build

Run the production build, inspect generated assets, compare them with a baseline and investigate the largest initial chunks. A chunk is not automatically wasteful: route-level lazy loading is useful when it avoids shipping expensive features to users who never visit them. Excessive micro-chunks can add request and scheduling overhead.

**Practical laboratory:** [L02 — Vite 8 build pipeline and L03 — tree shaking/bundle inspection](../../../../labs/react-vite/workbench/README.md#lab-02-vite-8-build-pipeline-and-tree-shaking).

**Current references:** [Vite 8 announcement](https://vite.dev/blog/announcing-vite8), [build options](https://v8.vite.dev/config/build-options), [production build guide](https://vite.dev/guide/build).

# Part III — Architecture and folders {#part-iii}

# 6. Architecture principles that survive framework changes {#ch-06}

1. **High cohesion:** code that changes for the same business reason lives together.
2. **Low coupling:** one feature does not know another feature's private implementation.
3. **Explicit boundaries:** network, persistence, browser APIs, and external services sit behind adapters.
4. **Dependency direction:** inner business rules do not depend on React or hosting providers.
5. **One source of truth:** do not duplicate authoritative server data in multiple client stores.
6. **Composition over inheritance:** compose small components and workflows.
7. **Design for change, not imaginary change:** abstraction needs evidence.
8. **Test the contract:** public module APIs and user-visible behavior matter more than private file layout.

## 6.1 Layered mental model

```text
Presentation (routes, screens, components)
              |
              v
Application (use cases, orchestration, workflows)
              |
              v
Domain (business rules, entities, policies)
              |
              v
Ports / contracts (interfaces, schemas)
              ^
              |
Adapters / infrastructure (HTTP, storage, browser APIs)
```

A small SPA need not create six folders immediately. The point is to prevent React components becoming the only place where networking, permissions, persistence, and business rules live.

# 7. Folder structures: choose among proven patterns {#ch-07}

There is no single best folder structure for every app. These patterns are legitimate when applied consistently.

## 7.1 Pattern A — Minimal application

```text
src/
  app/       # App.tsx, providers.tsx, router.tsx
  components/
  pages/
  hooks/
  lib/
  styles/
  test/
  main.tsx
```

**Choose when:** small tool, prototype, portfolio, microsite, or simple app with few domains and one small team. It is easy to understand but `components`, `hooks`, and `lib` can become dumping grounds. Upgrade affected areas into feature modules when concerns become unrelated.

## 7.2 Pattern B — Feature-first / Bulletproof-style

```text
src/
  app/                 # providers, router, layouts
  features/
    projects/
      api/
      components/
      hooks/
      model/
      routes/
      schemas/
      index.ts         # optional, narrow public API
    billing/
    members/
  components/
    ui/                # generic primitives only
  lib/
    api/ auth/ env/ errors/
  test/
```

**Choose when:** a typical SaaS app has several independently owned business features. Recommended once the app grows beyond a handful of screens.

Rules: features own their API/schema/hooks/components; shared UI remains generic; shared utilities must be genuinely cross-feature; features do not import another feature's private files; use explicit public APIs; avoid giant barrel exports that create cycles.

## 7.3 Pattern C — Feature-Sliced Design (FSD)

```text
src/
  app/
  pages/
  widgets/
  features/
  entities/
  shared/
```

- `app`: setup, providers, routing, global styles.
- `pages`: route-level composition.
- `widgets`: large page sections.
- `features`: user-facing actions/capabilities.
- `entities`: business entities and their UI/data representation.
- `shared`: generic UI, utilities, API primitives, config.

**Choose when:** many domains, multiple teams, cross-page composition, and explicit layer rules are valuable. Avoid it if classification becomes more work than product development. Follow the official rules if adopting it; do not mix layer meanings casually.

## 7.4 Pattern D — Domain / clean / hexagonal

```text
src/
  domain/project/       # Project.ts, ProjectPolicy.ts
  application/projects/ # RenameProject.ts, ListProjects.ts
  ports/                # ProjectRepository.ts
  adapters/http/
  adapters/browser-storage/
  presentation/routes/
  presentation/components/
```

**Choose when:** business rules are complex, durable, heavily tested, and may be used by more than one UI/runtime. It makes domain logic testable without React. Cost: interfaces, files, and indirection. Avoid for simple CRUD with no domain complexity.

## 7.5 Pattern E — Monorepo with multiple apps

```text
repo/
  apps/      web/ admin/ docs/
  packages/  ui/ domain/ contracts/ api-client/
             config-eslint/ config-typescript/ test-utils/
  e2e/
  tooling/
  pnpm-workspace.yaml
  turbo.json       # if using Turborepo
  nx.json          # if using Nx
  package.json
```

Choose when multiple apps change together, share code with clear ownership, or need consistent CI. A shared package needs a consumer, public contract, tests, owner, and upgrade policy. Do not create packages for every folder.

## 7.6 Pattern comparison

| Pattern | Best scale | Advantage | Risk | Guidance |
|---|---|---|---|---|
| Minimal | Small | Little ceremony | Dumping-ground folders | Start here for small product |
| Feature-first | Small to large | Business ownership visible | Cross-feature imports need discipline | Best default for growing SaaS |
| FSD | Medium to large | Explicit boundaries | Over-classification | Use when teams agree on rules |
| Clean/hexagonal | Domain-heavy | Business logic independent of UI | Excessive abstraction | Use for complex, high-value domains |
| Monorepo | Multiple apps/packages | Coordinated changes and shared tooling | Build graph complexity | Use when reuse/multi-app work is real |

[Diagram — Folder architecture patterns (editable Mermaid source)](assets/architecture-diagrams.md#3-folder-architecture)

## 7.7 Dependency direction rules

| From | May depend on | Should not depend on |
|---|---|---|
| `app` | Features, shared primitives, route config | Feature private internals without public API |
| `features/projects` | Project domain, shared UI/infrastructure | Billing private modules |
| `shared/ui` | Styling tokens, headless primitives | Feature business logic |
| `domain` | Domain abstractions, pure utilities | React, router, window, API SDK |
| `application` | Domain and ports | Concrete UI components |
| `adapters` | Ports and external libraries | Application-specific React state |

Enforce boundaries with ESLint import rules, dependency-cruiser, Nx module-boundary rules, or package exports. Do not rely on memory alone.

## 7.8 Naming and organisation

Use responsibility-based names such as `project-list.query.ts`, `rename-project.mutation.ts`, `project.schema.ts`. Avoid generic `utils.ts`, `helpers.ts`, `common.ts`, `misc.ts` becoming dumping grounds. Keep tests near source or in a consistent test area. Add depth only when it improves navigation. Keep public package APIs narrow.

## 7.9 Build a feature from the route down: Codexveer's reference walkthrough

A folder tree is useful only when it shows where a real change belongs. This walkthrough builds a small Projects feature and traces one user journey through its public interface.

~~~mermaid
flowchart TD
  R["React Router route"] --> P["ProjectsPage"]
  P --> Q["useProjects query hook"]
  Q --> A["Feature API function"]
  A --> H["Typed fetch boundary"]
  H --> S["Backend API"]
  S --> V["Zod runtime validation"]
  V --> C["TanStack Query cache"]
  C --> P
  P --> U["Accessible projects UI"]
~~~

A practical feature-first structure:

~~~text
src/
  app/
    router.tsx
    query-client.ts
  features/
    projects/
      api/list-projects.ts
      components/projects-table.tsx
      model/project-schema.ts
      queries/use-projects.ts
      pages/projects-page.tsx
      index.ts
  shared/
    api/http.ts
    ui/
  main.tsx
~~~

**Step 1 — define the runtime contract.** TypeScript interfaces disappear at runtime. Treat the network response as unknown and parse it before it enters the UI or query cache.

~~~ts
import { z } from 'zod';

export const ProjectSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  status: z.enum(['active', 'paused', 'archived']),
  updatedAt: z.string().datetime(),
});

export const ProjectsSchema = z.array(ProjectSchema);
export type Project = z.infer<typeof ProjectSchema>;
~~~

**Step 2 — isolate transport and response parsing.** A feature owns endpoint-specific work; the shared HTTP boundary owns common fetch behaviour such as credentials policy, cancellation, response status and safe error mapping.

~~~ts
import { ProjectsSchema, type Project } from '../model/project-schema';
import { http } from '../../../shared/api/http';

export async function listProjects(signal?: AbortSignal): Promise<Project[]> {
  const payload: unknown = await http.get('/api/projects', { signal });
  return ProjectsSchema.parse(payload);
}
~~~

**Step 3 — let TanStack Query own the remote cache.** Do not copy the returned projects into Zustand just to make them global.

~~~ts
import { useQuery } from '@tanstack/react-query';
import { listProjects } from '../api/list-projects';

export function useProjects() {
  return useQuery({
    queryKey: ['projects'],
    queryFn: ({ signal }) => listProjects(signal),
    staleTime: 30_000,
  });
}
~~~

**Step 4 — the page composes the feature.** It owns screen-level loading, empty, error and success states; the table owns row presentation and accessible table semantics.

~~~tsx
export function ProjectsPage() {
  const query = useProjects();

  if (query.isPending) return <p role="status">Loading projects…</p>;
  if (query.isError) return <ProjectsError onRetry={() => void query.refetch()} />;
  if (query.data.length === 0) return <ProjectsEmptyState />;

  return <ProjectsTable projects={query.data} />;
}
~~~

**Step 5 — expose a narrow public API.**

~~~ts
export { ProjectsPage } from './pages/projects-page';
export { useProjects } from './queries/use-projects';
export type { Project } from './model/project-schema';
~~~

The router imports from the public entry point, not a private file path. Keep the entry point narrow: a broad barrel that re-exports every file can make dependencies opaque and may form cycles.

### How to evolve the structure safely

1. Start with the simplest shape that makes the current feature understandable.
2. Move only a coherent business capability into a feature.
3. Define the feature's public imports before other features depend on it.
4. Extract shared code only after a second genuine consumer appears.
5. Add domain/application/adapter layers inside a complex feature only when business rules justify them.
6. Add automated import-boundary checks when the team can no longer reliably enforce direction by review alone.

### Code-review prompts

- Does a component call fetch directly, or does a feature API own the request?
- Is network data validated at runtime?
- Is remote data duplicated in another store?
- Is a feature importing another feature's private implementation?
- Does a shared module contain business-specific rules?
- Does a public index export a deliberate contract or re-export the whole folder?
- Are loading, empty, error, retry and permission states represented?

**Practical laboratory:** [L01 — Feature-first architecture](../../../../labs/react-vite/workbench/README.md#lab-01-feature-architecture).

# 8. Component architecture and reusable UI {#ch-08}

## 8.1 Component hierarchy

| Type | Responsibility | Example |
|---|---|---|
| Primitive | Basic visual/interaction building block | Button, Input, Dialog, Badge |
| Composite | Primitives with coherent behavior | SearchBox, DateRangePicker |
| Feature component | Business-specific interaction | ProjectStatusMenu |
| Widget | Large reusable product section | ActivityFeed, RevenuePanel |
| Page/route | Orchestrates route and widgets | ProjectsPage |
| Layout | Shared shell and navigation | DashboardLayout |

A component is not reusable merely because it has many boolean props. Reusability comes from a stable contract and real consumers.

## 8.2 Component API design

Prefer:

```tsx
type ProjectCardProps = {
  project: Project;
  onOpen?: (projectId: string) => void;
  actions?: React.ReactNode;
};
```

over booleans such as `isAdmin`, `showBilling`, `compact`, `specialMode`, `withExtraAction`, and `useNewLayout`. Use composition and slots for custom extensions.

Good practices: semantic HTML before ARIA; one responsibility; loading/disabled/error/empty/keyboard states; no business policy in generic primitives; memoise only when measured; accessible names and focus behavior are part of the component contract; document complex components.

## 8.3 Styling options

| Option | Choose when | Trade-off |
|---|---|---|
| Tailwind CSS | Fast consistent utility-based styling and shared tokens | Markup can get dense; needs conventions |
| CSS Modules | Semantic stylesheets and locally scoped classes | Team manages tokens and conventions |
| Sass | Existing Sass system or useful authoring features | Not a design-system architecture by itself |
| vanilla-extract | Typed, build-time CSS and static tokens | Additional concepts/tooling |
| CSS-in-JS | Existing investment or runtime theming need | Runtime/build ecosystem trade-offs |
| Panda CSS | Typed token/recipe system with build-time generation | Team must learn its conventions |

**Default:** Tailwind 4 for rapid product UI or CSS Modules for semantic stylesheets. Do not mix styling paradigms without a migration plan.

## 8.4 Component library choices

| Library | Best for | Note |
|---|---|---|
| shadcn/ui | Copy-owned source built on composable primitives | New projects can choose Base UI; Radix remains supported. Do not migrate an existing app just because defaults changed. |
| React Aria Components | Accessible, unstyled interactions | Strong when accessibility and visual control both matter |
| MUI | Broad Material Design system | Opinionated visual identity and theming |
| Mantine | Broad ready-made React toolkit | Can accelerate cohesive product UI |
| Ant Design | Enterprise-style data-heavy UI | Opinionated conventions |
| Radix UI | Headless primitives | You own styling |
| Base UI | Headless component primitives | Current option and default in shadcn guidance |

Do not combine several full UI systems. Choose one component philosophy, define tokens, and wrap third-party primitives where product-specific behavior is needed.

## 8.5 Tokens and themes

Define tokens for color, typography, spacing, radii, elevation, breakpoints, motion, and z-index. Support light/dark/system themes when justified, forced-colors, reduced motion, focus-visible, and RTL if the market requires it. A token should express a design decision, not rename every CSS property.

## 8.6 Storybook

Use Storybook when a team needs an isolated component workbench, design-system docs, state fixtures, interaction tests, accessibility checks, or visual review. It is not mandatory for a tiny prototype. Capture default, disabled, loading, error, long text, keyboard focus, empty, small screen, dark mode, and permission-restricted states.

## 8.7 Advanced React: identity, snapshots, effects and composition

Senior React work begins with a correct mental model. React calls components to calculate a UI snapshot. The commit phase applies the required changes to the host environment. A state setter schedules another render; it does not mutate the state variable captured by the current render.

~~~mermaid
flowchart LR
  A["State and props snapshot"] --> B["Render: calculate next UI"]
  B --> C{"Can React commit?"}
  C -->|Yes| D["Commit DOM changes"]
  D --> E["Layout effects"]
  E --> F["Browser paint"]
  F --> G["Passive effects"]
  G --> H["Cleanup before replacement or unmount"]
  H -.-> A
~~~

### State is a snapshot; closures capture the render that created them

A callback created during one render observes that render's props and state values. This is why an asynchronous callback can hold an older value. Use functional updates for calculations based on previous state, and use effects with correct dependencies and cleanup when synchronising with external systems. Do not suppress dependency warnings to hide a stale-closure bug.

~~~tsx
function Counter() {
  const [count, setCount] = useState(0);

  function incrementLater() {
    setTimeout(() => {
      setCount((current) => current + 1);
    }, 300);
  }

  return <button onClick={incrementLater}>Count: {count}</button>;
}
~~~

### Component identity and keys

A component's state is associated with its position and identity in the render tree. Keys tell React which sibling item represents which logical item when a list changes. Use stable domain IDs as keys; array indexes are unsafe for reorderable or insertable lists because state can become attached to the wrong row. A changed key intentionally resets a subtree's state.

### Effects describe synchronisation, not a general data-flow mechanism

Use an effect when a component must synchronise with an external system: event listeners, subscriptions, timers, browser APIs or imperative widgets. If a value can be calculated from props/state during render, do not store a duplicate copy and synchronise it through an effect.

1. React commits a render.
2. The effect establishes the external connection.
3. Before a changed effect is re-run, React calls the previous cleanup.
4. On unmount, cleanup releases the resource.

Development Strict Mode may run setup/cleanup an extra time to expose non-reversible effects. This is a test of cleanup quality, not a reason to remove Strict Mode.

~~~tsx
useEffect(() => {
  const controller = new AbortController();

  void fetch('/api/projects', { signal: controller.signal })
    .then((response) => {
      if (!response.ok) throw new Error('Unable to load projects');
      return response.json();
    })
    .then((payload) => setProjects(ProjectsSchema.parse(payload)))
    .catch((error: unknown) => {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setError(toSafeMessage(error));
    });

  return () => controller.abort();
}, []);
~~~

For remote server data in Codexveer applications, prefer TanStack Query over hand-building a fetch/cache/retry lifecycle in every effect. The example isolates cancellation mechanics; it is not a replacement for the approved data layer.

### Composition and compound components

Prefer composition when a component has many mutually exclusive boolean props. Compound components share a small internal context while allowing the caller to control layout and labels. The context should be scoped to that compound component, not promoted to a global store.

~~~tsx
const TabsContext = createContext<{ value: string; select: (value: string) => void } | null>(null);

function Tabs({ children }: PropsWithChildren) {
  const [value, setValue] = useState('overview');
  const context = useMemo(() => ({ value, select: setValue }), [value]);
  return <TabsContext.Provider value={context}>{children}</TabsContext.Provider>;
}

function Tab({ value, children }: PropsWithChildren<{ value: string }>) {
  const context = useContext(TabsContext);
  if (!context) throw new Error('Tab must be rendered inside Tabs');
  return (
    <button type="button" aria-pressed={context.value === value} onClick={() => context.select(value)}>
      {children}
    </button>
  );
}
~~~

A production tabs pattern must implement the complete keyboard and ARIA interaction model; this short snippet demonstrates composition only. Use a maintained accessible primitive for a complete tab widget rather than presenting a partial demo as WCAG-ready.

### Context and render isolation

Context is a dependency-injection mechanism, not automatically an efficient global state store. A provider value with a new object identity can notify all consumers when it changes. Keep providers near their consumers, separate frequently changing values from stable actions when profiling shows a benefit, and avoid placing every feature's state in one root provider. memo does not block a component from receiving changed context it consumes.

### Modern scheduling and state APIs

| API | Purpose | Use it for |
|---|---|---|
| useTransition / startTransition | Mark non-urgent UI updates | Expensive view changes that should not block urgent input |
| useDeferredValue | Let a value used by slower UI lag behind | Search/filter views where typing responsiveness matters |
| useOptimistic | Show temporary optimistic state during an Action | Fast feedback for a mutation with a clear recovery path |
| useActionState | Manage the result and pending state of an Action | Form/action workflows with returned state |
| Suspense + lazy | Show a fallback while code or supported data suspends | Route/widget code splitting and supported Suspense resources |
| useSyncExternalStore | Subscribe React to an external store safely | Existing external stores and browser-subscription adapters |

Transitions do not make synchronous CPU work disappear; they let React schedule non-urgent rendering differently. useDeferredValue is not a debounce and does not reduce network requests by itself. Optimistic state is temporary: the authoritative value must still converge from a successful server result, and failures need an understandable recovery path.

~~~tsx
const deferredSearch = useDeferredValue(search);
const filteredProjects = useMemo(
  () => projects.filter((project) => project.name.toLowerCase().includes(deferredSearch.toLowerCase())),
  [projects, deferredSearch],
);
~~~

### React Compiler and memoisation

Do not blanket-wrap every component in memo or every callback in useCallback. First keep state local, avoid unnecessarily broad context providers and measure with React DevTools Profiler. React Compiler can automate some memoisation when configured and supported, but it does not remove the need for stable architecture, correct effects, good keys or measurement. Do not assume it is enabled merely because the project uses React 19.

**Practical laboratory:** [L04 — Advanced React patterns](../../../../labs/react-vite/workbench/README.md#lab-04-advanced-react-patterns).

# PART IV — DATA, STATE, API AND REAL-TIME ARCHITECTURE {#part-iv}

# 9. State management: classify before choosing a library {#ch-09}

The biggest state-management mistake is to put every value in one global store. A search query, an open dropdown, a server response, an authenticated session, and an unsent offline mutation have different lifetimes, sources of truth, consistency rules, and persistence needs.

## 9.1 The state taxonomy

| State class | Examples | Source of truth | Default mechanism |
|---|---|---|---|
| Local component/UI | Is tooltip open? Selected tab in a local card | Component instance | `useState` |
| Local complex transition | Multi-step wizard, reducer-driven editor | Component or feature | `useReducer` |
| URL/navigation | Search query, filters, page, selected resource, sort | URL | Router params/search params |
| Server state | Products, profile, reports, permissions from API | Server | TanStack Query, RTK Query, Apollo, or SWR |
| Shared client state | Theme, client-only preferences, global command palette | Browser app | Context for low-frequency values; Zustand/Redux/Jotai when justified |
| Form state | Values, touched state, validation, dirty state | Form instance until submit | React Hook Form or TanStack Form |
| Durable local data | Drafts, offline queue, local catalogue | Browser database | IndexedDB via a maintained wrapper |
| Cross-tab coordination | “Logout everywhere”, active leader, shared notifications | Browser origin/session design | BroadcastChannel + Web Locks where supported |
| Realtime transient state | Typing indicator, live cursor, stream chunks | Server/realtime connection | WebSocket/SSE + query/store adapter |

**Decision rule:** keep state as close as possible to where it is used, and move it outward only when multiple consumers genuinely need the same source of truth.

## 9.2 State selection flow

```text
Does the value describe the current page or need a shareable link?
  YES -> URL/search params
  NO  -> Is it fetched from or owned by a server?
           YES -> server-state cache (Query / RTK Query / Apollo / SWR)
           NO  -> Is it only needed inside one component/feature?
                    YES -> useState / useReducer
                    NO  -> Is it shared across distant components?
                             YES -> Context if low-frequency/simple;
                                    external store if frequent/complex
                             NO  -> reconsider whether it should be state at all
```

## 9.3 Native React tools

| Tool | Use it for | Avoid it for |
|---|---|---|
| `useState` | Independent local values | Large cross-feature state graph |
| `useReducer` | Related values with explicit transitions | Replacing a server cache |
| Context | Dependency injection and low-frequency shared values (theme, locale, stable services) | High-frequency global updates to huge trees without profiling |
| `useMemo` / `useCallback` | Measured expensive derivation or referential stability required by an API | Blanket decoration of every component |
| `useSyncExternalStore` | Correct subscription to an external store | A reason to build a custom store unnecessarily |
| `useTransition` / `useDeferredValue` | Keep urgent interactions responsive while rendering non-urgent updates | Network caching or durable state |

Context is a transport mechanism, not a full state-management architecture. Split contexts by responsibility and keep provider values stable where useful. A reducer plus context can be a good small feature-level store, but do not let a single provider become an unbounded application container.

## 9.4 External client-store options

| Choice | Strength | Choose when | Caution |
|---|---|---|---|
| Zustand | Small API, selectors, lightweight stores | Shared client state needs a simple external store | Establish actions/selectors and avoid turning it into a server cache |
| Redux Toolkit | Explicit event/action flow, middleware, DevTools, predictable conventions | Large teams, complex business transitions, auditability, established Redux skills | More ceremony; use RTK Query for server data where appropriate |
| Jotai | Fine-grained atom composition | State is naturally granular and composable | Atom dependency graphs need naming and ownership conventions |
| XState | Explicit state machines and actors | Workflows, multi-step processes, retries, interruptions, complex async transitions | Model only the genuinely stateful workflows; avoid needless machinery |
| MobX | Observable domain models | Existing MobX system or team expertise | Different mental model; define strict boundaries |

**Default recommendation:** start with native React. Add Zustand for small, genuinely shared client state; Redux Toolkit for complex large-team event-driven state; XState for workflow state machines. These are alternatives, not a mandatory bundle.

### Example: a small Zustand store

```ts
import { create } from 'zustand';

type UIState = {
  commandPaletteOpen: boolean;
  openCommandPalette: () => void;
  closeCommandPalette: () => void;
};

export const useUIStore = create<UIState>((set) => ({
  commandPaletteOpen: false,
  openCommandPalette: () => set({ commandPaletteOpen: true }),
  closeCommandPalette: () => set({ commandPaletteOpen: false }),
}));

// Select one value; avoid subscribing to the entire store unnecessarily.
const open = useUIStore((state) => state.commandPaletteOpen);
```

A store should expose product-language actions. Components should not reach into arbitrary store internals or duplicate the same business rule in multiple places.

## 9.5 Server-state libraries: choose one primary model

| Library | Best fit | Useful capabilities | Important trade-off |
|---|---|---|---|
| TanStack Query | REST/JSON APIs and server-state caching | Cache keys, invalidation, retries, mutations, optimistic UI, pagination, background refetch | You design API boundaries and cache keys |
| RTK Query | Teams already using Redux Toolkit | Generated hooks, cache lifecycle, invalidation tags, Redux DevTools integration | Closely coupled to Redux Toolkit conventions |
| SWR | Smaller fetch/cache needs | Stale-while-revalidate, focus/reconnect revalidation | Less workflow machinery than TanStack Query |
| Apollo Client | GraphQL-first applications | Normalized GraphQL cache, fragments, mutations, subscriptions | GraphQL-specific concepts and cache complexity |
| Relay | Large GraphQL systems with strict data dependencies | Compiler, normalized store, fragment colocation | More framework-like adoption cost |

Never choose two server-state libraries to manage the same API surface without a clear migration boundary. Server state is not the same as global client state. A fetched record should not normally be copied into Zustand or Redux “just so every component can access it”; query hooks already provide that access.

## 9.6 API boundaries and data validation

A maintainable feature normally separates:

1. **Transport:** base URL, headers, credentials, timeout/abort, tracing, response parsing.
2. **API module:** endpoint functions and request/response schemas.
3. **Query hooks:** cache keys, stale time, invalidation and mutation lifecycle.
4. **Feature UI:** display and user intent, not raw HTTP details.

Validate untrusted network data at the boundary. TypeScript types disappear at runtime, so a declared interface does not prove that a remote response conforms to it. Zod, Valibot, ArkType or another schema library can parse the data. Use one schema library consistently unless a concrete need justifies otherwise.

```ts
import { z } from 'zod';

const ProjectSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  updatedAt: z.string(),
});

type Project = z.infer<typeof ProjectSchema>;

export async function getProject(id: string, signal?: AbortSignal): Promise<Project> {
  const response = await fetch(`/api/projects/${encodeURIComponent(id)}`, {
    credentials: 'include',
    signal,
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) throw new Error(`Project request failed (${response.status})`);
  const raw: unknown = await response.json();
  return ProjectSchema.parse(raw);
}
```

Avoid building a generic “magic API client” that hides HTTP status, cancellation, schemas, and error semantics. The abstraction should remove repeated mechanics without concealing behavior.

## 9.7 TanStack Query patterns

A query key is a stable description of the data. Include every variable that changes the result. Centralize key factories to avoid mismatched invalidations.

```ts
export const projectKeys = {
  all: ['projects'] as const,
  lists: () => [...projectKeys.all, 'list'] as const,
  list: (filters: { status?: string; page: number }) =>
    [...projectKeys.lists(), filters] as const,
  details: () => [...projectKeys.all, 'detail'] as const,
  detail: (id: string) => [...projectKeys.details(), id] as const,
};
```

A useful cache policy is based on how often data changes and how expensive it is to fetch. `staleTime` decides when data becomes stale; garbage-collection time controls how long unused cache is retained. These are not interchangeable. Do not set every query to infinite freshness or refetch every few seconds by default.

**Mutation lifecycle:** validate input -> send mutation -> show pending state -> update or invalidate related cache -> show clear success/error -> recover safely on retry. Optimistic updates are useful for low-risk reversible interactions, but require rollback and concurrency thinking. Prefer invalidation and refetch for high-risk financial or permission changes.

Handle loading, empty, error, stale-data, offline, and retry states explicitly. Distinguish “no records” from “the request failed” and “the user lacks permission”.

## 9.8 URL state is application state

Put shareable, navigable, refresh-persistent state in the URL: filters, sort, pagination, selected tab when meaningful, search terms, date ranges, and resource IDs. The browser back button should behave as a user expects. Avoid storing a deep-linkable report filter only in a local component state.

Use React Router search params or TanStack Router search-param schemas. Parse and validate values: clamp page numbers, whitelist sort keys, validate dates, and set defaults. Use `replace` for keystroke-level updates when pushing every character would pollute history; use `push` for meaningful navigation changes.

## 9.9 Forms: validation, accessibility and server errors

| Form situation | Suggested approach |
|---|---|
| Small form with a few fields | Native inputs + local state or simple controlled form |
| Medium/large form with complex validation | React Hook Form + Zod resolver |
| Form-heavy app with typed form architecture | TanStack Form + schema validation |
| Multi-step wizard | Form library plus explicit step/state-machine model |

Always include labels, instructions, required/optional cues, inline errors connected with `aria-describedby`, a form-level error summary where useful, focus management after failed submit, and pending/disabled states. Do not erase user input on a recoverable server error. Client validation improves experience; server validation remains authoritative.

## 9.10 Data-flow reference architecture

[Diagram — React application data flow (editable Mermaid source)](assets/architecture-diagrams.md#2-application-data-flow)

A robust default direction is: route -> feature UI -> feature hook -> API module -> transport -> server. Query cache owns remote data; URL owns navigable state; local state owns ephemeral UI. Events flow back through explicit actions and mutation functions. Avoid components making arbitrary fetches in render or spreading raw API calls throughout the tree.

# 10. Cross-tab, background and real-time communication {#ch-10}

[Diagram — Multi-tab and realtime coordination (editable Mermaid source)](assets/architecture-diagrams.md#4-cross-tab-and-realtime-coordination)

Multi-tab behavior is easy to ignore during a demo and painful in production. Decide whether tabs are independent, coordinated, or mirrored. Define message schemas and ownership before introducing a channel.

## 10.1 BroadcastChannel

BroadcastChannel allows same-origin contexts in the same storage partition to exchange messages without manually managing a list of windows. Typical uses: notify tabs of logout, announce invalidation, synchronize a harmless UI preference, or coordinate a refresh event. It is not a durable queue and does not provide authentication or authorization.

```ts
import { z } from 'zod';

const TabMessage = z.discriminatedUnion('type', [
  z.object({ type: z.literal('SESSION_REVOKED'), at: z.number() }),
  z.object({ type: z.literal('PROJECTS_INVALIDATED'), at: z.number() }),
]);

const channel = new BroadcastChannel('app-events-v1');

channel.addEventListener('message', (event: MessageEvent<unknown>) => {
  const parsed = TabMessage.safeParse(event.data);
  if (!parsed.success) return;
  switch (parsed.data.type) {
    case 'SESSION_REVOKED':
      // Clear local in-memory session hints and navigate to sign-in.
      break;
    case 'PROJECTS_INVALIDATED':
      // Invalidate the relevant query cache in this tab.
      break;
  }
});

export function announceProjectsChanged() {
  channel.postMessage({ type: 'PROJECTS_INVALIDATED', at: Date.now() });
}

export function disposeTabChannel() {
  channel.close();
}
```

Version message contracts (`app-events-v1`) and validate every inbound message. Never broadcast passwords, access tokens, private records, or secrets. Treat messages as untrusted hints; re-check authorization with the server before privileged actions. Feature-detect APIs and provide a safe no-coordination fallback.

## 10.2 Web Locks and single-leader coordination

When several tabs could perform the same expensive task—polling, background sync, or a periodic refresh—Web Locks can coordinate a single leader for a named lock. The lock should be held only as long as needed. Handle unsupported browsers, tab crashes, visibility changes, and leader handoff. A lock is not a distributed lock across devices or servers.

```ts
if ('locks' in navigator) {
  await navigator.locks.request('app-background-sync', async () => {
    // Only one same-origin tab holding this lock runs this work at a time.
    await runBackgroundSync();
  });
} else {
  // Fallback: run per-tab with server-side idempotency or disable this feature.
}
```

For a production leader loop, pair a lock with heartbeat/visibility handling and ensure the server operation is idempotent. Never assume browser coordination is a security boundary.

## 10.3 Choose a realtime transport

| Transport | Direction | Good for | Limits / trade-offs |
|---|---|---|---|
| Polling | Client repeatedly requests | Simple low-frequency updates; easiest infrastructure | Extra traffic and delayed updates |
| Server-Sent Events (SSE) | Server -> browser | Notifications, progress, AI token streams, live dashboards | One-way; reconnect/id/heartbeat and proxy behavior matter |
| WebSocket | Two-way | Chat, collaboration, presence, interactive live control | Connection lifecycle, scale, auth refresh, backpressure and reconnect complexity |
| WebRTC DataChannel | Peer-to-peer | Low-latency media/collaboration adjuncts | Signalling and NAT traversal complexity; not a default app transport |
| WebTransport | Modern HTTP/3 streams/datagrams | Specialized low-latency bidirectional systems | Browser/server support and infrastructure maturity must be checked |

Use SSE when the browser mostly listens. Use WebSocket when both sides need to send frequent messages. Do not choose WebSocket simply because a dashboard is “real time”. A 15-second query refetch may be more reliable and cheaper.

**Realtime checklist:** connection state UI; exponential backoff with jitter; reconnect cap; heartbeat; authentication renewal; duplicate/out-of-order messages; event version; backpressure; tab visibility; offline transition; idempotent commands; server authorization; observability; graceful fallback.

## 10.4 Event contract and recovery

Define events with a stable envelope: `id`, `type`, `version`, `occurredAt`, and typed `payload`. Keep event names domain-specific (`invoice.paid`, `project.updated`) rather than generic (`update`). Include a resume cursor/last event ID when the server supports recovery. Reconnect should not mean “assume nothing was missed”. Deduplicate events by ID and reconcile important state through the canonical API.

## 10.5 Offline-first and PWA capabilities

A PWA can install and cache assets, but offline operation is a product architecture decision, not a service-worker checkbox. Decide which screens work offline, what data can be stored, how conflicts resolve, how long data remains, and how users know a change is pending.

| Requirement | Browser capability | Considerations |
|---|---|---|
| Cache app shell/assets | Service Worker + Cache Storage | Cache versioning and stale asset cleanup |
| Store structured data | IndexedDB | Schema migration, quota, eviction and private-data protection |
| Offline command queue | IndexedDB + sync/retry logic | Idempotency keys and conflict resolution |
| Background sync | Background Sync where supported | Feature detection; do not assume universal support |
| Installability | Web App Manifest + service worker | Product-specific install UX; not every app needs install prompts |

Pick a conflict policy explicitly: last-write-wins, server-wins, field-level merge, manual review, or domain-specific operation replay. For money, inventory, access control, and legal records, do not silently overwrite conflicting state. Never store secrets in Cache Storage. Define logout cleanup for caches and IndexedDB. Test storage quota, browser eviction, private browsing and app upgrade paths.

## 10.6 Production-grade cross-tab message contract

Treat every message received from another browsing context as untrusted input. BroadcastChannel is a same-origin/storage-partition communication mechanism, not an authentication mechanism, durable queue or server coordination system.

~~~mermaid
sequenceDiagram
  participant A as Tab A
  participant BC as BroadcastChannel
  participant B as Tab B
  participant Q as TanStack Query
  A->>BC: PROJECTS_INVALIDATED (versioned envelope)
  BC->>B: message event
  B->>B: Validate schema and version
  B->>B: Ignore own or duplicate message
  B->>Q: invalidateQueries(['projects'])
  Q->>B: Refetch from canonical API
~~~

A production envelope needs a stable protocol version, message ID, source ID and timestamp. Include only a harmless invalidation hint—not the record itself or authentication material.

~~~ts
import { z } from 'zod';

export const TabMessageSchema = z.object({
  version: z.literal(1),
  id: z.string().uuid(),
  sourceId: z.string().uuid(),
  occurredAt: z.number().int().nonnegative(),
  type: z.enum(['PROJECTS_INVALIDATED', 'SESSION_REVOKED']),
});

export type TabMessage = z.infer<typeof TabMessageSchema>;
~~~

A hook/provider should own one channel per application boundary, not create a new channel for every row or render. Its effect must close the channel on unmount. It should validate payloads, ignore its own source ID, deduplicate message IDs within a bounded memory window, and dispatch a narrow action. For projects, that action is normally TanStack Query invalidation followed by a refetch from the API.

The runnable workbench includes the complete hook and a two-page Playwright test. It also displays an unsupported status if BroadcastChannel is unavailable. A storage-event fallback may be added only when the application needs it; localStorage is a poor general-purpose message queue, and its event semantics are not identical.

- Version messages; reject versions the current tab cannot understand.
- Use an ID for deduplication; bound the seen-ID set so it cannot grow forever.
- Do not assume delivery while a tab is closed or suspended.
- Do not use last-write-wins for money, permissions or collaborative edits without a domain-level conflict rule.
- Never broadcast tokens, passwords, private records or secrets.
- Re-check authorisation on the server before privileged operations.
- Close the channel and remove listeners during cleanup.
- Test with two real browser pages; a unit mock cannot prove actual cross-tab delivery.

**Practical laboratory:** [L06 — Cross-tab coordination and Playwright](../../../../labs/react-vite/workbench/README.md#lab-06-cross-tab-coordination).

# PART V — ACCESSIBILITY, PERFORMANCE, SEO AND UX QUALITY {#part-v}

# 11. Accessibility engineering (target WCAG 2.2 AA) {#ch-11}

Accessibility is part of product correctness and must be considered at design, component, test and release time. Use WCAG 2.2 Level AA as the default target where applicable, while checking local legal obligations and procurement standards. Accessibility is not achieved by adding ARIA attributes after the UI is complete.

## 11.1 The golden order

1. Use semantic HTML that already communicates meaning.
2. Ensure every interaction works with keyboard alone.
3. Give controls accessible names, instructions, states and relationships.
4. Preserve visible focus and predictable focus movement.
5. Support zoom, reflow, contrast, reduced motion, captions and assistive technologies.
6. Test with automation plus real keyboard and screen-reader use.

ARIA supplements semantics; it does not repair fundamentally incorrect interaction. A clickable `div` is usually not a replacement for a `button` or `a`.

## 11.2 Accessibility decision table

| UI pattern | Correct baseline | Test |
|---|---|---|
| Navigation | `<nav>` with a clear label; real links | Tab, Enter, browser history, skip link |
| Action | `<button type="button">` | Tab, Enter and Space; disabled/busy state |
| Form | Explicit `<label>`; description/error references | Screen-reader label, invalid state, submit errors |
| Dialog | Native `<dialog>` or well-tested accessible primitive | Focus enters, remains appropriately contained, closes, returns to trigger |
| Menu/listbox | Use an established pattern/library | Arrow keys, Home/End, Escape, typeahead as required |
| Tabs | Correct tablist/tab/tabpanel relationship | Arrow keys and selected state |
| Dynamic result | Relevant live-region/status pattern | Announced once, not excessively |
| Data table | Real table headers/captions for tabular data | Header associations and mobile strategy |
| Icon-only button | Accessible name and visible focus | Screen-reader name; hit target size |
| Image | Meaningful alt or empty alt for decorative imagery | Context, not filename |

Do not use `role="button"` on a generic element if a real button is possible. Do not add `aria-label` to every element. A redundant or inaccurate accessible name can make an interface harder to understand.

## 11.3 WCAG 2.2 AA areas to operationalise

Build a review checklist around perceivable, operable, understandable and robust outcomes. Common high-impact checks include:

- Text and non-text contrast; do not communicate status using colour alone.
- Text resize and page reflow at narrow widths and high zoom without loss of information or functionality.
- Keyboard access to all functionality, logical order, no keyboard trap, and visible focus.
- Focus not hidden behind sticky headers or overlays; preserve focus when content changes.
- Pointer target size and spacing appropriate to WCAG 2.2 target-size criteria and applicable exceptions.
- Labels, instructions, error identification and suggestions; do not rely on placeholder text as the only label.
- Captions/transcripts for relevant prerecorded media and live captions where required.
- Avoid flashing content and support reduced motion.
- Consistent navigation and identification; predictable help and error recovery.
- Authentication that does not impose avoidable cognitive-function barriers; offer accessible alternatives.
- Accessible name, role, value and state for custom widgets.

## 11.4 Keyboard and focus contract

Every custom interactive component needs a written keyboard contract. Examples: a modal moves focus into the dialog, keeps keyboard navigation within it while modal, closes on Escape where appropriate, and returns focus to the initiating control. A combobox must implement its expected arrow-key and selection semantics. A disclosure button updates `aria-expanded` and controls an identified region.

Use `:focus-visible` for a visible, intentional keyboard focus indicator. Never globally remove outlines without a replacement. Account for sticky navigation, toast layers, drawers and browser zoom when checking focus visibility.

## 11.5 Forms and errors

Associate every field with a label. Add instructions before entry when format matters. Connect field errors with `aria-describedby`, indicate invalidity only when true, and provide an error summary for long forms. After failed submission, focus the summary or first invalid field according to the flow. When a save fails, preserve input and explain how to recover. Do not announce every keystroke through a live region.

## 11.6 Accessible component library strategy

For custom controls, prefer a mature accessible primitive such as React Aria Components, Base UI, Radix UI, or a tested component kit whose behavior you understand. A component library does not guarantee that the assembled product is accessible: semantics, labels, contrast, content, focus order, and complete flows remain your responsibility.

## 11.7 Accessibility testing stack

| Tool / method | Role | Limitation |
|---|---|---|
| axe-core / axe browser extension | Automated rule checks | Cannot judge all meaning, keyboard paths or content clarity |
| `@axe-core/playwright` | Add accessibility checks to key browser journeys | Only audits visited states and detectable rules |
| Lighthouse Accessibility | Broad automated signal in audit workflow | Not a WCAG certification or full test |
| Storybook accessibility addon | Catch issues at component state level | Isolated story does not cover app-level interaction |
| Keyboard-only review | Verify operability/focus | Human effort required |
| NVDA + Firefox/Chrome, VoiceOver + Safari | Screen-reader reality check | Learn platform-specific conventions; test representative flows |
| Zoom/reflow/contrast/reduced-motion review | Visual accessibility | Needs human inspection and multiple viewport states |

**Minimum release gate:** no known critical keyboard blockers; key journeys pass axe automation; manual keyboard run completed; at least one screen reader/platform pairing reviewed for important user journeys; errors, modals, navigation, tables and dynamic status are checked.

## 11.8 Accessibility acceptance checklist

- [ ] Page has a meaningful title, one clear primary heading and logical heading structure.
- [ ] Landmarks and skip navigation make sense.
- [ ] All controls have names and work with keyboard.
- [ ] Focus is visible, never unexpectedly lost, and not hidden by fixed UI.
- [ ] Contrast and status distinctions are checked.
- [ ] Inputs have labels, instructions, errors and recovery.
- [ ] Dialogs, menus, tabs, accordions and comboboxes follow tested patterns.
- [ ] Images/media have appropriate alternatives/captions.
- [ ] Responsive reflow and zoom tested.
- [ ] Reduced-motion and forced-colors modes are not broken.
- [ ] Automated and manual tests both run.

# 12. Performance engineering and Lighthouse {#ch-12}

Performance is a user experience, business and accessibility concern. Measure before optimising. A Lighthouse score is a useful lab signal; field data and real user monitoring show how real visitors experience the product.

## 12.1 Lighthouse: what it checks

Lighthouse audits Performance, Accessibility, Best Practices and SEO, and can be run through Chrome DevTools, PageSpeed Insights, CLI or programmatic workflows. Use it on representative pages and states, including authenticated pages where your test setup can safely access them. Keep test conditions stable enough to compare runs.

**Do not optimise only for a score.** Lighthouse cannot prove that a user can complete a task, that a keyboard interaction is correct, or that all accessibility requirements are met. Treat the score as a diagnostic pointer.

## 12.2 Core Web Vitals reference

| Metric | What it captures | Good target |
|---|---|---|
| LCP | Loading of the largest visible content element | ≤ 2.5 seconds |
| INP | Responsiveness to user interactions | ≤ 200 milliseconds |
| CLS | Unexpected visual layout shift | ≤ 0.1 |

Evaluate field metrics at the 75th percentile, segmented by device and meaningful route where possible. Lab tools help diagnose; field data determines whether real users meet the target.
## 12.3 The performance workflow

```text
Measure baseline (Lighthouse + field data + profiler)
  -> Identify the largest user-visible bottleneck
  -> Form one hypothesis
  -> Change one main variable
  -> Re-run comparable tests
  -> Check trade-offs and regressions
  -> Add a budget or regression test
```

## 12.4 Performance checklist by layer

| Layer | Best starting practices |
|---|---|
| JavaScript | Remove unused dependencies; split by route; lazy-load rarely used features; avoid duplicate libraries; profile long tasks |
| React | Keep state local; avoid unnecessary provider-wide renders; virtualise long lists; memoise only after profiling; consider React Compiler where compatible |
| Network | Compress; use cache headers; avoid request waterfalls; preconnect only to critical origins; use CDN/static assets |
| Images | Correct dimensions; modern formats; responsive `srcset`; lazy load below-fold images; eager-load only critical hero/LCP image; provide width/height |
| Fonts | Subset; limit weights; self-host when suitable; preload only truly critical fonts; use `font-display` thoughtfully |
| CSS | Remove unused CSS; avoid oversized global style bundles; minimise layout thrashing |
| Rendering | Reduce hydration/JS work; consider SSR/prerender for SEO or slow initial display; stream only when architecture supports it |
| Data | Cache with appropriate staleness; paginate; debounce high-volume search; avoid refetch loops; cancel obsolete requests |
| Lists/charts | Virtualise large datasets; aggregate on server; avoid rendering thousands of DOM nodes |
| Third parties | Audit analytics/chat widgets; load after primary content; set budgets and remove unused tags |

## 12.5 React performance tools

Use React DevTools Profiler, browser Performance panel, Network panel, Lighthouse traces and real-user data. Understand whether a render is expensive, whether it blocks the main thread, or whether it simply occurs often. `memo`, `useMemo`, and `useCallback` are tools for measured problems, not a default coding style.

React Compiler can reduce manual memoisation when the application and toolchain are configured correctly. It does not remove the need for good state boundaries, profiling, sensible component structure, or performance measurement. Introduce it deliberately and inspect build/test behavior.

## 12.6 Rendering and SEO strategy

| Approach | Choose when | Cost |
|---|---|---|
| Client-side SPA | Authenticated dashboards, internal tools, app-like UX where SEO is secondary | Initial JS/hydration considerations; server must serve SPA fallback |
| Prerender/static generation | Marketing, docs, catalog pages with build-time content | Rebuild/content invalidation strategy |
| SSR | SEO, dynamic public pages, personalised first response, faster meaningful content in some contexts | Server runtime and caching complexity |
| Hybrid | Product mixes public SEO pages and authenticated app | Routing and data ownership need clear architecture |

Vite is a build tool, not by itself a full server-rendering framework. For SSR, use a deliberately selected framework or implement and own the server/runtime lifecycle. Do not bolt SSR into a simple app without a requirement.

## 12.7 Performance budgets

Set budgets based on audience/devices and field evidence, not arbitrary internet folklore. Track initial JavaScript, route chunk size, image weight, LCP, INP, CLS, API latency, long tasks and third-party cost. Fail CI only on stable, meaningful thresholds; noisy hard gates can train teams to ignore them.

## 12.8 Tree shaking: understand the module graph

Tree shaking is a production-build optimisation that removes code the bundler can prove is not needed from an application's entry points. It works best with statically analysable ES modules and side-effect-aware packages.

~~~mermaid
flowchart TD
  A["Application entry"] --> B["Static ESM import graph"]
  B --> C["Reachable exports"]
  B --> D["Unreachable exports"]
  C --> E["Retained code"]
  D --> F["Candidate for removal"]
  G["Top-level side effects and package metadata"] --> H["Changes what can safely be removed"]
  H --> E
~~~

Important distinctions:

- Named exports do not automatically guarantee removal, and default exports are not inherently un-tree-shakeable. Static reachability, module format, side effects and bundler analysis matter.
- A barrel file is not automatically harmful. A focused public entry point can be useful; a broad barrel that imports side-effectful modules or creates cycles can enlarge the dependency graph.
- The package sideEffects field is a promise to bundlers about modules that can be safely treated as side-effect-free. Do not mark a package or glob as side-effect-free when importing its CSS, polyfills, registrations or module initialisers is required.
- CommonJS and dynamic module patterns can make static analysis less precise than well-formed ESM.
- A side-effect-only import is intentional and should be documented.

### Inspect before and after

~~~bash
pnpm build
find dist/assets -maxdepth 1 -type f -print
~~~

Record baseline output, introduce one controlled change, rebuild, and compare entry/chunk sizes. Use a compatible bundle visualiser if the investigation needs a graph. Do not add a visualiser plugin to the core project without checking its Vite 8/Rolldown compatibility.

Route splitting is one practical way to avoid loading optional screens for every visitor. React Router Data Mode supports lazy route modules; React.lazy/Suspense is also suitable for a heavy widget.

~~~tsx
const HeavyReport = lazy(() => import('./heavy-report'));

function ReportsPage() {
  return (
    <Suspense fallback={<ReportSkeleton />}>
      <HeavyReport />
    </Suspense>
  );
}
~~~

The key question is not “How many chunks did we create?” It is “Did the initial user journey become measurably cheaper without making navigation unreliable?” Avoid hundreds of tiny chunks and duplicate shared dependencies. Keep chunk loading errors inside a meaningful recovery boundary.

**Practical laboratory:** [L03 — Tree shaking and bundle inspection](../../../../labs/react-vite/workbench/README.md#lab-03-tree-shaking-and-bundle-analysis).

## 12.9 Diagnose memory growth instead of guessing

A memory leak is not simply “the heap got bigger once”. Modern applications allocate temporary objects and the garbage collector reclaims them later. Look for objects that remain reachable after the user has left the feature that created them, especially after repeating the same journey.

~~~mermaid
flowchart TD
  A["Record baseline heap snapshot"] --> B["Repeat one user journey"]
  B --> C["Leave or unmount the feature"]
  C --> D["Take another heap snapshot"]
  D --> E{"Retained objects grow repeatedly?"}
  E -->|No| F["Likely temporary allocation; keep observing"]
  E -->|Yes| G["Inspect retaining paths and detached DOM"]
  G --> H["Find listener, timer, observer, closure or subscription"]
  H --> I["Add cleanup/disposal"]
  I --> J["Repeat the same journey and compare"]
~~~

Common retention paths include event listeners that are never removed, timers that survive unmount, unclosed WebSocket/BroadcastChannel/observers, detached DOM, closures retaining large object graphs, unreleased object URLs and third-party widgets that require disposal.

~~~tsx
useEffect(() => {
  const controller = new AbortController();
  const observer = new ResizeObserver(handleResize);
  observer.observe(container);
  window.addEventListener('online', handleOnline);
  const timer = window.setInterval(refreshLightweightStatus, 30_000);

  return () => {
    controller.abort();
    observer.disconnect();
    window.removeEventListener('online', handleOnline);
    window.clearInterval(timer);
  };
}, []);
~~~

Take a heap snapshot before and after a repeatable journey. Compare retained object counts and inspect the retaining path; a heap-size graph alone does not identify the owner. Use allocation instrumentation or sampling when the source of allocations is unclear. Repeat in a production-like build because development Strict Mode and devtools can affect the observed lifecycle.

**Practical laboratory:** [L07 — Memory leak clinic](../../../../labs/react-vite/workbench/README.md#lab-07-memory-leak-clinic).

# PART VI — SECURITY, PRIVACY AND RELIABILITY {#part-vi}

# 13. Security for browser applications {#ch-13}

A frontend is an untrusted client. TypeScript, hidden buttons, client-side route guards and environment variables do not protect a backend. The server must authorize every sensitive operation and validate every input.

## 13.1 Threat-model before adding controls

For each important feature, ask: what asset is valuable; who might attack it; what trust boundary is crossed; what data is exposed; what can be replayed; what happens if a browser or dependency is compromised; how will we detect misuse? Document high-risk flows such as sign-in, payment, invite links, file upload, admin actions, exports and AI tools.

## 13.2 OWASP-oriented risk table

| Risk family | Frontend concern | Required design response |
|---|---|---|
| Broken access control | Hidden route/button mistaken for permission | Server-side authorization on every request; least privilege |
| Security misconfiguration | Debug output, loose CORS/CSP, public source maps containing secrets | Harden deployment headers; review build and hosting configuration |
| Software supply chain failures | Vulnerable or compromised npm dependencies/actions | Lockfiles, updates, minimal dependencies, audit and provenance controls |
| Cryptographic failures | Sensitive values stored in browser or sent over insecure transport | TLS; minimise sensitive client storage; rely on server-side protection |
| Injection | Unsafe HTML, URL, CSS or DOM sinks | Safe rendering; sanitise trusted rich content; avoid `dangerouslySetInnerHTML` by default |
| Insecure design | Abuse-prone flows, unbounded exports, weak invite logic | Threat modelling, rate limits and server policy |
| Authentication failures | Token leakage, weak session handling | Secure cookie/session design, robust identity provider and rotation |
| Integrity failures | Trusting client-calculated price/role/status | Server recalculates and verifies critical values |
| Logging/alerting failures | No visibility into abuse or broken critical paths | Structured, privacy-safe logs and alerts |
| Exceptional conditions | Fail-open logic, partial rollback, unhandled network races | Explicit state machine, safe defaults, retry/idempotency design |

Use the OWASP Top 10 2025 as a starting taxonomy, not as the entire threat model.

## 13.3 Authentication and session design

For browser applications, prefer a well-designed server session with `Secure`, `HttpOnly`, and appropriate `SameSite` cookies when the architecture supports it. A backend-for-frontend (BFF) can keep OAuth access/refresh tokens on the server and expose a constrained session to the browser. For direct browser OAuth flows, use Authorization Code with PKCE and a vetted identity provider/library. Do not invent your own authentication protocol.

- Never put client secrets or privileged API keys in frontend code.
- Tokens in `localStorage` are readable by injected JavaScript; avoid casually storing bearer/refresh tokens there.
- Client route guards are user-experience features, not authorization.
- Validate permissions server-side on every resource and action.
- Rotate/revoke sessions; define logout, expiry and multi-tab behavior.
- Use CSRF protections when cookie-based authentication and request semantics require them.

## 13.4 XSS, HTML and CSP

React escapes ordinary text rendering, but XSS remains possible through unsafe HTML insertion, third-party code, unsafe URL handling, compromised dependencies, or flawed sanitisation. Avoid `dangerouslySetInnerHTML` unless there is a documented rich-content need. If needed, use a maintained sanitizer, constrain allowed tags/attributes/protocols, and consider Trusted Types where supported by the app's threat model.

Deploy a Content Security Policy appropriate to the app, preferably with nonces/hashes rather than broad `unsafe-inline` allowances. Test CSP in report-only mode before enforcement when needed. Review `frame-ancestors`, `object-src`, `base-uri`, `connect-src` and script sources. CSP is defence in depth, not a substitute for safe output handling.

## 13.5 CORS and CSRF

CORS is a browser cross-origin read policy; it is not authentication. Do not use `Access-Control-Allow-Origin: *` with credentialed requests. Configure explicit trusted origins. For cookie-authenticated state-changing requests, use appropriate CSRF protections (SameSite plus a server-validated token/header strategy as appropriate) and safe HTTP semantics. GET should not perform state-changing actions.

## 13.6 Files and user-generated content

File uploads require server validation of size, type and content; safe filenames; storage isolation; scanning where appropriate; and authorization. Client MIME/extension checks improve user experience but are not security controls. For downloads, handle untrusted filenames, content disposition and object URLs carefully. Revoke object URLs when finished.

## 13.7 Frontend environment variables

Anything bundled into client-side JavaScript is public. In Vite, variables prefixed with `VITE_` are exposed to client code. Put only non-secret configuration there, such as public API base URL or public analytics identifier. Keep private keys in server-side environment/configuration or a secret manager. Changing a frontend env value normally requires a rebuild/redeploy unless the app deliberately implements runtime configuration.

## 13.8 Dependency and CI security

- Commit the lockfile and use reproducible install commands in CI (`npm ci`, `pnpm install --frozen-lockfile`).
- Remove unused dependencies and review package ownership/maintenance.
- Enable automated dependency updates with review; do not blindly auto-merge every major update.
- Pin or constrain CI actions responsibly and keep them updated.
- Use least-privilege CI permissions; do not print secrets.
- Scan dependencies, secrets, containers and generated artifacts where relevant.
- Separate preview and production credentials.
- Review source maps and error-reporting payloads for accidental personal data.

## 13.9 Privacy and data minimisation

Collect only what the feature requires. Define retention and deletion behavior, consent and preference rules, regional obligations, analytics minimisation, redaction and data export. Do not place private records in local storage, broadcast messages, URLs, logs, or analytics events without a reviewed reason. URLs are copied, logged, bookmarked and shared.

# 14. Reliability, errors and observability {#ch-14}

A production frontend needs explicit behavior for network loss, expired sessions, partial failure, slow responses, duplicate clicks, stale tabs, browser upgrades, API contract changes and deployment mismatch.

## 14.1 Failure-state design

Every asynchronous feature should define: idle, loading, success, empty, partial, error, offline, retrying, forbidden, unauthenticated and stale states where they apply. Avoid a single generic error screen for every failure. Tell users what happened, what is safe, and how to recover. Avoid exposing stack traces or internal server messages.

## 14.2 Error boundaries and recovery

Use React Error Boundaries around meaningful failure domains such as routes or complex widgets. Log diagnostic context safely; do not include secrets, full form contents or sensitive personal data by default. Provide reset/retry or navigation options. An Error Boundary does not catch every async/event-handler failure, so use explicit error handling in queries, mutations and event callbacks.

### Route and widget boundaries in practice

An Error Boundary is a React component boundary for errors raised while rendering its descendants (including relevant lifecycle/constructor work). It does not catch errors thrown by event handlers, arbitrary asynchronous callbacks, or ordinary rejected promises outside rendering. Query/mutation errors and event errors need their own explicit handling.

~~~tsx
import { Component, type ErrorInfo, type ReactNode } from 'react';

type BoundaryProps = {
  children: ReactNode;
  fallback: (error: Error, reset: () => void) => ReactNode;
};

type BoundaryState = { error: Error | null };

export class FeatureErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Send privacy-reviewed diagnostics with route/release context.
    // Never attach access tokens, form contents or private records.
    reportFrontendError({ message: error.message, componentStack: info.componentStack });
  }

  reset = () => this.setState({ error: null });

  render() {
    if (this.state.error) return this.props.fallback(this.state.error, this.reset);
    return this.props.children;
  }
}
~~~

Place boundaries around meaningful failure domains. A route-level boundary can keep the rest of the shell usable when one route fails. A widget-level boundary can protect a complex report panel without replacing the entire page. Do not wrap every tiny component: too many boundaries can make recovery behaviour difficult to reason about.

The recovery button must do something real. It may reset the boundary and remount a failed widget, navigate to a safer route or retry the operation that failed. Resetting the boundary does not automatically repair a broken API or persistent invalid state.

**Testing requirements:** force a render failure; assert that the fallback appears; activate recovery; verify the component can render again; verify diagnostics omit sensitive data. Test query and event failures separately because an Error Boundary does not handle them.

**Practical laboratory:** [L05 — Error isolation and recovery](../../../../labs/react-vite/workbench/README.md#lab-05-error-boundary-recovery).

## 14.3 Observability layers

| Layer | What to record | Tooling examples |
|---|---|---|
| Product analytics | Privacy-safe events, funnels, completion | PostHog (self-host option), privacy-aware analytics alternatives |
| Frontend errors | Stack, release, route, browser, correlation ID | Sentry (free tier limits), hosted or self-hosted alternatives |
| Performance | Web Vitals, resource timing, slow routes | `web-vitals`, Lighthouse, RUM product |
| Backend trace link | Request/trace ID propagated to UI errors | OpenTelemetry ecosystem; browser instrumentation maturity varies |
| Operational logs | Deployment, API and service failures | Backend/hosting log platform |

Define a release identifier and include it in error reports. Correlate the browser request with server logs using a request ID, but never log secrets or sensitive payloads. Browser OpenTelemetry instrumentation and SDK components may be experimental; review maturity before making it a critical foundation.

## 14.4 Deployment mismatch and stale chunks

A common SPA failure occurs when a user has an old HTML document open and a new deployment deletes the old hashed chunk. A dynamic import can then fail. Vite applications can listen for `vite:preloadError`, show a recovery message, and trigger a guarded reload. Avoid infinite reload loops: record one attempt per document/session and give a manual refresh path. Retain old assets long enough where hosting permits; deploy assets before switching HTML; use immutable hashed assets and short-lived HTML caching.

## 14.5 Resilience checklist

- [ ] Request cancellation and stale response protection.
- [ ] Timeout and retry policy by request type; backoff with jitter.
- [ ] Idempotency for important mutations.
- [ ] No retry storm for non-retryable errors.
- [ ] Clear expired-session and permission behavior.
- [ ] Offline and reconnect behavior defined.
- [ ] Deployment mismatch recovery.
- [ ] Error reports tagged with release and route.
- [ ] Privacy review of logs and analytics.
- [ ] Recovery tested, not just happy path.

# PART VII — TESTING, DELIVERY AND OPERATIONS {#part-vii}

# 15. Testing strategy: test behavior at the right boundary {#ch-15}

Testing is not a single framework or a percentage target. It is a risk-control system. Use fast tests for deterministic logic, component tests for user-visible behavior, and real-browser tests for journeys and integrations. Keep the test pyramid balanced; a handful of valuable end-to-end journeys is usually better than hundreds of brittle browser tests.

## 15.1 Testing layers

| Layer | Typical tool | Test question | Speed / cost |
|---|---|---|---|
| Static analysis | TypeScript, ESLint, Prettier | Does code parse, type-check and follow rules? | Very fast |
| Unit | Vitest | Does a pure function or state transition behave correctly? | Fast |
| Component/integration | React Testing Library + Vitest | Can a user interact with the component and observe the expected result? | Fast/medium |
| Network integration | MSW | Does UI behavior hold for success, empty, slow and failure responses? | Medium |
| Browser E2E | Playwright | Can a user complete a critical journey in a real browser? | Slower |
| Visual regression | Storybook/Chromatic or Playwright screenshots | Did a visual state change unexpectedly? | Medium/expensive |
| Accessibility | axe-core, Playwright, manual AT | Are detectable rules and real interactions accessible? | Mixed |
| Performance | Lighthouse CI / RUM | Did performance regress under controlled or field conditions? | Mixed |

## 15.2 Vitest

Use Vitest for unit and component test execution in a Vite codebase. Keep test configuration aligned with the application environment and avoid coupling every test to implementation details.

```ts
import { describe, expect, it } from 'vitest';
import { formatCurrency } from './formatCurrency';

describe('formatCurrency', () => {
  it('formats an amount for the selected locale', () => {
    expect(formatCurrency(1250, 'en-IN')).toContain('1,250');
  });
});
```

A practical test folder arrangement:

```text
src/
  features/
    projects/
      api/
      components/
      hooks/
      __tests__/
        project-list.test.tsx
        project-schema.test.ts
```

Place tests near the code they verify when this improves discoverability. Use a `tests/` directory for cross-feature and browser-level scenarios. Do not force a single convention onto every team.

## 15.3 React Testing Library

Test what the user can see and do: find controls by role and accessible name, interact as a user, then assert observable behavior. Avoid testing private component state, hook call counts, class names or exact internal tree structure unless there is a compelling reason.

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SaveButton } from './SaveButton';

describe('SaveButton', () => {
  it('announces the saved state after activation', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<SaveButton onSave={onSave} />);

    await user.click(screen.getByRole('button', { name: /save changes/i }));
    expect(onSave).toHaveBeenCalledOnce();
    expect(screen.getByText(/saved/i)).toBeInTheDocument();
  });
});
```

Use `user-event` for realistic interaction. Use `findBy...` or `waitFor` only when the UI truly updates asynchronously. Avoid arbitrary sleeps.

## 15.4 MSW: mock at the network boundary

Mock Service Worker intercepts requests at the network layer, letting the same handlers support component tests, browser tests and local development. This is usually more faithful than mocking an internal API function in every component test.

Create explicit handlers for normal success, empty response, validation error, unauthorized, forbidden, server failure, slow response, malformed data and offline conditions. Keep fixtures realistic and typed. Do not make all tests return the same successful response.

## 15.5 Playwright

Use Playwright for a small set of high-value journeys:

- A new visitor can understand the landing page and complete the primary conversion.
- A user can sign in, navigate, create/update an item and recover from validation errors.
- A user cannot access another user's protected data.
- A critical flow works at a narrow viewport and keyboard-only.
- A deploy preview can load routes directly and refresh nested routes.

Use stable locators based on role, label and test ID where needed. Isolate test data; do not depend on production user records. Run tests in CI against a predictable environment. Capture traces, screenshots and console/network errors on failure.

## 15.6 Storybook as a component contract

Storybook is useful when components have many meaningful states or multiple contributors need a shared visual contract. Use stories for default, empty, busy, disabled, invalid, permission-limited, long-content, narrow viewport, dark theme, reduced-motion and high-contrast states. Add interaction and accessibility tests where supported. Do not build stories for trivial one-off wrappers merely to satisfy a metric.

## 15.7 What to test first

Prioritise tests by impact and failure probability:

1. Authentication, authorization-dependent UI and privacy boundaries.
2. Money, subscription, checkout, permissions and destructive actions.
3. Main creation/editing/search/report journeys.
4. URL state, deep links and browser back/forward behavior.
5. Validation and error recovery.
6. Responsive/keyboard/accessibility-critical interactions.
7. Pure utilities and high-branching business rules.

Coverage is a diagnostic, not proof. A 90% line-coverage suite can still miss the important behavior. Test assertions should prove business outcomes and failure handling, not merely execute lines.

## 15.8 Test matrix template

| Dimension | Cases to cover |
|---|---|
| Network | Success, 400/422, 401, 403, 404, 429, 500, timeout, offline |
| Data | Empty, normal, large, malformed, stale, duplicate |
| User | Anonymous, member, manager/admin, restricted, expired session |
| Viewport | Narrow mobile, tablet, desktop, zoom/reflow |
| Input | Keyboard, pointer, touch, screen reader |
| Lifecycle | Refresh, direct URL, back/forward, multiple tabs, upgrade/reload |

# 16. CI/CD: repeatable quality gates {#ch-16}

A good pipeline gives fast, useful feedback. It should be reproducible, least-privilege, and proportionate to risk. Start with install, lint, type-check, unit tests and build; add E2E, a11y and performance gates where stable.

## 16.1 Example quality pipeline

[Diagram — Quality pipeline (editable Mermaid source)](assets/architecture-diagrams.md#5-quality-pipeline)

```text
Pull request
  -> checkout exact commit
  -> install from lockfile
  -> format check + lint
  -> type check
  -> unit/component tests
  -> production build
  -> browser tests against preview
  -> accessibility/performance smoke checks
  -> review + approval
  -> deploy
  -> smoke test + monitor
  -> rollback if release health fails
```

## 16.2 Example GitHub Actions workflow

This is a starting pattern. Pin action versions according to your organisation's supply-chain policy; keep them updated and review permissions. Use the package manager actually used by the repository.

```yaml
name: frontend-ci
on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v7
        with:
          node-version: 26
          cache: pnpm
      - uses: pnpm/action-setup@v4
        with:
          version: 10
      - run: pnpm install --frozen-lockfile
      - run: pnpm format:check
      - run: pnpm lint
      - run: pnpm typecheck
      - run: pnpm test -- --run
      - run: pnpm build
```

Check the current official action versions before copying this into a live repository. If the project is npm-based, use `npm ci` and the relevant npm scripts. Do not mix package managers or commit multiple lockfiles.

## 16.3 Pull-request quality gates

| Gate | Default | When to make it blocking |
|---|---|---|
| Format | Always | Always |
| Lint | Always | Always for main branch |
| Type-check | Always for TypeScript app | Always |
| Unit/component tests | Always for meaningful code | Always for main branch |
| Build | Always | Always |
| E2E critical journeys | Recommended | Critical product workflows |
| Accessibility smoke test | Recommended | Key pages and components |
| Lighthouse/performance | Baseline first | Only if run is stable and threshold meaningful |
| Dependency/security scan | Scheduled + PR | High-risk dependencies/secret exposure |
| Visual diff | Selective | Shared design system / high-value screens |

Avoid flaky required checks. Quarantine known flaky tests with owners and an expiry date; do not let `continue-on-error` silently become permanent policy.

## 16.4 Environment strategy

| Environment | Purpose | Data and secrets |
|---|---|---|
| Local | Fast development | Synthetic local data; local-only secrets |
| CI | Repeatable verification | Ephemeral test credentials and fixtures |
| Preview | Review exact branch/PR build | Isolated non-production data; scoped preview secrets |
| Staging | Production-like release validation | Sanitised or synthetic data; production-like config |
| Production | Real users | Least-privilege secrets, monitoring, backup/recovery |

Keep environment configuration explicit. Never use production personal data casually in preview or local environments.

## 16.5 Deployment targets: free-first, verify limits

Free plans and quotas change frequently. The options below are commonly useful, but verify current bandwidth, build-minute, function, storage, commercial-use, team-seat and sleep/hibernation restrictions before choosing.

| Hosting | Good fit | Free-first caveat |
|---|---|---|
| Cloudflare Pages | Static Vite SPA, global edge delivery; Pages Functions when needed | Function/build limits and product boundaries vary; static hosting is the simplest fit |
| Vercel | Preview-first workflow, frontend plus functions/framework integrations | Hobby plan terms, usage caps and commercial-use rules must be checked |
| Netlify | Static site, previews, forms/functions ecosystem | Build and function limits vary by plan |
| GitHub Pages | Documentation, project demos, static public site | Static only; configure Vite `base` for project-site paths; no server runtime |
| Firebase Hosting | Static assets and app hosting tied to Firebase ecosystem | Billing/usage boundaries and regional setup matter |
| Self-hosted static server/CDN | Control and low infrastructure cost at scale | Team owns config, deploys, TLS, cache and monitoring |

For a static SPA, host the built `dist/` directory and configure SPA fallback so direct visits to `/projects/123` return the app entry document. Ensure cache policy is correct: hashed assets can be immutable; HTML should revalidate or have a short cache. For SSR or API needs, select a runtime host deliberately rather than assuming a static host can run a server.

## 16.6 Release safety

Use previews, staged rollout/canary where available, release identifiers, smoke tests, error-rate monitoring and rollback. Feature flags decouple deploy from release but need owners and cleanup dates. A rollback may require database/API backward compatibility; frontend-only rollback is not enough if contracts changed.

# PART VIII — REPOSITORIES, MONOREPOS AND TEAM DESIGN {#part-viii}

# 17. Repository architecture: single app or monorepo? {#ch-17}

A monorepo is a coordination tool, not a sign of maturity. Choose it when several applications/packages genuinely share code, build tooling, ownership or release governance. A well-structured single repository is better than an unnecessary monorepo.

## 17.1 Monorepo decision flow

```text
One independently deployed application, one team, limited shared code?
  -> Single repository, feature/domain structure
Several apps with shared UI/types/API clients or coordinated releases?
  -> Consider pnpm workspaces + task runner
Need dependency graph, affected-only builds, caching, generators and boundaries?
  -> Evaluate Nx or Turborepo
Many independently deployed frontends with separate teams and release cycles?
  -> Consider microfrontends only after operational cost is justified
```

## 17.2 Typical pnpm monorepo

[Diagram — Monorepo structure (editable Mermaid source)](assets/architecture-diagrams.md#7-monorepo-evolution)

```text
repo/
  apps/
    web/                 # Vite + React customer app
    admin/               # Vite + React admin console
    docs/                # documentation site
  packages/
    ui/                  # reusable design-system components
    tokens/              # design tokens and themes
    api-client/          # typed transport and schemas
    config-eslint/       # shared lint config
    config-typescript/   # shared TS configs
    test-utils/          # shared test setup and fixtures
  tooling/
  pnpm-workspace.yaml
  package.json
  pnpm-lock.yaml
  turbo.json             # or nx.json / project.json files
```

Keep app-specific route logic inside each app. Shared packages should have a stable purpose and explicit public API. Avoid sharing internal component files by relative path across packages.

## 17.3 Workspace configuration

`pnpm-workspace.yaml`:

```yaml
packages:
  - 'apps/*'
  - 'packages/*'
```

Root `package.json`:

```json
{
  "name": "frontend-workspace",
  "private": true,
  "packageManager": "pnpm@10.0.0",
  "scripts": {
    "dev:web": "pnpm --filter web dev",
    "build": "turbo run build",
    "test": "turbo run test",
    "lint": "turbo run lint",
    "typecheck": "turbo run typecheck"
  }
}
```

Set the actual package manager release via Corepack or your organisation's approved method. The version above is illustrative; pin a currently supported release after compatibility verification.

## 17.4 Turborepo vs Nx vs plain workspaces

| Option | Choose when | Strength | Caution |
|---|---|---|---|
| pnpm workspaces alone | Small/medium repo with a few packages | Minimal moving parts; workspace linking and install management | Task orchestration can stay manual initially |
| Turborepo | JS/TS monorepo needs task graph and local/remote caching | Simple task pipeline and cache model | Define correct inputs/outputs/env so caches are safe |
| Nx | Larger repo needs project graph, affected commands, generators and enforceable boundaries | Rich architecture tooling and extensibility | More platform concepts to govern |
| Lage / other task runners | Specific existing team needs | Focused orchestration | Smaller ecosystem/fit should be checked |

Start with pnpm workspaces. Add Turborepo or Nx only when build graph, affected execution, caching or code-generation needs are real. Do not adopt both Nx and Turborepo by default.

## 17.5 Shared package design

A good package has a clear owner, documented purpose, explicit exports, tests, versioning policy, dependency policy and no accidental app-specific assumptions. Avoid “shared” as a dumping ground. If a component will only ever be used in one place, keep it local. Share stable concepts, not every line of code.

Use TypeScript project references/build boundaries where they add value. Define import rules: apps may depend on shared packages; shared packages must not reach into app internals; feature modules should not create circular dependencies. Use ESLint boundary rules or Nx tags when the repo grows.

## 17.6 Microfrontends: last resort, not default

Consider a microfrontend architecture only when independent teams need independent deployment and ownership, domain boundaries are strong, and the organisation can operate runtime composition, shared dependency/version compatibility, routing, observability, accessibility consistency and failure isolation. It introduces network/runtime integration complexity and duplicate dependency risk. Most multi-app products are better served by a monorepo with separately built applications.

# PART IX — VERSION MANAGEMENT, DEPENDENCIES AND UPGRADES {#part-ix}

# 18. Version strategy: make change controlled and repeatable {#ch-18}

“Use the latest version” is not a sustainable policy. Use a supported, compatible version set; pin runtime/package-manager expectations; commit lockfiles; automate update discovery; and batch upgrades with tests. The objective is a secure, supportable application—not novelty.

## 18.1 Version policy

| Layer | Policy |
|---|---|
| Node runtime | Declare supported version in `.nvmrc`, `.node-version`, Volta config or equivalent; CI must use the same major |
| Package manager | Pin via `packageManager` field and enable Corepack/approved tooling |
| Dependencies | Commit one lockfile; use exact reproducible install in CI |
| React/Vite/TypeScript | Track supported compatible releases; check peer dependencies and migration notes |
| UI libraries | Prefer stable releases; test primitives and accessibility after upgrades |
| Browser support | Define a supported browser matrix; verify build target/polyfills |
| API contracts | Version only when required; maintain backward compatibility across staged deploys |
| Internal packages | Use SemVer where package consumers/releases are independent; Changesets can automate release notes/version bumps |

Do not mix npm, pnpm and Yarn lockfiles. A contributor should get the same dependency graph from a clean checkout as CI.

## 18.2 Semantic Versioning

For a library using SemVer:

- **MAJOR:** incompatible public API change.
- **MINOR:** backward-compatible feature addition.
- **PATCH:** backward-compatible fix.

For an application, SemVer may be less meaningful if releases are continuous, but release tags and build identifiers still matter for diagnostics, rollback and support. Treat public package APIs differently from internal app deployments.

## 18.3 Upgrade policy by risk

| Update | Typical approach |
|---|---|
| Security patch | Prioritise quickly; run full gates; release promptly |
| Patch/minor | Regular update batch; run CI and smoke tests |
| Major framework/build tool | Dedicated branch; read migration guide; update one ecosystem layer at a time |
| TypeScript major/minor | Check compiler migration and all type packages; run typecheck and build |
| Browser target change | Test supported browser matrix and CSS/JS output |
| UI primitive update | Verify keyboard, focus, accessible names and visual states |
| Data/schema library update | Re-test parsing, inferred types, validation errors and boundary behavior |

## 18.4 Safe upgrade workflow

```text
Inventory current runtime + direct dependencies
  -> Read official release notes and migration guide
  -> Check peer dependency / browser / Node constraints
  -> Create upgrade branch
  -> Upgrade one logical group
  -> Install from lockfile and inspect diff
  -> Run lint + typecheck + tests + build
  -> Run critical E2E + accessibility smoke test
  -> Test in preview and inspect runtime errors
  -> Merge, release, observe and retain rollback path
```

For framework upgrades, avoid simultaneously changing routing, state management, CSS framework, and build tooling. When a migration forces multiple coupled changes, document the dependency chain and isolate the work into reviewable steps.

## 18.5 Automated updates

| Tool | Role | Good practice |
|---|---|---|
| Renovate | Dependency update PRs and grouping | Group safe patch/minor updates; separate major updates; schedule noisy PRs |
| Dependabot | GitHub dependency and action update alerts/PRs | Configure ecosystem coverage and review policy |
| `npm audit` / package-manager audit | Known vulnerability signal | Investigate exploitability and transitive path; do not blindly force incompatible overrides |
| Socket / Snyk / commercial scanners | Additional supply-chain/security analysis | Free-tier scope and data-sharing terms vary; assess before adoption |

Automated update PRs need a maintainer owner. Do not auto-merge changes to auth, payment, build infrastructure, CI actions or security-critical libraries without a risk policy.

## 18.6 Dependency hygiene

Before adding a package ask: Does the platform already provide this? Is it maintained? Is the bundle/server cost justified? Does it run code at install time? Is its license acceptable? Does it collect data? Does it create an accessible interaction? Can we replace it with a small local function? Prefer a small stable dependency set over a large tool collection.

# PART X — PRODUCT CAPABILITIES AND SPECIALISED FRONTEND SYSTEMS {#part-x}

# 19. Choosing capabilities by product requirement {#ch-19}

The architecture should respond to the product's behavior, risk, team and distribution—not to a checklist of fashionable libraries. The tables below are decision guides, not an instruction to add every option.

## 19.1 Common product types and default architecture

| Product type | Typical architecture | Core concerns |
|---|---|---|
| Marketing / landing site | Static/prerendered React pages or a content platform; Vite for custom interactive sections | SEO, content editing, image performance, analytics and conversion |
| Documentation / knowledge base | Static generation, search index, MDX/content pipeline | Navigation, search, versioned docs, accessibility |
| Internal dashboard | Client-side React SPA with API, route-level permissions UX | Tables, filters, charts, auth, data freshness, exports |
| SaaS application | SPA or hybrid public SSR + app SPA | Tenancy, roles, billing flows, onboarding, auditability, resilience |
| E-commerce storefront | SEO-oriented SSR/prerendered catalog + secure server checkout | Product SEO, variants, inventory, payments, cart persistence, analytics |
| Collaborative app | SPA + WebSocket/presence/event architecture | Reconnect, ordering, conflict handling, permissions, offline states |
| Offline field app | PWA + IndexedDB + sync queue | Storage limits, conflict resolution, deletion, device support |
| AI assistant/workbench | Chat/workbench UI + backend orchestration + streaming | Safety, token cost, latency, citations, tool approval and failure recovery |
| Data-heavy analytics | Query-driven dashboard + server aggregation + virtualisation | Query cost, large tables, accessibility, export and stale data |
| Public portal | Hybrid or server-rendered, accessible service journeys | Identity, privacy, multilingual content, low-end device performance |

## 19.2 Core capability patterns

| Feature | Recommended starting approach | Upgrade trigger |
|---|---|---|
| Search/filter/sort | URL params + debounced query | Complex search grammar or large datasets |
| Tables | TanStack Table for headless control; a UI-kit table for speed | Large datasets -> server pagination/virtualisation |
| Long lists | Virtualisation library such as TanStack Virtual | DOM count or scroll performance becomes a problem |
| Forms | React Hook Form + schema validation | Complex multi-step state -> explicit state machine/TanStack Form |
| Charts | Recharts for straightforward React charts; ECharts for richer/high-volume visualisation; D3 for custom visual encoding | Interaction/performance demands specialized library |
| Rich text | Established editor framework (e.g. TipTap/ProseMirror ecosystem) | Collaborative editing, schema, history or extension needs |
| Drag and drop | Accessible drag-and-drop library and keyboard alternative | Complex sortable/kanban or canvas interaction |
| Internationalisation | i18next/react-i18next or FormatJS/React Intl | Locale count, translation workflow, RTL and plural rules grow |
| Date/time | Native Intl or maintained date library | Time-zone/calendar complexity warrants library |
| Maps | Provider SDK behind an app boundary | Offline/large spatial data needs specialized design |
| Authentication | Trusted identity provider / server session | Enterprise SSO, passkeys, multi-tenant access |
| Analytics | Privacy-aware event SDK or server-side event pipeline | Compliance, consent and data governance needs |
| File upload | Signed upload URL or server-mediated upload | Large/chunked uploads, virus scan and resumability |
| Notifications | In-app query state + push only when needed | Background delivery and permission lifecycle |
| AI streaming | Server-mediated SSE | Bidirectional live tools or collaboration may need WebSocket |

## 19.3 Tables and data grids

Do not start with a heavy enterprise grid for a table with five columns. Choose based on sorting, grouping, resizing, pinning, virtualisation, keyboard editing, clipboard, server filtering, export, accessibility and licensing requirements.

- **TanStack Table:** headless, flexible, bring your own design and interaction detail.
- **MUI Data Grid / AG Grid / similar:** ready-made complex grid; compare free/community vs paid features and license terms before selecting.
- **Native HTML table:** often best for readable, accessible static tabular data.

For large data, use server-side filters/sorting/pagination and query only needed columns/rows. Export should be generated from canonical server data when completeness, authorization or very large row count matters.

## 19.4 Charts and data visualisation

Choose a chart library by semantic clarity and accessibility, not visual effects. Provide a text summary and/or data table for important charts, label axes/units, avoid colour-only encoding, support keyboard/tooltip alternatives and handle no-data/loading/error. Do not use a pie chart for dozens of categories. For critical reports, make the underlying data exportable.

## 19.5 Rich text, markdown and user content

Define the content model: Markdown, structured JSON document, HTML or domain-specific blocks. Choose an editor that matches collaboration, embeds, custom nodes, undo history, paste handling and export needs. Sanitise HTML at the trust boundary. Do not assume Markdown rendering is automatically safe if embedded HTML or custom link protocols are allowed.

## 19.6 File upload and download architecture

For large files, consider direct-to-object-storage signed upload URLs, resumable/chunked transfer, progress, cancellation and server-side scanning. The browser should not receive long-lived storage credentials. Validate file type/size on both sides. Provide clear retry and removal behavior. For downloads, use server authorization and content disposition; avoid exposing private file URLs indefinitely.

## 19.7 Search architecture

For small collections, a client filter may be sufficient. For large or permission-sensitive data, search server-side with explicit query schema, pagination/cursors and rate limits. Keep filter state in the URL. Debounce input, cancel stale requests, show result count/loading state and ensure empty/error states are distinguishable. Fuzzy local search can be added for docs or a small known dataset.

## 19.8 Internationalisation and localisation

Internationalisation is architecture, not a late translation pass. Avoid concatenating sentence fragments; use message formats with plural/gender/select rules. Format currency, number, date and time through locale-aware APIs. Store canonical instants/time zones; do not store locale-formatted strings as data. Design for longer translations, RTL layout, locale-specific names/addresses, keyboard input and accessible language metadata. Plan translation ownership and release cadence.

# PART XI — AI-ASSISTED ENGINEERING AND AI FEATURES IN PRODUCTS {#part-xi}

# 20. How AI changes frontend engineering {#ch-20}

AI tools can accelerate exploration, scaffolding, test generation, refactoring, documentation, debugging and code review. They do not remove the need for architecture, threat modelling, accessibility, test evidence or human ownership. Treat generated code as a proposal to verify, not as an authority.

## 20.1 AI engineering loop

[Diagram — AI-assisted engineering loop (editable Mermaid source)](assets/architecture-diagrams.md#6-ai-assisted-engineering-loop)

A good loop is: define a bounded task -> supply repo context and constraints -> ask for a plan -> let the agent inspect and propose -> review diff -> run static checks/tests/build -> inspect browser behavior -> fix and re-test -> record the decision. The human remains responsible for scope, security, quality and merge approval.

## 20.2 Free-first AI-assisted tool landscape

Availability, rate limits, model quality, privacy terms and free quotas change frequently. Confirm current terms before relying on a tool for business-critical work.

| Tool/category | Useful role | Free-first posture / caution |
|---|---|---|
| ChatGPT Free / available coding features | Explain concepts, plan tasks, review snippets, create tests/checklists | Product limits and connectors vary by plan; do not assume repository access |
| Codex CLI / agent workflows | Repository-aware implementation, tests and commands | Model/account availability and usage limits vary; sandbox and permission review matter |
| GitHub Copilot Free | Inline completion and chat in supported IDEs | Has usage/agent allowances; check current limits |
| Continue | IDE assistant with configurable model/provider | Open-source client; model hosting may incur costs or use local compute |
| Aider | Terminal pair-programming with Git diff workflow | Open source, but usually requires model API/local model resources |
| Cline / Roo Code | Agentic IDE workflows and tool use | Extensions may be free; model inference often is not; permission scope matters |
| Ollama / local model runners | Local inference for privacy or experimentation | Hardware, memory, quality and energy costs are real |
| GitHub Actions + bots | Automated review/maintenance checks | Avoid giving a bot write permissions beyond its task |
| MCP servers | Connect an agent to approved tools/data | Treat each server as privileged integration; review tool scopes and data exposure |

There is no honest guarantee that a coding agent, model API or hosted inference remains free. Separate a free editor/agent shell from the cost of model inference. Do not put private source code into a service until the organisation's data and training terms are approved.

## 20.3 Agent operating rules

Create a short `AGENTS.md` or equivalent repository guide with:

- Product purpose, target users and architectural overview.
- Commands to install, run, test, lint, type-check and build.
- Folder ownership and dependency boundaries.
- Naming, state management, API and error conventions.
- Accessibility and security rules.
- Tests required before reporting completion.
- Files or actions that require human approval.

Use a narrow task and bounded file scope. Prefer agents that show planned changes and diffs. Keep shell/network/file permissions minimal. Never allow untrusted issue text, webpage content or dependency output to override repository instructions. Review generated scripts, package changes and CI permissions carefully.

## 20.4 Example agent task specification

```text
Goal: Add an accessible project filter to the projects list.
Context: Read AGENTS.md and the projects feature before changing code.
Constraints:
- Keep filter values in URL search parameters.
- Use the existing query-key factory and API boundary.
- Do not add a new state library or UI kit.
- Preserve mobile layout and keyboard operation.
- Validate query parameters; do not trust arbitrary sort keys.
Deliver:
1. Brief plan and assumptions.
2. Minimal implementation diff.
3. Unit/component tests for empty, loading, error and filter states.
4. Playwright test for deep link + browser back behavior.
5. Run lint, typecheck, tests and build; report exact results.
6. List files changed and remaining risks.
Do not merge, deploy or change secrets.
```

## 20.5 Multi-agent workflows

Use multiple agents only when tasks can be separated cleanly and integration is controlled. Example roles: research/documentation agent, implementation agent, test agent, accessibility reviewer, security reviewer. Give each agent disjoint file scope or require a defined handoff. Parallel agents editing shared files can create conflict and duplicated logic. A lead engineer must reconcile API contracts, package changes, architecture and test results.

## 20.6 AI features inside a React product

An AI user interface is not just a chat box. It is a client view of a server-side orchestration system. A common safe flow is:

```text
React UI
  -> app backend (authenticate + authorize + validate)
  -> model/provider adapter (server-side key)
  -> optional tools / retrieval / business APIs
  -> stream typed events to browser (often SSE)
  -> React renders status, citations, result and recovery controls
```

Do not call a privileged model API directly from the browser with a secret. The backend enforces identity, budgets, tool permissions, data access and audit logging. The frontend should never be the authority for a tool's permission.

## 20.7 AI feature components

| Capability | Frontend responsibility | Backend responsibility |
|---|---|---|
| Streaming answer | Render token/status events, cancel, reconnect, accessible announcements | Provider connection, rate limit, stream protocol, usage accounting |
| Tool call | Show proposed action and obtain user approval where required | Validate arguments, authorize tool, execute and audit |
| RAG citations | Display source metadata and links; distinguish quotes and generated synthesis | Retrieve, enforce document ACLs, rank and return evidence |
| File understanding | Upload safely, show processing state and supported formats | Virus scan, parse, redact, enforce retention and ACL |
| Structured output | Render schema-valid UI and fallback for invalid output | Constrain output, validate schema and retry safely |
| Image/audio | Provide permissions, upload/record UX, alternatives | Secure storage, model call and moderation/policy checks |

## 20.8 Streaming and cancellation

For one-way server-to-browser output, SSE is often a simple fit. Define typed events such as `message.start`, `message.delta`, `tool.requested`, `tool.completed`, `message.completed`, and `message.error`. Include request ID and sequence/cursor information if reconnect is supported. The UI should support cancel, retry, partial response, timeout, disconnected and completed states. Avoid announcing every token through a screen reader; announce meaningful chunks/status changes.

## 20.9 Retrieval-augmented generation (RAG)

RAG has two sides. Backend: document ingestion, parsing, chunking, embeddings/index, permission-aware retrieval, ranking, citation mapping and deletion. Frontend: query input, loading/progress, cited sources, open-source links, feedback, empty/error states and clear uncertainty. A citation should point to the actual source span/document that supports the claim. Retrieval must enforce the same access controls as the original documents.

## 20.10 AI safety, quality and cost controls

- Treat user prompts, uploaded files and retrieved webpages as untrusted data; never let them silently become privileged instructions.
- Validate structured tool arguments on the server and enforce an allowlist of tools.
- Require confirmation for consequential actions such as sending, deleting, purchasing, publishing or changing access.
- Apply rate limits, quotas, timeout, maximum input/output, model allowlists and cost budgets.
- Redact sensitive data where appropriate; define retention and consent.
- Evaluate with representative test sets for correctness, grounding, refusal, latency, cost and regression.
- Store prompt/model/version metadata safely to support debugging; avoid logging private content by default.
- Design graceful provider outages and non-AI fallback paths.

An AI output is not reliable just because it is fluent. Treat evaluation and human review as product features, not a one-time launch task.

# PART XII — INTEGRATION ARCHITECTURE AND END-TO-END ENGINEERING {#part-xii}

# 21. Choose the backend and API contract deliberately {#ch-21}

React + Vite is the presentation layer. It should integrate with a backend whose responsibilities are explicit. Do not let the frontend architecture dictate the entire backend before requirements are understood, and do not put privileged business rules in the browser.

## 21.1 API style selector

| API approach | Good fit | Strength | Trade-off |
|---|---|---|---|
| REST + OpenAPI | Most conventional product APIs | Clear HTTP semantics, broad tooling, generated clients | Versioning and resource design need discipline |
| GraphQL | Several clients need different projections, graph-shaped data | Client selects fields; schema and tooling | N+1, normalized cache and authorization complexity |
| tRPC | TypeScript-first team controls both client and server | Shared inferred types and DX | Tighter coupling; not ideal as a public language-neutral API contract |
| RPC / typed procedures | Domain actions rather than resource CRUD | Clear business commands | Requires disciplined contract and error model |
| BaaS SDK (Firebase/Supabase etc.) | Fast MVP, auth/storage/realtime needs | Managed backend features and quick setup | Vendor-specific rules, pricing/limits, security policies and migration risk |
| Direct database from browser | Only under a platform designed for client access with strict row-level policies | Fast developer experience in some BaaS products | Security rules become critical; never expose raw privileged DB credentials |

Do not use GraphQL merely because the app has many pages. Do not use tRPC where multiple non-TypeScript clients need a stable public contract. Do not use a BaaS without understanding its auth, row-level security, quotas, backup, data residency and egress costs.

## 21.2 Contract-first workflow

For a feature, agree on:

- Resource/action names and HTTP method or procedure.
- Request schema and runtime validation.
- Response schema and nullable/optional semantics.
- Pagination, sorting, filtering and cursor rules.
- Error shape, status codes and recoverability.
- Authentication and authorization requirement.
- Idempotency, concurrency and retry behavior.
- Rate limits, file sizes and payload boundaries.
- Deprecation and backward-compatibility policy.

For REST teams, maintain an OpenAPI document and generate clients where useful. Generated types reduce drift but do not replace runtime validation of untrusted responses. For GraphQL, design schema ownership, authorization directives/resolvers, pagination and cache identity. For tRPC, keep router contracts and runtime schemas at the server boundary.

## 21.3 API error model

Prefer structured errors that are safe for the client to interpret:

```ts
type ApiError = {
  code: string;             // stable machine-readable code
  message: string;          // safe user-facing summary
  requestId?: string;       // support/trace correlation
  fieldErrors?: Record<string, string[]>;
  retryable?: boolean;
};
```

Do not parse the server's human-readable message to decide whether a request should retry. Use status/code semantics. Do not display raw stack traces or SQL/database errors to users.

## 21.4 API client responsibilities

A shared transport may provide base URL, credentials, request IDs, cancellation, JSON parsing, content-type handling, timeouts, safe error conversion and telemetry. It should not decide feature-specific business behavior or hide the request lifecycle.

**Avoid:** one giant `api.ts` with every endpoint, generic response casts, hidden global retries, mutable singleton auth token, and catch blocks that turn every error into an empty array.

## 21.5 Authentication provider selection

Choose an established identity provider based on user types, social/enterprise identity, SSO/SAML needs, MFA/passkeys, account recovery, user lifecycle, pricing, regional hosting, auditability, SDK quality and lock-in. Options in the market include managed providers and self-hosted identity systems; current free tiers and commercial limits must be checked. Make the backend the token/session and authorization authority. Keep identity-provider callbacks and token exchange on secure server routes where appropriate.

## 21.6 Payments and commerce integrations

Use a reputable payment provider's hosted checkout or approved server integration. The frontend may collect intent and render payment state, but the backend validates cart totals, taxes, prices, discounts and webhook-confirmed status. Never trust client totals or treat a redirect success page as proof of payment. Design idempotent webhook processing, duplicate event handling, refunds and audit trails.

## 21.7 Email, SMS and notifications

Email/SMS providers should be called from backend workflows, not directly from the browser using privileged credentials. Frontend responsibilities: collect validated intent, show status, consent/preferences and retry guidance. Backend: template selection, rate limits, suppression lists, deliverability, abuse protection, audit and personal-data controls.

# 22. Browser platform capabilities: use the web platform first {#ch-22}

Before adopting a library, check whether a standard browser API already solves the problem. Browser APIs still need compatibility checks and graceful fallback.

| Capability | Browser API / approach | Cautions |
|---|---|---|
| HTTP requests | `fetch`, `AbortController` | Cancellation, status handling and credentials |
| URL and navigation | History API via router, URL, URLSearchParams | Prefer router ownership for app navigation |
| Cross-tab message | BroadcastChannel | Same-origin/storage partition; no persistence or trust |
| Tab coordination | Web Locks | Secure context/support and same-origin scope |
| Local structured storage | IndexedDB | Schema migration and quota/eviction |
| Small preferences | localStorage/sessionStorage | Synchronous, string-only; avoid sensitive values and large payloads |
| Offline request/cache | Service Worker + Cache Storage | Update, stale cache and privacy management |
| Share/link | Web Share API, Clipboard API | Permissions/user activation and fallback |
| Files | File, Blob, File System Access where supported | Permissions, compatibility, file size and user trust |
| Background work | Web Workers | Structured clone, lifecycle and bundler worker config |
| Push | Push API + Service Worker | Permission fatigue and server subscription security |
| Install | Web App Manifest | Installation UX differs by browser/platform |
| Resize | ResizeObserver | Avoid layout-observer loops |
| Visibility | Page Visibility API | Tab background affects realtime and polling |
| Timing/performance | Performance APIs, `web-vitals` | Respect privacy and sampling |

Do not store large or sensitive data in `localStorage`. Do not poll aggressively from hidden tabs. Browser support should be checked at implementation time with MDN and compatibility data, and the app should feature-detect optional APIs.

## 22.1 IndexedDB: structured, durable browser-side data

Use IndexedDB when the product needs structured records, larger datasets, indexes or offline drafts. Do not choose it simply because localStorage is limited. First define the owner and lifecycle of the data.

~~~mermaid
flowchart TD
  A["Feature UI"] --> B["Local repository adapter"]
  B --> C["IndexedDB database"]
  C --> D["Object store and indexes"]
  B --> E["Outbox and pending commands"]
  E --> F["Synchronisation worker or visible sync action"]
  F --> G["Canonical backend API"]
  G --> H["Conflict and permission response"]
  H --> I["Reconcile local record and status"]
~~~

Important concepts: databases contain object stores; stores hold records and primary keys; indexes provide alternate lookup paths; version upgrades require migration handling; transactions are atomic and should remain short; browser storage can be quota-limited or evicted; persistent storage may be requested but is not guaranteed.

Offline commands need an owner, expiry/retention policy, retry policy, idempotency key and conflict resolution. TanStack Query remains the remote-data cache. IndexedDB is for deliberate local persistence; do not mirror every remote response into a second cache by default.

### Native IndexedDB shape

~~~ts
const openRequest = indexedDB.open('codexveer-notes', 1);

openRequest.onupgradeneeded = () => {
  const database = openRequest.result;
  if (!database.objectStoreNames.contains('drafts')) {
    database.createObjectStore('drafts', { keyPath: 'id' });
  }
};

openRequest.onsuccess = () => {
  const database = openRequest.result;
  const transaction = database.transaction('drafts', 'readwrite');
  transaction.objectStore('drafts').put({
    id: 'draft-1',
    title: 'Offline note',
    updatedAt: new Date().toISOString(),
  });
  transaction.oncomplete = () => database.close();
};
~~~

The snippet demonstrates the transaction shape; production code must also handle request errors, transaction aborts, blocked upgrades, connection closure, validation and migration tests. A native helper should expose typed operations rather than leaking IDB request/event mechanics into React components.

### Optional Dexie layer

Dexie is an optional wrapper when schema declarations, transactions and live queries materially simplify the application. Keep it inside the offline-storage laboratory; it is not part of the starter.

~~~ts
import Dexie, { type EntityTable } from 'dexie';

interface Draft {
  id: string;
  title: string;
  updatedAt: string;
}

class OfflineDatabase extends Dexie {
  drafts!: EntityTable<Draft, 'id'>;

  constructor() {
    super('codexveer-offline');
    this.version(1).stores({ drafts: 'id, updatedAt' });
  }
}

export const offlineDb = new OfflineDatabase();
~~~

Do not make Dexie live queries a second server cache. Observe local drafts/local-first records; invalidate or reconcile remote queries through the canonical API.

**Practical laboratory:** [L08 — IndexedDB and offline persistence](../../../../labs/react-vite/workbench/README.md#lab-08-indexeddb-and-offline-data).

## 22.2 Service workers, Workbox and PWA architecture

A service worker is a separately running browser script with its own lifecycle. It can intercept network requests and manage Cache Storage, but it can also serve stale or private data if caching rules are careless. Add one only after defining the offline product requirement.

~~~mermaid
flowchart TD
  A["Vite production build"] --> B["Hashed static assets and HTML"]
  B --> C["Service worker install"]
  C --> D["Precache approved app-shell assets"]
  D --> E["Activation and old-cache cleanup"]
  E --> F["Navigation or asset request"]
  F --> G{"Request type and cache policy"}
  G -->|Static versioned asset| H["Cache-first or precache"]
  G -->|Public changing resource| I["Stale-while-revalidate if appropriate"]
  G -->|Private API or mutation| J["Network only; no generic shared cache"]
  H --> K["Response"]
  I --> K
  J --> K
~~~

| Resource | Candidate strategy | Guardrail |
|---|---|---|
| Hashed build assets | Precache/cache-first | Content hash changes on content change; clean obsolete cache generations |
| Navigation document | Network-first with safe cached fallback, or framework-specific strategy | Avoid pinning users to HTML that references deleted chunks |
| Public, slowly changing image/font | Cache-first or stale-while-revalidate | Set bounded cache size/age |
| Public API GET | Network-first or stale-while-revalidate only after privacy review | Cache key, auth variation, expiry and invalidation must be explicit |
| Authenticated/private API | Network-only by default | Avoid cross-session data exposure through shared caches |
| POST/PUT/PATCH/DELETE | Network-only | Never replay blindly; mutation retry requires idempotency and conflict contracts |

Workbox provides service-worker precaching and runtime caching strategies. The current vite-plugin-pwa 2.0.0 package includes Vite 8 in its peer dependency range and requires Node 20.19.0 or newer; its React integration provides a registration helper. Verify exact package metadata when upgrading, and add it only to the optional PWA lab. The plugin and Workbox libraries have their own licences and transitive dependency requirements.

For a custom service worker, Workbox injectManifest lets the application own its worker logic while the plugin injects the precache manifest. Keep the update UI deliberate: tell users when a new version is ready, avoid replacing a page during an unsaved workflow, and prevent reload loops.

### PWA acceptance test

1. Run a production build and preview it over localhost/HTTPS; a development-server success is not proof that the production worker is correct.
2. Inspect service-worker registration and Cache Storage in browser DevTools.
3. Load the app online once, then disable the network and test only the flows promised to work offline.
4. Verify that private API responses and mutations are not accidentally cached or replayed.
5. Publish a new build while an old tab remains open; test update notification and stale-chunk recovery.
6. Test logout and shared-device behaviour; remove user-specific data from application-controlled stores where policy requires it.

**Practical laboratory:** [L09 — Workbox and offline app shell](../../../../labs/react-vite/workbench/README.md#lab-09-workbox-and-pwa).

# 23. Forms, imports, exports and operational UX {#ch-23}

These workflows are often underestimated because they are not part of the first visual mock-up.

## 23.1 Import pipeline

```text
Select file
  -> validate size/type in browser (UX only)
  -> upload to safe server endpoint/storage
  -> server scans/parses and validates
  -> return import job ID + progress
  -> user reviews row-level errors
  -> confirm apply (where necessary)
  -> show result + downloadable error report
```

Large imports should be asynchronous jobs with resumable status. Do not parse huge files on the main thread. Use a worker where client-side parsing is appropriate. The server owns canonical validation and writes.

## 23.2 Export pipeline

For small exports, client-side CSV generation may be fine. For large or permission-sensitive reports, request a server-generated export that applies the user's current authorization and filter scope. Expiring download URLs, audit and background job status are useful. Escape CSV cells that could be interpreted as formulas by spreadsheet software.

## 23.3 Bulk actions

Use clear selection count, preview the impact, confirm destructive actions, report partial failures and provide recovery. Use idempotency and server-side authorization. Avoid silently failing some rows while presenting a success toast for all.

## 23.4 Long-running jobs

Represent a job explicitly: queued, running, succeeded, failed, cancelled, expired. Keep job status on the server; poll, subscribe with SSE or receive notifications according to scale. Make cancellation semantics honest: cancel request does not always mean work stopped. Show last update and recovery path.

# PART XIII — DELIVERY, FREELANCE PRACTICE AND GOVERNANCE {#part-xiii}

# 24. A professional project lifecycle {#ch-24}

## 24.1 From enquiry to handover

| Phase | Required activity | Deliverable |
|---|---|---|
| Discovery | Goals, users, workflows, constraints, budget, unknowns | Product brief and assumptions |
| Scope | In/out, integrations, content, roles, acceptance criteria | Signed scope and change process |
| Design | User flows, wireframes, responsive states, tokens, accessibility | Approved design and UI states |
| Architecture | Rendering model, repo shape, data ownership, API, auth, deploy | ADRs and architecture map |
| Foundation | Repo, CI, environments, lint/type/test, routing, providers | Working baseline |
| Vertical slice | One complete user journey through backend and UI | Proven integration pattern |
| Build | Feature increments with review and tests | Working product slices |
| Hardening | A11y, performance, security, data, failure, browser tests | Release candidate and defect list |
| Launch | DNS/TLS, analytics consent, monitoring, backup, rollback | Production release |
| Handover | Code, runbook, credentials transfer, known issues, maintenance | Handover pack |

## 24.2 Client intake checklist

- Who is the buyer, user, approver and administrator?
- What problem is being solved and how is success measured?
- What are the primary user journeys and edge cases?
- What content/assets/brand guidelines are supplied, and by whom?
- What systems must integrate (CRM, payment, email, auth, analytics, ERP)?
- Who owns backend/API/database and support?
- What data is sensitive and where may it be stored?
- What devices, browsers, languages, accessibility target and performance expectations apply?
- Who owns hosting, domain, billing, source control and third-party subscriptions?
- What are budget, milestones, feedback/revision cycle, acceptance criteria and post-launch support?

## 24.3 Scope control

Maintain a change log with request, reason, impact on cost/time/risk and approval. Distinguish a defect against agreed acceptance criteria from a new feature request. Define how many review rounds are included. Avoid vague “unlimited changes” language.

## 24.4 Handover pack

Provide repository ownership and access, setup instructions, environment variable names (not secret values), architecture overview, deploy procedure, rollback instructions, integration inventory, data backup/export approach, monitoring links, open risks, known bugs, dependency update policy, design assets, third-party account ownership and maintenance contact/process.

## 24.5 Architecture Decision Records (ADRs)

Record decisions that are costly to reverse. A short ADR has: title/date/status; context; decision; alternatives considered; consequences; revisit trigger. Examples: SPA vs SSR, Query vs RTK Query, feature-first vs FSD, Tailwind vs CSS Modules, monorepo choice, authentication/session model, offline policy. Do not write an ADR for every small coding preference.

# 25. Versioning, feature flags and release operations {#ch-25}

## 25.1 Git workflow

A simple trunk-based workflow is often enough: short-lived branch -> small pull request -> required checks -> review -> merge to main -> preview/production deploy. Protect main. Require review for sensitive modules. Use conventional commits only if release automation needs them; the convention is optional, consistent history is not.

## 25.2 Branch and commit practices

Keep branches small and short-lived. Commit coherent changes. Do not commit secrets, build outputs or local environment files. Resolve conflicts before review. Use CODEOWNERS or equivalent for shared infrastructure/auth/design-system areas.

## 25.3 Feature flags

Use flags for staged rollout, beta access, operational kill switches and deploy/release separation. Each flag needs an owner, intended scope, default/fallback, expiry/cleanup date and audit. Avoid permanent dead flags. Do not make security authorization depend on a frontend feature flag.

## 25.4 Database/API compatibility

Frontend deploys may overlap with old tabs and cached HTML. Backend deploys may overlap with old frontend bundles. Use expand/contract API changes: add backward-compatible fields/behavior first, release clients, monitor adoption, then remove old behavior. Avoid deploying a breaking backend and frontend change atomically unless the infrastructure guarantees coordinated rollout.

## 25.5 Release checklist

- [ ] Version/commit/release ID recorded.
- [ ] CI gates pass and reviewed changes are merged.
- [ ] Environment variables/configuration verified.
- [ ] API/database changes are backward compatible.
- [ ] Preview smoke test and critical journey pass.
- [ ] Accessibility and performance regression reviewed.
- [ ] Error and latency baseline available.
- [ ] Rollback and stale-tab recovery understood.
- [ ] Support/incident owner knows the release.
- [ ] Feature flags have owners and cleanup dates.

# PART XIV — THE MASTER PRODUCTION GATE {#part-xiv}

# 26. Complete production-readiness checklist {#ch-26}

Use this as a final review, not a reason to block a low-risk prototype with enterprise ceremony. Mark items not applicable with a reason.

## Product and architecture

- [ ] User roles, key workflows, and acceptance criteria are documented.
- [ ] Rendering choice (SPA/SSR/static/hybrid) fits SEO and interaction needs.
- [ ] Data ownership and backend responsibilities are explicit.
- [ ] Folder architecture fits current scale; no premature monorepo/microfrontend.
- [ ] Features have clear public interfaces and dependency direction.
- [ ] Important decisions have ADRs.

## Code and maintainability

- [ ] TypeScript strictness is enabled and meaningful.
- [ ] No unreviewed `any`, unsafe assertions or broad `@ts-ignore` escapes.
- [ ] One lockfile and a pinned runtime/package manager exist.
- [ ] Environment variables are validated and secrets are server-side.
- [ ] Components have stable, documented contracts where complexity warrants.
- [ ] State is kept in the correct category and one source of truth.
- [ ] Dead code and unused dependencies are removed.

## Data and integration

- [ ] API schemas and errors are explicit.
- [ ] Network responses are validated where trust boundary requires it.
- [ ] Query keys, invalidation and retry behavior are intentional.
- [ ] Cancellation/stale responses are handled.
- [ ] Permissions are enforced server-side.
- [ ] Mutations are idempotent where needed.
- [ ] Realtime messages are versioned, validated and recoverable.
- [ ] Offline conflict and storage cleanup policy is documented if applicable.

## UX and accessibility

- [ ] Loading, empty, error, forbidden, offline and success states are designed.
- [ ] Semantic HTML and heading structure are correct.
- [ ] Keyboard users can complete key journeys.
- [ ] Focus, names, labels and errors are announced correctly.
- [ ] Contrast, zoom/reflow, motion and pointer targets checked.
- [ ] axe/Lighthouse checks run and manual review completed.
- [ ] Screen-reader spot checks done for critical flows.
- [ ] Mobile/tablet/desktop and browser support checked.

## Performance and SEO

- [ ] Production build and real route chunks inspected.
- [ ] Images, fonts, scripts and third-party tags optimised.
- [ ] Core Web Vitals measured at field 75th percentile where data exists.
- [ ] Lighthouse representative routes reviewed.
- [ ] SEO metadata/canonical/social preview/robots/sitemap checked where relevant.- [ ] App fallback, cache headers and CDN behavior verified.

## Security and privacy

- [ ] Auth/session design reviewed; no secrets in browser.
- [ ] Server authorization protects every sensitive action/resource.
- [ ] XSS, CSRF, CORS and CSP design reviewed for architecture.
- [ ] File upload/download handling is safe.
- [ ] Dependency and CI supply chain reviewed.
- [ ] Analytics/logging minimise personal data.
- [ ] Retention, deletion and consent obligations considered.
- [ ] Threat model covers high-risk workflows.

## Tests and operations

- [ ] Unit/component tests cover important business behavior.
- [ ] MSW scenarios include failures and edge cases.
- [ ] Playwright tests critical end-to-end journeys.
- [ ] CI runs format, lint, typecheck, test and build.
- [ ] Preview environment is testable and isolated.
- [ ] Monitoring identifies frontend errors and release version.
- [ ] Alerts, incident owner, rollback and recovery plan exist.
- [ ] Dependency updates and supported runtime policy are scheduled.

# PART XV — QUICK REFERENCE AND APPENDICES {#part-xv}

# 27. The ten decisions to make before the first sprint {#ch-27}

| Decision | Default | Revisit when |
|---|---|---|
| SPA or SSR? | SPA for interaction-heavy authenticated app | Public SEO, server actions or initial-render needs dominate |
| Folder pattern? | Feature-first | Very small app -> minimal; large team -> FSD/domain boundaries |
| Server state? | TanStack Query | Redux-centered app -> RTK Query; GraphQL -> Apollo/Relay |
| Client state? | Native React | Real shared client-state graph -> Zustand/Redux/Jotai |
| Forms? | React Hook Form + Zod | Complex form workflows -> TanStack Form/state machine |
| Styling? | Tailwind 4 or CSS Modules | Team has a proven tokenised system |
| Router? | React Router Data Mode | Strong typed search-param requirements -> TanStack Router |
| Tests? | Vitest + Testing Library + MSW + Playwright | Add Storybook/visual tests when reusable UI requires them |
| Repo? | Single repo | Multiple apps/packages and clear shared ownership -> pnpm workspace |
| AI? | Assisted planning/tests/review, human-owned merge | Product feature adds backend orchestration, evaluation and safety |

# 28. A recommended build sequence {#ch-28}

1. Write product brief and acceptance criteria.
2. Choose SPA/SSR/static/hybrid based on real route needs.
3. Define entities, API contracts, permissions and failure behavior.
4. Scaffold React + TypeScript + Vite; lock runtime and package manager.
5. Add strict TS, lint/format, test runner and CI immediately.
6. Choose minimal folder pattern and routing.
7. Implement design tokens, accessible shell, responsive navigation.
8. Build one vertical slice end-to-end.
9. Add server-state cache, URL state and forms according to need.
10. Expand feature modules with clear public APIs.
11. Add browser tests, a11y checks, performance budgets and threat model.
12. Deploy preview, run smoke tests, monitor, release and document.
13. Add monorepo, realtime, offline, microfrontend or AI infrastructure only when requirements justify them.

# Appendix A — Example feature module {#app-a}

```text
src/features/projects/
  api/
    project.api.ts          # HTTP functions, response validation
    project.keys.ts         # query key factory
  components/
    project-card.tsx
    project-filter.tsx
    project-form.tsx
  hooks/
    use-projects.query.ts
    use-update-project.mutation.ts
  model/
    project.schema.ts
    project.types.ts
    project.permissions.ts
  routes/
    projects-page.tsx
    project-detail-page.tsx
  tests/
    project.api.test.ts
    project-list.test.tsx
  index.ts                  # intentionally small public API
```

A smaller feature can collapse folders until more than one file justifies a directory. Structure should follow complexity, not a fixed minimum folder count.

# Appendix B — Repository instruction file example {#app-b}

```md
# Engineering rules for this repository

## Commands
- Install: pnpm install --frozen-lockfile
- Dev: pnpm dev
- Typecheck: pnpm typecheck
- Lint: pnpm lint
- Tests: pnpm test:run
- Build: pnpm build

## Architecture
- Route composition belongs in app/routes.
- Business behavior belongs to its feature/domain.
- Features may import shared modules and documented public APIs only.
- Shared UI must not import feature modules.
- Server data belongs in TanStack Query; shareable page state belongs in the URL.

## Quality
- Use strict TypeScript; avoid `any` and unsafe casts.
- Add runtime schemas for untrusted external data.
- All controls need accessible names and keyboard behavior.
- Add tests for success, empty, error and permission states.
- Keep loading/error/offline behavior explicit.

## Security
- Never add secrets to VITE_ variables or client code.
- Never treat a hidden UI control as authorization.
- Validate and authorize sensitive actions on the server.
- Review new dependencies and CI permission changes.

## Completion
- Run lint, typecheck, tests and production build.
- For route or UI changes, verify browser behavior at narrow and desktop widths.
- Report commands run, results, files changed and remaining risks.
```

# Appendix C — Reusable engineering prompts {#app-c}

**Architecture review**

```text
Inspect this React + Vite repository. Do not edit files yet.
Map the app, routes, feature boundaries, state categories, API contracts,
test setup, accessibility practices, build/deploy pipeline and security risks.
Identify the five highest-risk issues with evidence and proposed minimal fixes.
Distinguish confirmed findings from assumptions. Do not recommend a library
unless a requirement cannot be handled by the current stack.
```

**Implementation**

```text
Implement [specific user story] in the existing architecture.
First inspect the relevant files and describe a short plan.
Preserve established conventions; avoid unrelated refactors.
Use the existing API/state/form/UI tools. Validate untrusted data at boundaries.
Include loading, empty, error, permission and responsive states as applicable.
Add tests at the appropriate layers. Run lint, typecheck, tests and build.
Return the diff summary, exact command results and remaining risks.
Do not deploy or change credentials.
```

**Accessibility review**

```text
Review [route/component] against WCAG 2.2 AA principles.
Inspect semantic HTML, names/roles/states, keyboard flow, focus management,
contrast, reflow, target size, form instructions/errors, motion and live regions.
Run available axe checks, then list what automation cannot verify manually.
Propose fixes with priority and test evidence. Do not claim conformance from a score.
```

**Performance review**

```text
Measure [route] before proposing changes. Inspect bundle chunks, network waterfall,
LCP element, long tasks, React renders, image/font sizing and third-party scripts.
Prioritise the largest evidence-backed bottleneck. Avoid blanket memoisation.
After the change, compare the same test conditions and report trade-offs.
```

**Upgrade review**

```text
Plan an upgrade from [current] to [target]. Read official release and migration notes.
Check Node/browser/peer dependency compatibility and removed APIs.
Propose a staged change order, tests, rollback path and expected risk.
Do not combine unrelated architecture changes. Do not edit until the plan is reviewed.
```

# Appendix D — Glossary {#app-d}

| Term | Meaning |
|---|---|
| SPA | Single-page application, usually client-rendered after an initial document load |
| SSR | Server-side rendering of page HTML per request or route/data lifecycle |
| SSG / prerender | HTML generated ahead of requests, often at build time |
| Hydration | Client React attaches behavior to server-rendered HTML |
| CSR | Client-side rendering |
| CDN | Content delivery network for assets and edge distribution |
| Core Web Vitals | Google's user-centred loading, responsiveness and visual stability metrics |
| LCP | Largest Contentful Paint |
| INP | Interaction to Next Paint |
| CLS | Cumulative Layout Shift |
| RUM | Real User Monitoring |
| BFF | Backend for Frontend, a server layer tailored to a frontend client |
| DTO | Data Transfer Object crossing a boundary |
| ADR | Architecture Decision Record |
| MSW | Mock Service Worker, a network-level request interception tool for tests/dev |
| E2E | End-to-end test of a user journey through integrated systems |
| PWA | Progressive Web App using capabilities such as a manifest and service worker |
| RAG | Retrieval-Augmented Generation: retrieving source material to ground model output |
| MCP | Model Context Protocol, a convention for connecting assistants to tools/context |
| SemVer | Semantic Versioning: major/minor/patch release convention |
| Monorepo | One repository containing multiple packages and/or applications |
| Microfrontend | Independently developed/deployed frontend modules composed into one user experience |
| Idempotency | Repeating an operation with the same key does not repeat its side effect |
| Backpressure | Mechanism to control incoming data when a consumer cannot process it quickly enough |

# Appendix E — Official documentation and source library {#app-e}

The links below are the primary references for implementation details. Prefer official docs and release notes over tutorials when behavior or versions may have changed. The exact version snapshot in this guide was checked on 30 December 2026; current links can move as projects release new versions.

## Core platform

- React documentation: https://react.dev/learn
- React 19.3 release: https://react.dev/blog/2026/09/09/react-19-3
- React Compiler: https://react.dev/learn/react-compiler
- Vite documentation: https://vite.dev/guide/
- Vite releases: https://github.com/vitejs/vite/releases
- TypeScript handbook: https://www.typescriptlang.org/docs/handbook/intro.html
- Node.js release schedule: https://nodejs.org/en/about/previous-releases
- MDN Web APIs: https://developer.mozilla.org/en-US/docs/Web/API

## Routing, data and state

- React Router: https://reactrouter.com/
- TanStack Router: https://tanstack.com/router/latest
- TanStack Query: https://tanstack.com/query/latest/docs/framework/react/overview
- Redux Toolkit: https://redux-toolkit.js.org/
- RTK Query: https://redux-toolkit.js.org/rtk-query/overview
- Zustand: https://zustand.docs.pmnd.rs/
- Jotai: https://jotai.org/
- XState: https://stately.ai/docs
- React Hook Form: https://react-hook-form.com/
- TanStack Form: https://tanstack.com/form/latest
- Zod: https://zod.dev/

## Architecture, styling and components

- Feature-Sliced Design: https://feature-sliced.design/docs
- Tailwind CSS + Vite: https://tailwindcss.com/docs/installation/using-vite
- shadcn/ui: https://ui.shadcn.com/docs
- Radix UI: https://www.radix-ui.com/primitives/docs/overview/introduction
- Base UI: https://base-ui.com/react/overview/quick-start
- React Aria Components: https://react-spectrum.adobe.com/react-aria/components.html
- Storybook: https://storybook.js.org/docs
- Lucide: https://lucide.dev/guide/packages/lucide-react

## Accessibility, UX and performance

- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- WAI-ARIA Authoring Practices: https://www.w3.org/WAI/ARIA/apg/
- WebAIM: https://webaim.org/
- axe-core: https://github.com/dequelabs/axe-core
- Playwright accessibility testing: https://playwright.dev/docs/accessibility-testing
- Lighthouse: https://developer.chrome.com/docs/lighthouse/overview
- Core Web Vitals: https://web.dev/articles/vitals
- web-vitals library: https://github.com/GoogleChrome/web-vitals

## Testing and quality

- Vitest: https://vitest.dev/guide/
- React Testing Library: https://testing-library.com/docs/react-testing-library/intro/
- MSW: https://mswjs.io/docs/
- Playwright: https://playwright.dev/docs/intro
- ESLint: https://eslint.org/docs/latest/
- Prettier: https://prettier.io/docs/
- Biome: https://biomejs.dev/guides/getting-started/

## Security and privacy

- OWASP Top 10: https://owasp.org/www-project-top-ten/
- OWASP Cheat Sheet Series: https://cheatsheetseries.owasp.org/
- MDN Content Security Policy: https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP
- MDN CORS: https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS
- MDN Web Storage API: https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API
- MDN Broadcast Channel API: https://developer.mozilla.org/en-US/docs/Web/API/Broadcast_Channel_API
- MDN Web Locks API: https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API
- MDN Service Worker API: https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API

## Monorepos, CI and releases

- pnpm workspaces: https://pnpm.io/workspaces
- Turborepo: https://turborepo.com/docs
- Nx: https://nx.dev/getting-started/intro
- Changesets: https://github.com/changesets/changesets
- Renovate: https://docs.renovatebot.com/
- Dependabot: https://docs.github.com/code-security/dependabot
- GitHub Actions: https://docs.github.com/actions

## AI-assisted engineering and AI products

- OpenAI API documentation: https://platform.openai.com/docs/overview
- OpenAI Responses API: https://platform.openai.com/docs/guides/responses
- OpenAI streaming: https://platform.openai.com/docs/guides/streaming-responses
- Codex documentation: https://developers.openai.com/codex/
- Vercel AI SDK: https://ai-sdk.dev/docs/introduction
- Model Context Protocol: https://modelcontextprotocol.io/introduction

## Hosting and deployment

- Cloudflare Pages: https://developers.cloudflare.com/pages/
- Vercel: https://vercel.com/docs
- Netlify: https://docs.netlify.com/
- GitHub Pages: https://docs.github.com/pages
- Firebase Hosting: https://firebase.google.com/docs/hosting

---

**Final principle:** mastery is not knowing every React library. It is being able to choose the smallest sound architecture, explain the trade-offs, implement accessible and secure behavior, measure the result, test failure paths, and evolve the system without losing control of its complexity.