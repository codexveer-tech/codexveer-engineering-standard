# Codexveer Frontend Standard

**Version:** 0.1.0  
**Status:** Initial approved baseline  
**Scope:** Frontend applications and browser-side engineering only.

## Default decision table

| Area | Codexveer default | Policy |
|---|---|---|
| Primary framework | React + Vite | Default for interactive applications, dashboards, portals and authenticated workspaces |
| Secondary framework | Next.js | Use when SSR, server components, public SEO or integrated server capabilities justify it |
| Language | TypeScript strict mode | Required for production frontends |
| Package manager | pnpm | Commit lockfile; frozen installs in CI |
| Folder architecture | Feature-first + FSD-style public boundaries; Clean Architecture selectively inside complex features | Grow with complexity; do not create empty layers |
| Routing (Vite) | React Router, Data Mode | Default SPA route composition |
| URL state | nuqs first | Shareable search, filters, sorting, pagination and views; native router params for simple cases |
| Server state | TanStack Query | Canonical cache for remote data |
| Local state | Native React state/reducer | Keep transient state close to its owner |
| Shared client state | Zustand | Add only for genuinely shared client-only state |
| Forms | React Hook Form | Default form lifecycle |
| Runtime validation | Zod | Validate untrusted runtime data and form boundaries |
| Styling | Tailwind CSS | Default styling with CSS-variable design tokens |
| UI foundation | shadcn/ui + Base UI | Default for new projects |
| Icons | Lucide | Default icon family |
| HTTP | Native fetch behind typed API boundary | Centralise parsing, cancellation and error mapping |
| Unit/component tests | Vitest + Testing Library | Default |
| Network mocking | MSW | Default for API-boundary tests |
| Browser E2E | Playwright | Critical user journeys |
| Accessibility | WCAG 2.2 AA target | Semantic HTML, keyboard access, visible focus and manual assistive-tech testing |
| Accessibility tools | axe + Lighthouse + manual testing | Automated scans supplement manual review |
| Performance | Core Web Vitals + profiling | Measure before optimising |
| Component docs | Storybook | Shared UI libraries, design systems and complex products |
| Repository | Single repository per app | Default for one delivery boundary |
| Monorepo | pnpm workspaces | When apps/packages genuinely share code or delivery |
| Task orchestration | Turborepo | When task pipelines and caching provide value |
| AI development | AGENTS.md + bounded tasks + tests + human-reviewed PRs | AI output is untrusted until reviewed |
| Documentation | Markdown + ADRs | Record material decisions and handover |

## State ownership

| State | Canonical owner | Default |
|---|---|---|
| Shareable search/filter/sort/page | URL | nuqs; simple router params for simple cases |
| Remote records and API responses | Server + client cache | TanStack Query |
| Local input, dialog and transient UI | Component | React state/reducer |
| Shared client-only preferences | Client app | Context or Zustand when needed |
| Form draft, dirty/touched/errors | Form | React Hook Form + Zod |
| Durable/offline data | Browser storage + sync contract | IndexedDB only when required |
| Cross-tab notifications | Browser tabs | BroadcastChannel/storage events; never broadcast secrets |

Do not mirror server records into Zustand/Redux as a second cache without a documented reason. Do not keep independent URL and component copies of the same filters.

## Integration boundaries

- React Router owns SPA route composition and navigation lifecycle.
- nuqs owns substantial URL-backed search state where adopted.
- TanStack Query owns the browser cache for remote data.
- Feature API modules own endpoint calls and response parsing.
- Zod validates runtime payloads; TypeScript alone does not validate network data.
- Backend authentication, authorisation, business rules and persistence remain server responsibilities.
- In Next.js projects, use Next.js routing/rendering conventions; do not add React Router by default. nuqs has framework adapters.

## React Router + nuqs + TanStack Query

Example CRM flow:

1. User changes status, search or page.
2. nuqs serialises the shareable state into the URL.
3. Parsed state contributes to the TanStack Query key.
4. A feature API module sends a typed request.
5. TanStack Query caches the response and updates the UI.
6. React Router provides route composition and navigation.

Loaders may coordinate or prefetch through the Query client. Do not create competing independent caches for the same remote data.

## Folder architecture

Start small:

    src/
      app/                 # providers, router, global setup
      features/            # business capabilities; each owns its code
      shared/              # genuinely generic UI and infrastructure
      main.tsx

Add entities, widgets and routes when those boundaries improve understanding. Inside complex features, introduce domain, application, infrastructure and presentation only when business rules and adapters justify the separation.

Rules:
- Features expose narrow public APIs through index.ts or explicit entry points.
- Other features do not import private implementation paths.
- shared is not a dumping ground for feature-specific logic.
- Keep dependency direction explicit; avoid circular imports.
- Do not create empty folders to satisfy a template.

## Explicitly outside this frontend standard

This standard does not select backend frameworks, databases, GraphQL servers, hosting providers, cloud accounts, container platforms or infrastructure-as-code. Those receive separate standards and cookbooks. Frontend guidance still covers browser-side API integration, contracts, error handling and security boundaries.

## Project exceptions

Record the unmet requirement or constraint, options considered, selected option and trade-offs, migration/maintenance impact, owner and review trigger.

## Review

Review quarterly and after material ecosystem or security changes. Exact package versions are verified when creating or upgrading a project.
