---
title: Part I — Choose the Right Software Shape
description: Codexveer React + Vite cookbook — choose the right software shape.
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

[Diagram — Product type decision flow (editable Mermaid source)](../assets/architecture-diagrams.md#1-product-and-framework-selection)

See the [approved framework selection standard](../../../../00-approved-standards/frontend-technology-selection.md) and the [editable framework-selection diagram](../assets/architecture-diagrams.md#8-approved-framework-selection).

Use the diagram as a filter, then ask:

5. Must a route's HTML contain meaningful content before JavaScript runs?
2. Are social previews, search metadata, or crawlable public pages commercially important?
3. Does the product require authenticated server actions or route-level server data?
4. Is the app mostly content or mostly interaction?
5. Must it work offline, install, use background sync, or coordinate with native OS features?
6. Will one team deploy one app, or do several teams need independently released apps?

If questions 1–3 are central, evaluate SSR/framework options before choosing a plain SPA. If question 5 is central, design local data and sync before selecting libraries. If question 6 is central, evaluate a monorepo before micro-frontends.

# 2. Classify the product before writing code {#ch-02}

Dfferent software types need different architectures. A universal React folder template cannot make these requirements disappear.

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
