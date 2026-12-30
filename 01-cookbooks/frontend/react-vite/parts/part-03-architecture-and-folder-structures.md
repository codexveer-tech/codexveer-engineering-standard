---
title: Part III — Architecture and Folder Structures
description: Codexveer React + Vite cookbook — architecture and folder structures.
---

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

[Diagram — Folder architecture patterns (editable Mermaid source)](../assets/architecture-diagrams.md#3-folder-architecture)


### 7.6.1 Codexveer's approved hybrid pattern

Codexveer adopts **feature-first organisation + FSD-style public boundaries + Clean Architecture selectively inside complex features**. This combines discoverability with controlled imports while avoiding FSD ceremony in every small app.

Start with `app/`, `features/`, and `shared/`. Add `entities/`, `widgets/`, `routes/`, or `processes/` only when they clarify real boundaries. A feature exposes a narrow `index.ts` public API. Complex domains such as billing, pricing, permissions or multi-step workflows may use `domain/`, `application/`, `infrastructure/`, and `presentation/` internally.

```text
src/
  app/                 # providers, router, global setup
  features/
    contacts/
      api/
      model/
      ui/
      schemas/
      lib/
      index.ts         # public surface
    billing/
      domain/
      application/
      infrastructure/
      presentation/
      index.ts
  shared/              # generic UI and infrastructure only
  main.tsx
```

Do not create empty folders to satisfy a diagram. Revisit the choice when the team or domain complexity changes.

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
