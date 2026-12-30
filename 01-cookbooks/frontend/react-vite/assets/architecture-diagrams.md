# React + Vite Architecture Diagrams

These diagrams are editable Mermaid sources and render natively in GitHub.

## 1. Product and framework selection

```mermaid
flowchart TD
  A[New web product] --> B{Public SEO or SSR essential?}
  B -->|Yes| C[Evaluate Next.js]
  B -->|No| D{Interactive authenticated application?}
  D -->|Yes| E[React + Vite default]
  D -->|No| F[Evaluate static/content-first approach]
  C --> G{Server components or integrated server needs?}
  G -->|Yes| H[Next.js]
  G -->|No| I[Compare deployment and rendering needs]
  E --> J[Apply Codexveer frontend standard]
  H --> J
```

## 2. Application data flow

```mermaid
flowchart TD
  U[User interaction] --> R[React Router]
  R --> P[nuqs URL state]
  P --> K[TanStack Query key]
  K --> A[Feature API module]
  A --> F[Typed fetch boundary]
  F --> S[Backend API]
  S --> V[Runtime response validation]
  V --> C[Query cache]
  C --> UI[React UI]
```

## 3. Folder architecture

```mermaid
flowchart TD
  APP[app: providers, routes, config] --> ROUTES[Route composition]
  ROUTES --> FEATURES[Feature modules]
  FEATURES --> PUBLIC[Public feature APIs]
  PUBLIC --> SHARED[Shared generic modules]
  FEATURES --> DOMAIN[Complex feature domain/application]
  DOMAIN --> PORTS[Ports and contracts]
  PORTS --> INFRA[Infrastructure adapters]
  INFRA --> EXT[API, browser, storage and external systems]
```

## 4. Cross-tab and realtime coordination

```mermaid
flowchart LR
  TAB1[Tab A] --> BC[BroadcastChannel]
  TAB2[Tab B] --> BC
  TAB3[Tab C] --> BC
  LEADER[Leader tab] --> LOCK[Web Locks]
  LOCK --> POLL[One polling loop]
  SERVER[Server events] --> SSE[SSE stream]
  SSE --> LEADER
  BC --> INVALIDATE[Invalidate local query cache]
  INVALIDATE --> TAB1
  INVALIDATE --> TAB2
  INVALIDATE --> TAB3
```

## 5. Quality pipeline

```mermaid
flowchart TD
  PR[Pull request] --> INSTALL[Frozen install]
  INSTALL --> FORMAT[Format and lint]
  FORMAT --> TYPES[Typecheck]
  TYPES --> TEST[Unit and component tests]
  TEST --> E2E[Critical Playwright journeys]
  E2E --> A11Y[Accessibility checks]
  A11Y --> BUILD[Production build]
  BUILD --> REVIEW[Human review and preview]
  REVIEW --> RELEASE[Approved release]
```

## 6. AI-assisted engineering loop

```mermaid
flowchart TD
  TASK[Human-owned task specification] --> CONTEXT[AGENTS.md and bounded context]
  CONTEXT --> AGENT[AI-assisted implementation]
  AGENT --> DIFF[Reviewable diff]
  DIFF --> TESTS[Tests, typecheck and build]
  TESTS --> REVIEW[Human review]
  REVIEW -->|Changes needed| TASK
  REVIEW -->|Approved| MERGE[Human-approved merge]
```

## 7. Monorepo evolution

```mermaid
flowchart TD
  A[One application] --> B[Single repository]
  B --> C{Real shared packages or multiple apps?}
  C -->|No| D[Remain single app repo]
  C -->|Yes| E[pnpm workspaces]
  E --> F{Task graph and caching needed?}
  F -->|No| G[Keep workspace scripts]
  F -->|Yes| H[Add Turborepo]
  H --> I{Complex project graph and generators?}
  I -->|Yes| J[Evaluate Nx]
  I -->|No| K[Keep Turborepo]
```


## 8. Approved framework selection

Use this flow for the company default. Public SEO, server rendering or integrated server requirements are reasons to evaluate Next.js; an interactive application without those requirements defaults to React + Vite.

```mermaid
flowchart TD
  A[New React web product] --> B{SSR, public SEO or server components essential?}
  B -->|Yes| C[Evaluate Next.js]
  B -->|No| D{Main experience is an interactive application?}
  D -->|Yes| E[React + Vite default]
  D -->|No| F[Evaluate content-first or static approach]
  C --> G[Use Next.js conventions and router]
  E --> H[Use React Router Data Mode]
  F --> I[Choose from content and rendering needs]
```

## 9. Approved URL and query-cache flow

Keep shareable state in the URL, make it part of the query key, and keep remote data in one canonical TanStack Query cache.

```mermaid
flowchart TD
  U[User changes search, filters or page] --> URL[nuqs serialises URL state]
  URL --> PARSE[Parse canonical URL-backed state]
  PARSE --> KEY[Build TanStack Query key]
  KEY --> API[Feature API function]
  API --> FETCH[Typed fetch boundary]
  FETCH --> SERVER[Backend API]
  SERVER --> VALIDATE[Validate response at runtime]
  VALIDATE --> CACHE[TanStack Query cache]
  CACHE --> UI[React renders result and UI states]
  CACHE --> INVALIDATE[Invalidate or update after mutation]
  INVALIDATE --> KEY
```
