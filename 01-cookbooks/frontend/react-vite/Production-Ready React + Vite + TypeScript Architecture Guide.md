# Production-Ready React + Vite + TypeScript Architecture Guide

> **Merged from:** [Sandesh Rathnayake — Medium](https://sandeshrathnayake.medium.com/mastering-modern-react-vite-folder-structure-a-production-ready-guide-for-scalable-applications-9ad8e233f8b9) and [Amandeep Singh — DEV](https://dev.to/singhamandeep007/building-a-production-ready-react-vite-typescript-boilerplate-architecture-choices-dx-2i7l), with architectural patterns from [Bulletproof React](https://github.com/alan2207/bulletproof-react).
>
> **Educational companion:** *Runtime and Distributed Front-End Engineering Practices* — a knowledge reference for runtime, browser-API, and distributed patterns that this guide does not mandate. **Precedence:** this guide is normative; the companion is educational. If they ever conflict, this guide wins.
>
> **Code is adapted or newly written.** Examples have not all been compiled in a fresh project; run `pnpm tsc -b`, `pnpm lint`, `pnpm build` and `pnpm test` before relying on them.
>
> **Diagrams are Mermaid**, not screenshots. Original screenshots and videos live in the linked articles.
>
> **Documented deviations** from the three sources are listed in the [Decisions log](#19-decisions-log) at the end.

---

## How to read this guide

* **§1–§17 are the baseline engineering principles.** Every contributor is expected to know them. Named third-party vendors (Sentry, i18next, Storybook, Terser, etc.) inside those sections are **optional** unless the Decisions log says otherwise.
* **§18–§20 are reference and rationale.** They explain why the baseline is what it is.
* **The Decisions log is the mandatory record.** If a PR or review disagrees with a row, the row wins until it is changed.
* **Educational extras live in the companion.** Practices not listed here are in *Runtime and Distributed Front-End Engineering Practices*. They are not mandated unless promoted into this Decisions log.
* **Precedence:** this guide > the companion.
* **Commands are shown with `pnpm`** (the repo's package manager). Substitute `npm` or `yarn` if you use them.

---

## Table of contents

 1. [The problem and why Vite](#1-the-problem-and-why-vite)
 2. [Architecture principles](#2-architecture-principles)
 3. [Folder structure](#3-folder-structure)
 4. [Vite configuration and performance](#4-vite-configuration-and-performance)
 5. [Routing with TanStack Router](#5-routing-with-tanstack-router)
 6. [State management](#6-state-management)
 7. [API layer, mocking and i18n](#7-api-layer-mocking-and-i18n)
 8. [Auth feature, shared types and utilities](#8-auth-feature-shared-types-and-utilities)
 9. [UI layer](#9-ui-layer)
10. [React and TypeScript patterns](#10-react-and-typescript-patterns)
11. [Testing](#11-testing)
12. [Developer experience and releases](#12-developer-experience-and-releases)
13. [Project standards](#13-project-standards)
14. [Conventions, environment, migration and pitfalls](#14-conventions-environment-migration-and-pitfalls)
15. [Example: dashboard page](#15-example-dashboard-page)
16. [Security and error handling](#16-security-and-error-handling)
17. [Deployment](#17-deployment)
18. [References](#18-references)
19. [Decisions log](#19-decisions-log)
20. [Source provenance](#20-source-provenance)

---

## 1. The problem and why Vite

Poorly organized React projects suffer **slow onboarding**, **hard-to-find files**, **duplicated logic**, **difficult testing**, and **growing technical debt**. Create React App is deprecated, and Vite replaces it:

* Very fast HMR (under 50 ms) and cold start.
* Native ES modules in development.
* Optimized production builds (Rolldown in Vite 8; esbuild and Rollup in earlier versions).
* TypeScript support out of the box.
* Framework-agnostic, actively developed.

```bash
pnpm create vite@latest my-app -- --template react-ts
cd my-app
pnpm install
pnpm dev
```

To start from the DEV author's boilerplate instead (Node 24 required):

```bash
pnpm dlx @singhamandeep/crvb@latest my-app
# or
git clone https://github.com/singhAmandeep007/react-vite-boilerplate
```

---

## 2. Architecture principles

Older codebases put hundreds of files into flat `components/` and `utils/` folders. That gives no separation of concerns, no feature isolation, poor testability, and constant team conflicts.

### Principles

1. **Organize by business feature.**
2. **Separate concerns into layers.**
3. **Colocate related code** as close as possible to where it is used.
4. **Use TypeScript end to end.**
5. **Keep API calls and business logic out of components.**
6. **Prefer composition over configuration.**
7. **Keep state management minimal.**
8. **Enforce layer boundaries with tooling**, not convention alone.

### Layered view

```mermaid
flowchart TB
  UI["UI: React, Shadcn UI, Tailwind, Storybook"]
  Routing["Routing: TanStack Router"]
  Server["Server state: TanStack Query"]
  Client["Client state: Zustand"]
  API["API: ky + ApiService"]
  Mock["Mocking: MSW intercepts requests"]

  UI --> Routing
  Routing --> Server
  Routing --> Client
  Server --> API
  Client --> API
  Mock -. intercepts .-> API
```

Each layer can be understood, tested, and replaced on its own.

**Choice rationale (from the DEV article):**

| Layer | Choice | Reason |
| --- | --- | --- |
| Router | TanStack Router | Type-safe params, search params, loader data, context. |
| Server state | TanStack Query | Caching, refetching, pagination, optimistic updates. |
| Client state | Zustand (optional — see §6) | \~1 KB, minimal boilerplate, TypeScript inference, DevTools. |
| HTTP | ky | \~3 KB, built-in retry, hooks, JSON handling. |
| Mocking | MSW | Network-level interception; same handlers in browser and Node. |
| UI | Shadcn UI + Radix | You own the code; accessibility from Radix; no runtime library. |
| Styling | Tailwind CSS | Zero-runtime; no CSS-in-JS cost in hot paths. |

---

## 3. Folder structure

```text
frontend/
├── e2e/                          # E2E tests (Playwright)
├── public/                       # favicon, robots.txt, mockServiceWorker.js
├── src/
│   ├── app/                      # providers, router, queryClient, error boundaries
│   ├── assets/                   # fonts, icons, images, styles/(globals.css, theme.css)
│   ├── components/               # ui/, layout/ (Header, Footer, Sidebar), forms/
│   ├── features/
│   │   ├── auth/                 # api/, components/, constants/, types/
│   │   ├── dashboard/            # api/, components/, sections/, modules/, hooks/, types/
│   │   ├── user-management/      # UserList, UserDetails, UserForm
│   │   └── document-workflow/    # ProcessList, ProcessStages, WorkflowBuilder
│   ├── hooks/                    # useDebounce, useLocalStorage, useMediaQuery, useRealTimeUpdates
│   ├── lib/                      # apiService, tokenManager (bearer fallback), storageService, analytics, authorization
│   ├── mocker/                   # MSW handlers and worker setup
│   ├── modules/i18n/
│   ├── routes/                   # file-based routes and route components
│   ├── stores/                   # Zustand stores, createSelectors
│   ├── testing/                  # setup, wrappers, MSW server
│   ├── types/                    # shared types
│   ├── utils/                    # date, email, formatting helpers
│   ├── config/                   # env.ts
│   ├── main.tsx
│   └── vite-env.d.ts
├── .env.example  .gitignore  index.html  package.json
└── README.md  tsconfig.json  tsconfig.node.json  vite.config.ts
```

### Notes on the structure

* **No separate top-level `pages/` folder.** Page components live in `features/` (feature-owned `features/<x>/pages/` is allowed) and `routes/`. The DEV boilerplate uses a top-level `pages/`; this guide follows Bulletproof React and composes routes under the **`src/routes/`** folder. **See [Decisions log](#19-decisions-log).**
* `src/testing/` (not `tests/`) matches Bulletproof React's canonical tree.
* `src/stores/` (plural) matches Bulletproof React.
* `tokenManager.ts` lives in **`lib/`**, not in `features/auth/`. Shared code must never import from a feature.
* **Root `api/` option:** Bulletproof React allows a shared `src/api/` folder when many endpoints are shared across features. This guide uses **feature-level `api/` as the default**; the DEV boilerplate uses a root `api/`.
* **Feature-owned pages** live under `features/<x>/pages/`. There is no top-level `src/pages/`.

### Feature rules (from the Medium article, enforced by Bulletproof React)

Each feature is:

* **Self-contained**
* **Testable alone**
* **Removable without breaking others**
* **Documented with a README**

Additional rules:

* **Import files directly.** Skip `index.ts` barrel files. *(Bulletproof React recommends direct imports; the DEV article uses barrel files. This guide follows Bulletproof React.)*
* **Code flows one way:** `routes → features → shared`.
* **Features never import each other.** Compose them in a route or app component.
* **Keep folders flat.** Add `sections/` or `modules/` only when a feature grows.
* **Colocate tests and stories** beside the code they cover.

### Import direction

```mermaid
flowchart LR
  Routes["Routes<br/>src/routes/"]
  Features["Features<br/>never import each other"]
  Shared["Shared<br/>components, hooks, lib, types, utils"]
  App["App<br/>src/app/"]

  Routes --> Features
  Features --> Shared
  Routes -. may also import .-> Shared
  App -. may import routes and shared .-> Routes
```

### Lint-enforced boundaries

Rules stated but not enforced drift. Enforce with `import/no-restricted-paths` and `import/no-cycle`. **The zones must include `src/routes/`**, because `routes/` is a separate top-level folder from `app/` in this tree.

```js
// eslint.config.js
import importPlugin from "eslint-plugin-import";

const features = ["auth", "dashboard", "user-management", "document-workflow"];
const shared = ["components", "hooks", "lib", "types", "utils"].map((d) => `./src/${d}`);

export default [
  {
    files: ["src/**/*.{ts,tsx}"],
    plugins: { import: importPlugin },
    settings: { "import/resolver": { typescript: true } },
    rules: {
      "import/no-cycle": "error",
      "import/no-restricted-paths": [
        "error",
        {
          zones: [
            // Features must not import other features.
            // `except` is resolved relative to `from`, so `./${f}` (NOT
            // `./src/features/${f}`) is correct here — the longer form
            // resolves to `src/features/src/features/<f>` and blocks a
            // feature from its own files.
            ...features.map((f) => ({
              target: `./src/features/${f}`,
              from: "./src/features",
              except: [`./${f}`],
            })),
            // Features must not import app or routes
            { target: "./src/features", from: ["./src/app", "./src/routes"] },
            // Shared must not import features, app, or routes
            {
              target: shared,
              from: ["./src/features", "./src/app", "./src/routes"],
            },
          ],
        },
      ],
    },
  },
];
```

Merge this with your TypeScript parser settings and any React, hooks, refresh, or TanStack Query plugins.

**Verification check:** create a temporary `src/features/auth/bad.ts` that imports from `../dashboard` and run `pnpm lint`. It must fail. Create a `src/lib/bad.ts` that imports from `../features/auth` and run `pnpm lint`. It must fail. Create a `src/features/auth/bad.ts` that imports from `../../routes` and run `pnpm lint`. It must fail.

---

## 4. Vite configuration and performance

Optional plugins (`vite-plugin-checker`, `vite-plugin-inspect`, `rollup-plugin-visualizer`) are loaded via `await import(...)` so the config works even when they are not installed. The config callback is `async` for that reason. `rollup-plugin-visualizer` is a starter devDependency per the Decisions log; the other two are installed only when their flag is enabled.

```ts
// vite.config.ts
import path from "path";
// loadEnv comes from "vite"; defineConfig comes from "vitest/config" so the
// `test` block below typechecks under `tsc -b`.
import { loadEnv } from "vite";
import { defineConfig, type ViteUserConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";
import { tanstackRouter } from "@tanstack/router-plugin/vite";

export default defineConfig(async ({ mode }): Promise<ViteUserConfig> => {
  // Env files live at the repo root (Vite default — no envDir).
  const env = loadEnv(mode, process.cwd());
  const plugins = [tanstackRouter(), react(), svgr()];

  // Optional dev-only plugin: install `vite-plugin-inspect` only if you
  // turn it on. Loaded dynamically so the build works without it.
  if (mode === "development" && env.VITE_DEV_INSPECT === "true") {
    const { default: inspect } = await import("vite-plugin-inspect");
    plugins.push(inspect());
  }

  // Optional dev-only plugin: install `vite-plugin-checker` only if you
  // enable TypeScript or ESLint dev checking.
  const ts = env.VITE_TSC_DEV_CHECK === "true";
  const lint = env.VITE_ESLINT_DEV_CHECK === "true";
  if (mode === "development" && (ts || lint)) {
    const { default: checker } = await import("vite-plugin-checker");
    plugins.push(
      checker({
        typescript: ts,
        eslint: lint
          ? { lintCommand: 'eslint "./src/**/*.{ts,tsx}"' }
          : undefined,
      })
    );
  }

  // Bundle analyzer — starter devDependency; only loaded when ANALYZE=true.
  if (process.env.ANALYZE === "true") {
    const { visualizer } = await import("rollup-plugin-visualizer");
    plugins.push(
      visualizer({
        filename: "dist/stats.html",
        template: "treemap",
        gzipSize: true,
        brotliSize: true,
        open: true,
      })
    );
  }

  return {
    plugins,
    resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
    server: { port: 3000, open: true },
    optimizeDeps: {
      include: ["react", "react-dom", "@tanstack/react-query"],
    },
    build: {
      target: "es2022",
      sourcemap: mode === "production" ? "hidden" : true,
      // Terser is optional — `pnpm add -D terser`. The default esbuild
      // minifier is fine for most apps; enable Terser only if you need
      // drop_console. To enable:
      // minify: "terser",
      // terserOptions: { compress: { drop_console: true } },
      chunkSizeWarningLimit: 1000,
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              { name: "vendor-react", test: /node_modules[\\/](react|react-dom)[\\/]/ },
              { name: "vendor-tanstack", test: /node_modules[\\/]@tanstack[\\/]/ },
              { name: "vendor-ui", test: /node_modules[\\/]lucide-react[\\/]/ },
            ],
          },
        },
      },
    },
  };
});
```

**Notes:**

* **Optional plugins** — `vite-plugin-checker`, `vite-plugin-inspect`, and `rollup-plugin-visualizer` are dynamically imported. The config builds even if they are not installed. `rollup-plugin-visualizer` is a starter devDependency (see Decisions log); the other two are added only when you enable their flag.
* **`async` callback** — required because the optional plugins use `await import(...)`. If you remove the dynamic imports and use static ones, the callback can be sync. State the return type, `Promise<ViteUserConfig>`; without it `tsc -b` rejects the config.
* **Terser is optional** — `pnpm add -D terser`. The default esbuild minifier is fine for most apps; add Terser only if you need `drop_console`. The snippet above runs with esbuild by default.
* `sourcemap: "hidden"` generates `.map` files for upload to Sentry **without** exposing them in the bundle. Do not serve `.map` files publicly.
* **Env files live at the repo root** (`.env`, `.env.local`, `.env.<mode>`, `.env.example`) — Vite's default. No `envDir` is needed.
* Path aliases must match in `tsconfig.json` (`"paths": { "@/*": ["./src/*"] }`, **without `baseUrl`**, which TypeScript 6 deprecates) and in the Vite config.
* Vite 8 uses `rolldownOptions.output.codeSplitting.groups`. Earlier versions use `manualChunks`.
* **`defineConfig` from `vitest/config`** — importing it from `vite` rejects the `test` block under `tsc -b`. `loadEnv` stays on `vite`.

### TypeScript strictness

Bulletproof React's canonical config includes **strict mode** and **`noUncheckedIndexedAccess`**. This guide also enables `noImplicitOverride` and `verbatimModuleSyntax` as stricter additions.

```jsonc
// tsconfig.json (excerpt)
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "verbatimModuleSyntax": true,
    "paths": { "@/*": ["./src/*"] }
  }
}
```

> **Label:** `noUncheckedIndexedAccess` is **Bulletproof React-aligned**. `noImplicitOverride` and `verbatimModuleSyntax` are **guide additions**, not from the three sources.

### Performance strategies

1. **Split code by route** with `.lazy.tsx` or `React.lazy`.
2. **Separate vendor chunks** with `codeSplitting groups`.
3. **Use named exports** so tree shaking works; avoid re-exporting default exports.
4. **Analyze bundles** with `pnpm analyze`.
5. **Pre-bundle common dependencies** with `optimizeDeps`.
6. **Load heavy components** (charts, editors) with dynamic imports.
7. **Load code or config by environment** (`import.meta.env.DEV` / `PROD`).
8. **Use `pnpm dev`, `pnpm build`, `pnpm preview`**; keep dev checks toggleable.
9. **Import assets normally** for hashed URLs, or with `?inline` to inline CSS.

### Rendering habits (Bulletproof React performance guide)

Apply in this order. Do not reach for global state or memoization before the first four.

1. **Colocate state** as close as possible to where it is used.
2. **Compose with `children`** so parent state changes do not re-render heavy subtrees.
3. **Use a lazy initializer** for expensive starting state.
4. **Route-level code splitting**; avoid excessive splitting below the route.
5. **Lazy-load images** below the fold.
6. **Measure Web Vitals** and track them.

```tsx
function Panel({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [rows] = useState(() => buildRows()); // runs once

  return (
    <section>
      <button onClick={() => setOpen(!open)}>Toggle ({rows.length})</button>
      {open && <p>Details</p>}
      {children /* not re-rendered when open changes */}
    </section>
  );
}

<img src={chartUrl} alt="Monthly activity" loading="lazy" />;
```

```ts
// main.tsx (web-vitals package)
import { onCLS, onINP, onLCP } from "web-vitals";
[onCLS, onINP, onLCP].forEach((track) => track(console.log));
```

**Context rules:** use context for **low-velocity** data only. For medium- or high-velocity context, consider `use-context-selector`. Do not put everything in one global state object.

**Companion cross-references:** task yielding (INP scheduling) is in companion §1.3; LoAF diagnostics in §5.6; `fetchpriority` and resource hints in §6.5. These are educational extensions, not mandatory here.

---

## 5. Routing with TanStack Router

TanStack Router infers types for paths, params, search params, loader data, and context. Existing React Router projects can keep `routes.config.tsx` with `ProtectedRoute` and `PublicRoute` (including a loading state and a NotFound route) and migrate gradually.

```text
src/routes/
├── __root.tsx        # root layout, title, devtools, not-found
├── index.tsx         # "/"
├── auth.tsx          # "/auth" guest-only layout
├── auth/login.tsx    # "/auth/login"
├── auth/signup.tsx   # "/auth/signup"
├── app.tsx           # "/app" protected layout
└── app/dashboard.tsx # "/app/dashboard"
```

```ts
// src/app/router.tsx
export const router = createRouter({
  routeTree,
  context: { auth: null, queryClient },
  defaultPreload: "intent",
  defaultPreloadStaleTime: 0, // let TanStack Query decide freshness
});
```

Pass the live auth value with `<RouterProvider router={router} context={{ auth }} />`.

```ts
// src/routes/__root.tsx
type RouterContext = {
  auth: { user: User | null } | null;
  queryClient: QueryClient;
};

export const Route = createRootRouteWithContext<RouterContext>()({
  component: Outlet,
});
```

```tsx
// src/routes/app.tsx
export const Route = createFileRoute("/app")({
  beforeLoad: ({ context }) => {
    if (!context.auth?.user) throw redirect({ to: "/auth/login" });
  },
  component: DashboardLayout,
});
```

### URL state

Filters, sorting, page number, and selected tabs belong in the URL. Validate them with Zod.

```ts
export const Route = createFileRoute("/app/users")({
  validateSearch: z.object({
    page: z.number().int().min(1).catch(1),
    q: z.string().catch(""),
  }),
  component: UsersPage,
});

// inside UsersPage
const { page, q } = Route.useSearch();
```

---

## 6. State management

### Five categories

| Category | Tool | Examples |
| --- | --- | --- |
| Component state | `useState` / `useReducer` | Local toggles, form inputs |
| Application state | Zustand (optional — see below) | Auth session, theme, UI preferences |
| Server cache state | TanStack Query | Responses, caching, refetching, pagination, optimistic updates |
| Form state | React Hook Form + Zod | Validation, dirty tracking, submission |
| URL state | Router search params | Filters, sorting, page number, selected tab |

```mermaid
flowchart LR
  subgraph Component["Component state"]
    CS["useState / useReducer<br/>local toggles, inputs"]
  end

  subgraph Client["Client state"]
    AS["Zustand<br/>auth session, theme, UI prefs"]
  end

  subgraph Server["Server cache state"]
    SQ["TanStack Query<br/>responses, caching, refetching"]
  end

  subgraph Form["Form state"]
    FS["React Hook Form + Zod<br/>validation, dirty tracking"]
  end

  subgraph URL["URL state"]
    US["Router search params<br/>filters, sorting, page"]
  end
```

### Why Zustand over Redux Toolkit

* Little boilerplate.
* About **1 KB** against about **12 KB**.
* No provider.
* Good TypeScript inference.
* Redux DevTools support.

Redux may still suit complex enterprise logic or teams already invested in it.

> **Zustand is optional.** Use it **only when genuinely shared client-only state exists** (theme, sidebar, UI preferences). Local React state is the default; lift only when siblings need it; go global only when distant parts of the app need it. Server-owned session data (`/auth/me`) can live in TanStack Query directly without introducing Zustand. See [Decisions log](#19-decisions-log).

### Query hooks

```ts
export function useGetPostsQuery(
  options?: Omit<UseQueryOptions<Post[], ApiError>, "queryKey" | "queryFn">
) {
  return useQuery({
    queryKey: ["posts"],
    queryFn: () => postsService.getPosts(),
    ...options,
  });
}
```

### Selectors

```ts
// src/stores/createSelectors.ts
type WithSelectors<S> = S extends { getState: () => infer T }
  ? S & { use: { [K in keyof T]: () => T[K] } }
  : never;

export const createSelectors = <S extends UseBoundStore<StoreApi<object>>>(
  _store: S
) => {
  const store = _store as WithSelectors<typeof _store>;
  store.use = {};
  for (const k of Object.keys(store.getState())) {
    (store.use as Record<string, () => unknown>)[k] = () =>
      store((s) => s[k as keyof typeof s]);
  }
  return store;
};
```

### Store (single-store choice)

The Medium article uses **three separate stores** (auth, user, app). This guide uses **one store** with `partialize` to persist only what is needed. The Medium article's techniques still apply.

```ts
// src/stores/useAppStore.ts
type Notice = { id: string; message: string };

type AppState = {
  user: User | null;
  theme: "light" | "dark";
  sidebarOpen: boolean;
  notifications: Notice[];
  setUser: (user: User | null) => void;
  toggleTheme: () => void;
  toggleSidebar: () => void;
  addNotification: (n: Notice) => void;
  removeNotification: (id: string) => void;
};

const base = create<AppState>()(
  devtools(
    subscribeWithSelector(
      persist(
        (set) => ({
          user: null,
          theme: "light",
          sidebarOpen: true,
          notifications: [],
          setUser: (user) => set({ user }),
          toggleTheme: () =>
            set((s) => ({ theme: s.theme === "light" ? "dark" : "light" })),
          toggleSidebar: () =>
            set((s) => ({ sidebarOpen: !s.sidebarOpen })),
          addNotification: (n) =>
            set((s) => ({ notifications: [...s.notifications, n] })),
          removeNotification: (id) =>
            set((s) => ({
              notifications: s.notifications.filter((n) => n.id !== id),
            })),
        }),
        {
          name: "app-session-store",
          storage: createJSONStorage(() => sessionStorage),
          version: 1,
          partialize: (s) => ({ user: s.user, theme: s.theme }),
          migrate: (persisted) => persisted as AppState,
        }
      )
    ),
    { enabled: import.meta.env.DEV }
  )
);

// development logger — attached via subscribe, not a middleware wrapper
if (import.meta.env.DEV) {
  base.subscribe((next, prev) => console.log("state", prev, "->", next));
}

export const useAppStore = createSelectors(base);
```

**Middleware order (outer to inner):** `devtools → subscribeWithSelector → persist`. The development logger is **not** a middleware in this snippet; it is attached with `base.subscribe` after creation. If you prefer a middleware logger, wrap `create` with a custom logger middleware, but the order above is what the DEV article describes for the store chain.

### Usage rules

```ts
const user = useAppStore.use.user();                    // re-renders only when user changes
const theme = useAppStore((s) => s.theme);              // same with a plain selector
const all = useAppStore();                              // avoid: re-renders on any change
const count = useAppStore((s) => s.notifications.length); // computed value
```

* **Async server work belongs in query and mutation hooks.** An async store action is for client-only work.
* **Avoid premature globalization.** Start local, lift to a parent when siblings need it, go global only when distant parts of the app need it.
* **Put shareable values in the URL.**

### Store reset in tests (Bulletproof React)

Zustand stores can leak between tests. Reset them with a mock.

```ts
// src/testing/__mocks__/zustand.ts
import { act } from "@testing-library/react";
import type * as ZustandExportedTypes from "zustand";

export * from "zustand";

const { create: actualCreate } = await vi.importActual<
  typeof ZustandExportedTypes
>("zustand");

const storeResetFns = new Set<() => void>();

export const create = (<T>() => {
  return (stateCreator: ZustandExportedTypes.StateCreator<T>) => {
    const store = actualCreate(stateCreator);
    const initialState = store.getInitialState();
    storeResetFns.add(() => store.setState(initialState, true));
    return store;
  };
}) as typeof actualCreate;

afterEach(() => {
  act(() => {
    storeResetFns.forEach((resetFn) => resetFn());
  });
});
```

---

## 7. API layer, mocking and i18n

### HTTP client comparison

|  | fetch | axios | ky |
| --- | --- | --- | --- |
| Size | 0 KB | \~13 KB | \~3 KB |
| Retry | manual | manual | built in |
| Hooks | none | interceptors | hooks |
| JSON | manual | automatic | automatic |
| TypeScript | OK | OK | excellent |

The wrapper keeps cross-cutting concerns (language, auth token, errors) in one place and makes the client easy to swap or mock.

### ApiService (ky 2)

**Auth handling lives here.** `env.authMode` selects exactly one path — cookie or bearer — and the other path is fully skipped.

```ts
// src/lib/apiService.ts
import ky, { isHTTPError, type KyInstance, type Options } from "ky";
import i18n from "@/modules/i18n";
import { env } from "@/config/env";
import { tokens } from "@/lib/tokenManager";
import { refreshTokenSingleFlight } from "@/lib/singleFlight"; // companion §3.2

const IS_COOKIE = env.authMode === "cookie";

function readCookie(name: string): string | undefined {
  return document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`))
    ?.split("=")[1];
}

export class ApiService {
  private client: KyInstance;

  constructor() {
    this.client = ky.create({
      prefix: env.apiUrl, // ky 2: prefixUrl was renamed to prefix
      timeout: 10_000,
      retry: { limit: 0 }, // TanStack Query controls retries
      credentials: IS_COOKIE ? "include" : "omit",
      hooks: {
        beforeRequest: [
          ({ request }) => {
            request.headers.set("Accept-Language", i18n.language);
            if (IS_COOKIE) {
              const csrf = readCookie("csrf_token");
              if (csrf) request.headers.set("X-CSRF-Token", csrf);
            } else {
              const token = tokens.access();
              if (token) request.headers.set("Authorization", `Bearer ${token}`);
            }
          },
        ],
        afterResponse: [
          async ({ request, options, response }) => {
            if (response.status !== 401 || request.headers.has("x-retried")) {
              return response;
            }
            try {
              if (IS_COOKIE) {
                // Cookie mode: /auth/refresh rotates the HttpOnly cookie and
                // typically returns 204 No Content (empty body). Do NOT call
                // .json() — it throws SyntaxError on an empty body.
                const csrf = readCookie("csrf_token");
                await ky.post(`${env.apiUrl}auth/refresh`, {
                  credentials: "include",
                  headers: csrf ? { "X-CSRF-Token": csrf } : undefined,
                });
                // If the backend rotates the readable CSRF cookie with the
                // refresh response, re-read it so the replayed request carries
                // the current token.
                const newCsrf = readCookie("csrf_token");
                if (newCsrf) request.headers.set("X-CSRF-Token", newCsrf);
              } else {
                // Bearer mode: the refresh token works once (ADR-0012), so go through
                // the single-flight helper (companion §3.2), never a direct call.
                const sent = request.headers.get("Authorization")?.replace("Bearer ", "") ?? null;
                const accessToken = await refreshTokenSingleFlight(sent);
                request.headers.set("Authorization", `Bearer ${accessToken}`);
              }
              request.headers.set("x-retried", "1");
              // Pass `options` (which retains `json` / `body`) when replaying
              // so a consumed POST/PUT/PATCH body is re-supplied cleanly.
              return ky(request, options);
            } catch {
              if (!IS_COOKIE) tokens.clear();
              window.location.href = "/auth/login";
              return response;
            }
          },
        ],
        beforeError: [
          ({ error }) => {
            if (isHTTPError(error)) {
              error.message = i18n.t([
                `errors:http.${error.response.status}`,
                "errors:http.unknown",
              ]);
            }
            return error;
          },
        ],
      },
    });
  }

  get<T>(url: string, o?: Options) {
    return this.client.get(url, o).json<T>();
  }
  post<T>(url: string, body?: unknown, o?: Options) {
    return this.client.post(url, { json: body, ...o }).json<T>();
  }
  put<T>(url: string, body?: unknown, o?: Options) {
    return this.client.put(url, { json: body, ...o }).json<T>();
  }
  patch<T>(url: string, body?: unknown, o?: Options) {
    return this.client.patch(url, { json: body, ...o }).json<T>();
  }
  delete<T>(url: string, o?: Options) {
    return this.client.delete(url, o).json<T>();
  }
  async getEmpty(url: string) {
    await this.client.get(url);
  }
  async postEmpty(url: string) {
    await this.client.post(url);
  }
}

export const apiService = new ApiService();
```

* **`postEmpty`** is for endpoints with no response body, such as logout, because `.json()` throws on an empty response.
* **`tokenManager` is in `lib/`**, not in a feature. Shared code must never import from features.
* **ky 2 note:** `prefixUrl` was renamed to `prefix` in ky 2, and a new `baseUrl` option was added for standard URL resolution. The hook arguments above use the ky 2 destructured object shape. If you pin ky 1, use `prefixUrl` instead of `prefix`.
* **204 No Content in cookie mode.** `/auth/refresh` typically rotates the `HttpOnly` cookie and returns 204. The `afterResponse` hook therefore does **not** call `.json()` in cookie mode — it only awaits the POST and then replays the original request (the browser sends the new cookie automatically). In bearer mode the refresh response carries a JSON body with `accessToken`, so `.json()` is used.
* **Readable CSRF cookie requirement.** Because `readCookie("csrf_token")` reads via `document.cookie`, the backend must issue `csrf_token` as a **readable (non-`HttpOnly`)** cookie (unlike the `HttpOnly` session cookies) before the initial login and refresh requests, and rotate it appropriately.
* **POST body replay verification.** Because a `Request` body stream is consumed on the first attempt, always back the `afterResponse` hook with an integration test that sends a `POST` request with a JSON body, receives `401`, refreshes, and verifies the replayed `POST` delivers the original body intact.

> **Retry ownership.** `ky.create` uses `retry: { limit: 0 }`. TanStack Query owns retries and backoff. The `401` refresh-and-replay in `afterResponse` is **not** a ky retry — it is a single in-place replay that sets `x-retried` and is skipped on the second pass. Do not enable ky retry on top of Query retry.

> **Cookie vs bearer.** In cookie mode (`env.authMode === "cookie"`, the default) `tokens` and the `Authorization` header are not used at all — the browser sends cookies via `credentials: "include"`, state-changing requests carry the CSRF header, and refresh posts to `/auth/refresh` with cookies; `tokenManager` is not touched. In bearer mode, `tokenManager` supplies the `Authorization` header and refresh sends the refresh token in the body. One `authMode` flag selects the path; the two never run live at the same time.

**Companion cross-references:** in-tab parallel-401 dedupe (`authRefresh.ts`), cross-tab Web Locks (`singleFlight.ts`), and `refreshTokenSingleFlight` are in companion §5.2 and §3.2. This guide handles a single inline retry; the companion handles concurrency, which **bearer mode requires** because a refresh token works only once ([ADR-0012](../../../03-architecture-decisions/0012-bearer-refresh-token-rotation.md)). The companion's refresh snippets are bearer-mode; cookie mode refreshes via `/auth/refresh` with `credentials: "include"`.

### Endpoint pattern: schema + fetcher + query hook

Give each endpoint a **Zod schema**, a **fetcher**, and a **query hook**. The type comes from the schema, so they cannot drift apart. Include parameters in the query key.

```ts
// features/user-management/api/getUser.ts
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { apiService } from "@/lib/apiService";

const userSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string(),
  role: z.enum(["admin", "user", "manager"]),
});
export type UserDto = z.infer<typeof userSchema>;

export const getUser = async (id: string) =>
  userSchema.parse(await apiService.get<unknown>(`users/${id}`));

export const useUser = (id: string) =>
  useQuery({
    queryKey: ["users", id],
    queryFn: () => getUser(id),
  });
```

### Request and validation flow

```mermaid
flowchart LR
  Q["Query hook"] --> S["ApiService"]
  S --> Z["Zod parse"]
  Z --> C["Component"]
  Z --> E["Error state / error boundary<br/>invalid data or failed request"]
```

### Mocking with MSW

MSW intercepts requests at the network level, so application code is unchanged. The same typed handlers work in the browser and in Node, need no separate server (unlike JSON Server or Express), and can be overridden in E2E tests.

```ts
// src/mocker/index.ts
import { setupWorker } from "msw/browser";
import { handlers } from "./handlers";

const worker = setupWorker(...handlers);

export const runServer = () =>
  worker.start({
    onUnhandledRequest: "bypass",
    serviceWorker: {
      url: `${import.meta.env.BASE_URL}mockServiceWorker.js`,
    },
  });
```

```tsx
// src/main.tsx
async function setupApp() {
  await i18nReady();
  if (import.meta.env.DEV) {
    await (await import("./mocker")).runServer();
  }
}

setupApp().then(() => {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>
  );
});
```

**Why MSW over JSON Server or Express:**

* Same handlers in browser and Node.
* No separate process to start.
* Typed handlers.
* Overridable in E2E tests.

### Internationalization

> **Optional.** Add `i18next` only when the product needs multiple languages.

Wrap i18next in a small class or module in `src/modules/i18n/` with:

* Namespaces per language (`common`, `auth`, `errors`).
* Lazy locale loading through `import.meta.glob`.
* Custom formatters such as uppercase and lowercase.
* Browser language detection, cached in `localStorage`, with a fallback.
* Typed translation keys through `i18next.d.ts`.

```ts
// src/modules/i18n/i18next.d.ts
import "i18next";
import type common from "./locales/en/common.json";
import type auth from "./locales/en/auth.json";
import type errors from "./locales/en/errors.json";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "common";
    resources: {
      common: typeof common;
      auth: typeof auth;
      errors: typeof errors;
    };
  }
}
```

---

## 8. Auth feature, shared types and utilities

### Auth API contract

Document the exact backend contract for the active `env.authMode` before wiring auth endpoints:

| Endpoint | Cookie mode (default) | Bearer mode (fallback) |
| --- | --- | --- |
| `GET /auth/csrf` (before login) | `204 No Content`, sets the readable `csrf_token` cookie | Not needed |
| `POST /auth/login` | `{ user }` + `HttpOnly` session cookies | `{ user, accessToken, refreshToken }` |
| `GET /auth/me` | `{ user }` | `{ user }` |
| `POST /auth/refresh` | `204 No Content`, rotated cookies | `{ accessToken, refreshToken }` |
| `POST /auth/logout` | `204 No Content`, cookies cleared | `204 No Content`, tokens cleared |

### Auth types

```ts
// features/auth/types.ts
export type User = {
  id: string;
  email: string;
  name: string;
  role: "admin" | "user" | "manager";
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type CookieLoginResponse = {
  user: User;
};

export type BearerLoginResponse = {
  user: User;
  accessToken: string;
  refreshToken: string;
};

export type LoginResponse = CookieLoginResponse | BearerLoginResponse;

export type AuthState = {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
};
```

### Token manager (bearer fallback)

Used only when `env.authMode === "bearer"`. Cookie mode does not touch this file.
```ts
// src/lib/tokenManager.ts
// Lives in lib/ because ApiService (shared) needs it.
// Shared code must never import from features.
export const tokens = {
  access: () => localStorage.getItem("accessToken"),
  refresh: () => localStorage.getItem("refreshToken"),
  setAccess: (t: string) => localStorage.setItem("accessToken", t),
  save: (r: { accessToken: string; refreshToken: string }) => {
    localStorage.setItem("accessToken", r.accessToken);
    localStorage.setItem("refreshToken", r.refreshToken);
  },
  clear: () =>
    ["accessToken", "refreshToken"].forEach((k) => localStorage.removeItem(k)),
};
```

> **Security note:** `localStorage` is the fallback for backends that cannot set cookies. The default path is `env.authMode = "cookie"` — prefer `HttpOnly`, `Secure`, `SameSite` cookies when the backend allows it. See [§16 Security and error handling](#16-security-and-error-handling).

### Auth service and hook

```ts
// features/auth/api/authService.ts
import { env } from "@/config/env";
import { apiService } from "@/lib/apiService";
import type { LoginRequest, LoginResponse, User } from "../types";

export const authService = {
  login: async (body: LoginRequest) => {
    // Cookie mode needs the CSRF cookie first: on a first visit and again after sign-out.
    if (env.authMode === "cookie") await apiService.getEmpty("auth/csrf");
    return apiService.post<LoginResponse>("auth/login", body);
  },
  logout: () => apiService.postEmpty("auth/logout"),
  getCurrentUser: () => apiService.get<{ user: User }>("auth/me"),
  // No refresh method here: ApiService refreshes through the single-flight helper
  // in lib/, because a bearer refresh token works only once (ADR-0012).
};
```

```ts
// features/auth/hooks/useAuth.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { authService } from "../api/authService";
import { env } from "@/config/env";
import { tokens } from "@/lib/tokenManager";

export function useLogin() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: authService.login,
    onSuccess: (r) => {
      if (env.authMode === "bearer" && "accessToken" in r) {
        tokens.save(r);
      }
      queryClient.setQueryData(["auth", "me"], { user: r.user });
      navigate({ to: "/app/dashboard" });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: authService.logout,
    onSuccess: () => {
      if (env.authMode === "bearer") tokens.clear();
      queryClient.setQueryData(["auth", "me"], null);
      navigate({ to: "/auth/login" });
    },
  });
}
```

> **Session ownership without Zustand.** Writing `{ user }` to the `["auth", "me"]` TanStack Query cache lets TanStack Query own server-side session state without requiring Zustand in the starter. If your app also uses `useAppStore`, sync it only for genuinely client-only state.

`LoginForm` calls `useLogin`, disables its button while pending, and shows the error message.

### Shared types

```ts
// src/types/index.ts
export type ApiResponse<T> = {
  data: T;
  message: string;
  status: number;
  success: boolean;
};

export type PaginatedResponse<T> = {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export type ApiError = {
  message: string;
  code: string;
  details?: Record<string, unknown>;
};

export type LoadingState = "idle" | "loading" | "succeeded" | "failed";

export type SelectOption = {
  value: string | number;
  label: string;
  disabled?: boolean;
};

export type SortConfig = {
  field: string;
  direction: "asc" | "desc";
};

export type FilterConfig = {
  field: string;
  operator:
    | "equals"
    | "contains"
    | "startsWith"
    | "endsWith"
    | "greaterThan"
    | "lessThan";
  value: unknown;
};
```

### Utilities

```ts
// src/utils/date.ts
export const shortDate = (d: Date | string) =>
  new Date(d).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

export const fullDate = (d: Date | string) =>
  new Date(d).toLocaleString("en-US", {
    dateStyle: "long",
    timeStyle: "short",
  });

export const relativeTime = (d: Date | string) => {
  const s = (Date.now() - new Date(d).getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} minutes ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} hours ago`;
  if (s < 604800) return `${Math.floor(s / 86400)} days ago`;
  return shortDate(d);
};
```

```ts
// src/utils/email.ts
export const normalizeEmail = (e: string) => e.trim().toLowerCase();
export const isEmail = (e: string) => /^\S+@\S+\.\S+$/.test(e);
```

### Hooks

```ts
// src/hooks/useDebounce.ts
export function useDebounce<T>(value: T, delay = 500) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setV(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return v;
}
```

```ts
// src/hooks/useLocalStorage.ts
export function useLocalStorage<T>(key: string, initial: T) {
  const [v, setV] = useState<T>(() => {
    try {
      const s = localStorage.getItem(key);
      return s ? (JSON.parse(s) as T) : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(v));
    } catch {
      /* storage unavailable */
    }
  }, [key, v]);

  return [v, setV] as const;
}
```

### `useRealTimeUpdates` (from the Medium article)

Wrap WebSocket or SSE updates in a hook so components do not own the transport. Keep it generic and put it in `src/hooks/` if shared, or in a feature if it only serves that feature.

```ts
// src/hooks/useRealTimeUpdates.ts
export function useRealTimeUpdates<T>(
  url: string,
  onMessage: (data: T) => void
) {
  useEffect(() => {
    const ws = new WebSocket(url);
    ws.onmessage = (e) => onMessage(JSON.parse(e.data) as T);
    return () => ws.close();
  }, [url, onMessage]);
}
```

---

## 9. UI layer

Shadcn UI copies Radix-based components into your code. Compared with Material UI or Ant Design:

* **You own the code.**
* **No library runtime overhead.**
* **Accessible primitives** from Radix.
* **Type-safe variants** through CVA.

Typical components: Button, Toast, DropdownMenu, Tooltip, ThemeToggler, LangToggler, Typography, Brand, RouteLink. Storybook is the component workshop.

### Component rules (Bulletproof React + both articles)

* **Single purpose** per component.
* **Colocate** state, styles, tests, and helpers as close as possible to where they are used.
* **Prefer `children` or slots** to long prop lists.
* **Wrap third-party components** so a library change touches one file.
* **Avoid nested render functions**; extract a separate component.
* **No premature shared library.** Identify repetition first.

```tsx
// Bad: nested render function
function Component() {
  function renderItems() {
    return <ul>...</ul>;
  }
  return <div>{renderItems()}</div>;
}

// Good: extracted component
function Items() {
  return <ul>...</ul>;
}

function Component() {
  return (
    <div>
      <Items />
    </div>
  );
}
```

```tsx
// components/ui/AppLink.tsx
import { Link, type LinkProps } from "@tanstack/react-router";

export function AppLink(props: LinkProps) {
  return <Link {...props} className="underline underline-offset-4" />;
}
```

```css
/* theme.css */
:root {
  --color-primary: #3b82f6;
  --color-secondary: #10b981;
  --color-danger: #ef4444;
  --color-warning: #f59e0b;
  --spacing-unit: 8px;
  --border-radius: 8px;
}
```

```tsx
// components/ui/Button.tsx
type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "small" | "medium" | "large";
  isLoading?: boolean;
};

export function Button({
  variant = "primary",
  size = "medium",
  isLoading = false,
  children,
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <button
      data-variant={variant}
      data-size={size}
      disabled={disabled || isLoading}
      {...rest}
    >
      {isLoading ? "Loading…" : children}
    </button>
  );
}
```

---

## 10. React and TypeScript patterns

### Avoid `React.FC`

The Medium article's reasons: confusing implicit `children`, awkward generics, less clear typing. React.dev uses plain functions. Let TypeScript infer return types.

```tsx
// 1. Function declaration (preferred)
export function StatsCard({ title, value }: { title: string; value: number }) {
  return (
    <div>
      <p>{title}</p>
      <strong>{value}</strong>
    </div>
  );
}

// 2. Typed arrow function, for small components
export const SearchBar = ({ onSearch }: { onSearch: (q: string) => void }) => (
  <input
    onKeyDown={(e) => e.key === "Enter" && onSearch(e.currentTarget.value)}
  />
);

// 3. Generic component
type ListProps<T> = {
  items: T[];
  render: (item: T) => React.ReactNode;
};

export function List<T>({ items, render }: ListProps<T>) {
  return (
    <ul>
      {items.map((item, i) => (
        <li key={i}>{render(item)}</li>
      ))}
    </ul>
  );
}

// 4. Explicit children
export function Card({
  title,
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      {title && <h2>{title}</h2>}
      {children}
    </section>
  );
}
```

Inline prop types, as in examples 1, 2 and 4, suit one-off components.

### `type` and `interface`

Prefer `type` for props, state, API data, unions, and intersections. Use `interface` for extendable public library APIs and declaration merging. **Type names need no `T` prefix** — `User`, `LoginRequest`, `ApiResponse`, not `TUser`.

```ts
type Status = "idle" | "loading" | "success" | "error";
type Point = [number, number];
type UserForm = Omit<User, "id">;
type Stamped = User & { createdAt: Date; updatedAt: Date };

interface Window {
  appVersion: string;
}
```

### Utility types and type tests

```ts
type ValueOf<T> = T[keyof T];

type RecursivePartial<T> = {
  [K in keyof T]?: T[K] extends (infer U)[]
    ? RecursivePartial<U>[]
    : T[K] extends object | undefined
    ? RecursivePartial<T[K]>
    : T[K];
};

type ReplaceFirst<
  S extends string,
  A extends string,
  B extends string
> = S extends `${infer P}${A}${infer R}` ? `${P}${B}${R}` : S;
```

Put type tests in `*.test-d.ts` files; Vitest checks them.

---

## 11. Testing

### Integration-first split (Bulletproof React)

| Layer | Tool | Share |
| --- | --- | --- |
| Unit | Vitest | \~15% |
| Integration | Vitest + Testing Library + MSW | \~70% |
| E2E | Playwright | \~15% |

```mermaid
flowchart TB
  E2E["E2E: Playwright<br/>20–30 critical flows"]
  Integration["Integration: Vitest + RTL + MSW<br/>~70% — the main confidence layer"]
  Unit["Unit: Vitest<br/>shared utils, complex logic"]
  E2E --> Integration --> Unit
```

### Rules

* **Integration tests first:** test feature workflows as a user sees them.
* **Unit tests** for shared utilities and complex logic.
* **E2E tests** for critical journeys only.
* **Test behavior, not implementation.**
* **MSW over `fetch` mocks.**
* **`getByRole` / `getByLabelText` first; `getByTestId` last.**
* **Use `userEvent`, not `fireEvent`.**
* **No component snapshot tests.**
* **Coverage target ≥ 70% statements.**
* **Keep tests and stories beside the code they cover.**

### Vitest configuration

Install `@vitest/coverage-v8` alongside `vitest` and set `coverage.enabled: true` (Vitest defaults `coverage.enabled` to `false`, so without it `pnpm test` will not enforce the 70% threshold).

```ts
// vite.config.ts (test block)
test: {
  environment: "jsdom",
  setupFiles: ["./src/testing/setup.ts"],
  globals: true,
  coverage: {
    enabled: true,
    provider: "v8",
    include: ["src/**/*.{ts,tsx}"],
    exclude: ["src/testing/**", "**/*.stories.tsx", "**/*.test-d.ts"],
    reporter: ["text", "html"],
    thresholds: { statements: 70 },
  },
}
```

> When the `test` block lives in `vite.config.ts`, import `defineConfig` from `vitest/config` (not `vite`) — otherwise `tsc -b` rejects the `test` property. The `loadEnv` import stays on `vite`. If any plugin is loaded via `await import(...)`, the config callback must be `async ({ mode }) => …`.

```ts
// src/testing/setup.ts
import "@testing-library/jest-dom/vitest";
import { afterAll, afterEach, beforeAll } from "vitest";
import { server } from "./mocks/server";

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
```

### Test wrapper (fixed for TanStack Router)

`RouterProvider` renders the matched route from the route tree; it does **not** render arbitrary `children`. For a test helper that renders an arbitrary `ui` component, create a **test root route** whose `component` returns `ui`, then render `<RouterProvider router={router} />` without children.

```tsx
// src/testing/test-utils.tsx
import { render } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";

export function renderWithProviders(
  ui: React.ReactNode,
  { route = "/" }: { route?: string } = {}
) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  const rootRoute = createRootRoute({
    component: () => <>{ui}</>,
  });

  const indexRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/",
  });

  const routeTree = rootRoute.addChildren([indexRoute]);

  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [route] }),
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
```

> **Note:** this helper renders `ui` at the root route. If you need to test a **real route** from your application route tree, create a separate helper that builds a router from the actual `routeTree` and navigates to the target route. Do not pass `ui` as `RouterProvider` children.

### Storybook

> **Optional.** Add Storybook only for shared component libraries.

* **`@storybook/addon-vitest`** runs stories in Chromium through Playwright.
* **`@storybook/addon-a11y`** fails on accessibility violations.

### Playwright

* `pnpm exec playwright test` in CI.
* `--ui` while writing tests.
* **Select by role or label.**
* The DEV boilerplate originally used **Cypress**; this guide standardizes on **Playwright** because Storybook tests already use it. **See [Decisions log](#19-decisions-log).**

```ts
// e2e/login.spec.ts
import { test, expect } from "@playwright/test";

test("user can sign in", async ({ page }) => {
  await page.goto("/auth/login");
  await page.getByLabel("Email").fill("ada@example.com");
  await page.getByLabel("Password").fill("test-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/dashboard/);
});
```

---

## 12. Developer experience and releases

### Commit flow

```mermaid
flowchart LR
  Write["Write code"] --> ESLint["ESLint"]
  ESLint --> Prettier["Prettier"]
  Prettier --> LintStaged["lint-staged<br/>Husky pre-commit"]
  LintStaged --> Commitizen["Commitizen<br/>Conventional Commits"]
  Commitizen --> Devmoji["Devmoji<br/>emoji commit message"]
```

```text
write -> ESLint -> Prettier -> lint-staged -> Commitizen -> Devmoji
                                   ^
                                   Husky runs the git hooks
```

### Tooling

* **ESLint flat config** with separate rules for TypeScript, stories, tests, and Playwright, plus React, hooks, refresh, and TanStack Query plugins.
* **Prettier** handles import sorting and Tailwind class order.
* **Commitizen + Devmoji** for Conventional Commits and emoji commit messages. **Optional** — add them if the team wants structured commits. **Commitlint** is optional in CI to enforce the format. *(Correction: the DEV article uses Commitizen + Devmoji, not Commitlint as the primary tool.)*
* **Husky** for pre-commit and pre-push checks (see [§13 Project standards](#13-project-standards)).
* **DevTools** (Router, Query, Redux DevTools, Vite inspect) are development only.

```tsx
// src/app/devtools.tsx
export const RouterDevtools = import.meta.env.DEV
  ? React.lazy(() =>
      import("@tanstack/react-router-devtools").then((m) => ({
        default: m.TanStackRouterDevtools,
      }))
    )
  : () => null;
```

### Release pipeline (Changesets + GitHub Actions)

> **Changesets is required only for published packages.** Private apps do not need this pipeline.

`release.yml` runs **lint, typecheck, tests, and publish**. It opens a **Release PR** with version and changelog. **Merging that PR publishes to npm and creates a GitHub Release.**

```mermaid
flowchart LR
  PR["PR merged"] --> CI["release.yml<br/>lint, types, tests"]
  CI --> ReleasePR["Release PR<br/>version, changelog"]
  ReleasePR --> Merge["Merge it:<br/>npm + GitHub Release"]
```

### VS Code extensions

**From the Medium article:** ESLint, Prettier, Tailwind CSS IntelliSense, Error Lens, ES7+ React snippets, Auto Import, Path Intellisense, TypeScript Importer, Console Ninja.

> **Note:** "Vitest" and "Pretty TypeScript Errors" are **not** in the Medium article's list. Add them as personal additions if you use them.

### Typical scripts

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "preview": "vite preview",
    "test": "vitest",
    "test:e2e": "playwright test",
    "analyze": "ANALYZE=true pnpm build"
  }
}
```

---

## 13. Project standards

### Husky + lint-staged

```bash
pnpm dlx husky init
echo "pnpm lint-staged" > .husky/pre-commit
echo "pnpm test" > .husky/pre-push
```

```json
// package.json
"lint-staged": {
  "*.{ts,tsx}": ["eslint --fix", "prettier --write"]
}
```

### File naming

| Kind | Convention | Example |
| --- | --- | --- |
| Components | `PascalCase.tsx` | `UserProfile.tsx` |
| Hooks | `useX.ts` | `useDebounce.ts` |
| Services | `xService.ts` | `authService.ts` |
| Utilities | `camelCase.ts` | `formatDate.ts` |
| Types | `*.types.ts` | `auth.types.ts` |
| Constants | `*.constants.ts` | `routes.constants.ts` |
| Tests | `*.test.tsx` | `UserProfile.test.tsx` |
| Stories | `*.stories.tsx` | `UserProfile.stories.tsx` |
| Feature folders | `kebab-case` | `user-management/` |

> **Documented deviation:** Bulletproof React uses **kebab-case for component files** (`user-profile.tsx`). Both original articles use **`PascalCase.tsx`**. This guide keeps `PascalCase.tsx` for components and follows Bulletproof React for the rest. **See [Decisions log](#19-decisions-log).**

### Imports

* Use `@/` aliases instead of long relative paths.
* **Direct imports over barrel files.**
* **Features never import each other.**

---

## 14. Conventions, environment, migration and pitfalls

### Environment

```ts
// src/config/env.ts
export const env = {
  apiUrl: import.meta.env.VITE_API_URL || "http://localhost:4000/api/v1/", // keep the trailing slash
  environment: import.meta.env.VITE_ENVIRONMENT || "development",
  enableAnalytics: import.meta.env.VITE_ENABLE_ANALYTICS === "true",
  maxFileSize: Number(import.meta.env.VITE_MAX_FILE_SIZE || 5242880),
  authMode: (import.meta.env.VITE_AUTH_MODE ?? "cookie") as "cookie" | "bearer",
} as const;
```

List the same variables in `.env.example`. Env files live at the repo root — `.env`, `.env.local`, `.env.<mode>`, `.env.example` (Vite default; no `envDir`).

> **`VITE_AUTH_MODE` defaults to `cookie`.** Set it to `bearer` only when the backend cannot set `HttpOnly` cookies. The two paths never run live at the same time — `ApiService` reads `authMode` once and skips the other path.

> **Note:** The Medium article uses a typed `env.ts` with fallback defaults. **Zod appears in the DEV article for forms**, not for env validation. If you add Zod env validation, label it as an addition.

### Migration phases (Medium article)

1. **Map** shared components, feature code, services, and state.
2. **Create** the new folders.
3. **Move in phases:** shared UI, feature modules, services and utilities, state, then import paths.
4. **Update aliases** in `tsconfig.json` and `vite.config.ts`.
5. **Run tests**, check imports, and confirm the build.

> The "Strangler pattern, start with auth" approach is an optional alternative, not from the articles.

### Pitfalls

* **Over-nesting:** prefer `components/UserRow/` over components inside components. Keep folders flat; add nesting only when a feature grows. **No numeric level limit** — the Medium article says "keep it flat."
* **Mixing concerns:** call a hook such as `useUsers()` instead of `fetch` inside a component.
* **Circular imports:** import each file directly and let `import/no-cycle` catch loops.
* **Barrel files:** avoid `index.ts` barrels; they can hurt tree shaking and create cycles.
* **Globalizing too early:** start local, lift only when needed.

---

## 15. Example: dashboard page

### Data from the Medium article

`totalDocuments`, `pendingApprovals`, `activeUsers`, `completedWorkflows`, plus activity and alerts.

```ts
// features/dashboard/api/dashboardService.ts
import { apiService } from "@/lib/apiService";

export type DashboardStats = {
  totalDocuments: number;
  pendingApprovals: number;
  activeUsers: number;
  completedWorkflows: number;
};

export type Activity = {
  date: string;
  documents: number;
  users: number;
};

export type Alert = {
  id: string;
  type: "info" | "warning" | "error";
  message: string;
  timestamp: string;
};

export const dashboardService = {
  stats: () => apiService.get<DashboardStats>("dashboard/stats"),
  activity: (days = 7) =>
    apiService.get<Activity[]>("dashboard/activity", {
      searchParams: { days },
    }),
  alerts: () => apiService.get<Alert[]>("dashboard/alerts"),
};
```

```ts
// features/dashboard/hooks/useDashboardData.ts
import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "../api/dashboardService";

const MIN = 60_000;

export const statsQuery = {
  queryKey: ["dashboard", "stats"],
  queryFn: dashboardService.stats,
  staleTime: 5 * MIN,
};

export function useDashboardData() {
  const stats = useQuery(statsQuery);
  const activity = useQuery({
    queryKey: ["dashboard", "activity"],
    queryFn: () => dashboardService.activity(),
    staleTime: 5 * MIN,
  });
  const alerts = useQuery({
    queryKey: ["dashboard", "alerts"],
    queryFn: dashboardService.alerts,
    staleTime: MIN,
    refetchInterval: 2 * MIN,
  });

  return { stats, activity, alerts };
}
```

```tsx
// src/routes/app/dashboard.tsx
import { lazy, Suspense } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useDashboardData, statsQuery } from "@/features/dashboard/hooks/useDashboardData";
import { StatsCard } from "@/features/dashboard/components/StatsCard";

const ActivityChart = lazy(() =>
  import("@/features/dashboard/components/ActivityChart").then((m) => ({
    default: m.ActivityChart,
  }))
);

export const Route = createFileRoute("/app/dashboard")({
  loader: ({ context }) => context.queryClient.ensureQueryData(statsQuery),
  component: DashboardPage,
});

function DashboardPage() {
  const { stats, activity, alerts } = useDashboardData();

  if (stats.isLoading) return <Skeleton />;
  if (stats.error) return <p>Could not load the dashboard.</p>;

  return (
    <main>
      <StatsCard title="Documents" value={stats.data!.totalDocuments} />
      <StatsCard title="Pending approvals" value={stats.data!.pendingApprovals} />
      <StatsCard title="Active users" value={stats.data!.activeUsers} />
      <StatsCard title="Completed workflows" value={stats.data!.completedWorkflows} />
      <Suspense fallback={<Skeleton />}>
        <ActivityChart data={activity.data ?? []} />
      </Suspense>
      <AlertsPanel alerts={alerts.data ?? []} />
    </main>
  );
}
```

---

## 16. Security and error handling

**The server must enforce every rule.** Client checks only shape what the user sees.

### Token storage

Scripts injected through XSS can read `localStorage`. Where the backend allows it, use **`HttpOnly`, `Secure`, `SameSite` cookies** and add CSRF protection.

```ts
// Preferred: backend sets HttpOnly, Secure, SameSite cookies
export const api = ky.create({
  prefix: env.apiUrl,
  credentials: "include",
  timeout: 10_000,
});
```

With cookie-based auth (`env.authMode === "cookie"` — the default), `tokenManager` and the `Authorization` header are not needed. `ApiService` reads `authMode` once and skips the bearer path entirely.

> The `localStorage` version in [§7](#7-api-layer-mocking-and-i18n) and [§8](#8-auth-feature-shared-types-and-utilities) is the **fallback** for backends that only issue tokens in the response body (`env.authMode = "bearer"`). **Choose one path and document it** — `VITE_AUTH_MODE` in `.env.example` records it.

### CSRF protection

If you use cookies, add CSRF protection. Common patterns:

* **SameSite=Strict or Lax** for cookies.
* **Double-submit cookie** with a readable (non-`HttpOnly`) `csrf_token` cookie issued before login/refresh and sent in the `X-CSRF-Token` header.
* **Server-side CSRF token** for state-changing requests.

> CSRF is a **guide addition**, not from the three sources.

### XSS

React escapes text by default. Sanitize any HTML you inject.

```tsx
import DOMPurify from "dompurify";

<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html) }} />;
```

> `DOMPurify` is a **guide addition**, not from the three sources. **Trusted Types CSP enforcement** (`require-trusted-types-for 'script'`, a guarded `safeHtml` policy) is in companion §2.6. Educational extension, not mandatory here.

### Permissions: RBAC + PBAC

Use **roles** for broad access and **policies** for rules such as "only the author may delete".

```tsx
// src/lib/authorization.tsx
type Actor = { id: string; role: "admin" | "user" | "manager" };

export const policies = {
  deleteComment: (u: Actor, c: { authorId: string }) =>
    u.role === "admin" || u.id === c.authorId,
};

export function Can({
  allowed,
  children,
}: {
  allowed: boolean;
  children: React.ReactNode;
}) {
  return allowed ? <>{children}</> : null;
}

// Usage
// <Can allowed={policies.deleteComment(user, comment)}>
//   <DeleteButton />
// </Can>
```

**Reminder:** hide or disable a control, **and** enforce the rule on the server.

### Error boundaries and tracking

> **Sentry is optional.** Sentry is one implementation; use your organisation's error tracker. The `<FeatureBoundary>` pattern below is vendor-neutral — swap `Sentry.captureException` for your tracker.

API errors are handled in `ApiService` (messages and 401 refresh). Put **render errors behind a boundary per feature area**, so one failing panel leaves the rest working.

```tsx
// src/app/FeatureBoundary.tsx
import { ErrorBoundary } from "react-error-boundary";
import { QueryErrorResetBoundary } from "@tanstack/react-query";
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  enabled: import.meta.env.PROD,
});

export function FeatureBoundary({ children }: { children: React.ReactNode }) {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <ErrorBoundary
          onReset={reset}
          onError={(error) => Sentry.captureException(error)}
          fallbackRender={({ resetErrorBoundary }) => (
            <button onClick={resetErrorBoundary}>
              Something went wrong. Retry
            </button>
          )}
        >
          {children}
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  );
}
```

Set `throwOnError: true` on queries whose errors should reach the boundary.

```ts
useQuery({
  queryKey: ["dashboard", "stats"],
  queryFn: dashboardService.stats,
  throwOnError: true,
});
```

**Source maps:** keep `sourcemap: "hidden"` in production. **Upload the `.map` files to Sentry; never serve them publicly.**

**Companion cross-reference:** a global `unhandledrejection` listener (for errors React boundaries do not catch) and `resetKeys` recovery are in companion §1.4. Educational extension, not mandatory here.

---

## 17. Deployment

Serve the static build from a CDN such as **Vercel, Netlify, or AWS CloudFront**.

* **SPA fallback to `index.html`** for client-side routes.
* **Environment-specific env files** per environment (root `.env.<mode>` files).
* **Upload source maps to your error tracker.**
* **Do not serve `.map` files publicly.**

```toml
# netlify.toml
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

```json
// vercel.json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

---

## 18. References

### Primary sources

* [Medium — Mastering Modern React Vite Folder Structure](https://sandeshrathnayake.medium.com/mastering-modern-react-vite-folder-structure-a-production-ready-guide-for-scalable-applications-9ad8e233f8b9), including screenshots and reference list.
* [DEV — Building a Production-Ready React Vite TypeScript Boilerplate](https://dev.to/singhamandeep007/building-a-production-ready-react-vite-typescript-boilerplate-architecture-choices-dx-2i7l), including diagrams and videos.

### Architectural reference

* [Bulletproof React](https://github.com/alan2207/bulletproof-react) — [project structure](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md), [security](https://github.com/alan2207/bulletproof-react/blob/master/docs/security.md), [error handling](https://github.com/alan2207/bulletproof-react/blob/master/docs/error-handling.md), [performance](https://github.com/alan2207/bulletproof-react/blob/master/docs/performance.md), [testing](https://github.com/alan2207/bulletproof-react/blob/master/docs/testing.md), [state management](https://github.com/alan2207/bulletproof-react/blob/master/docs/state-management.md), [components and styling](https://github.com/alan2207/bulletproof-react/blob/master/docs/components-and-styling.md), [project standards](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-standards.md), [deployment](https://github.com/alan2207/bulletproof-react/blob/master/docs/deployment.md), [AGENTS.md](https://github.com/alan2207/bulletproof-react/blob/master/AGENTS.md).

### Ecosystem

* React 19 (concurrent rendering, batching, transitions)
* TypeScript 5.7+ (better inference and speed)
* Vite 8 (Rolldown)* TanStack Router, TanStack Query
* Zustand (optional)
* ky 2
* MSW
* Zod
* Shadcn UI + Radix
* Tailwind CSS
* Vitest, Testing Library, Storybook (optional), Playwright
* i18next (optional)
* Sentry (optional)
* Changesets (published packages only), Commitizen, Devmoji, Husky, lint-staged

---

## 19. Decisions log

**Precedence:** This table is the mandatory record for this project. If a PR, review, or the companion document disagrees with a row, this table wins until the row is changed. Companion items are educational unless promoted into a row here.

| Decision | Chosen | Rejected | Reason |
| --- | --- | --- | --- |
| Package manager | **pnpm** | npm | Repo standardised on pnpm; guide's npm examples are notation. |
| `pages/` folder | **No top-level `src/pages/`** — feature-owned `features/<x>/pages/` allowed; compose routes under `src/routes/` | Top-level `pages/` (used by DEV boilerplate) | Bulletproof React does not require `pages/`; route-level composition is closer to its model. Feature-owned pages are fine. |
| Router | **TanStack Router** | React Router Data Mode | Typed params/search/loader/context; guide §5. |
| URL state | **TanStack Router search params + Zod** | `nuqs` | One source of truth for URL state. |
| UI primitives | **shadcn/ui + Radix** | Base UI | Radix accessibility primitives; guide §9. |
| HTTP client | **ky 2** | native `fetch` | Central ApiService with hooks/timeout/retry; guide §7. |
| E2E tool | **Playwright** | Cypress (DEV boilerplate) | Bulletproof React recommends Playwright; Storybook tests already use it. |
| Type alias naming | **Plain names** (`User`, `LoginRequest`) | `T` prefix (DEV author's convention) | Bulletproof React uses plain names. |
| Component file casing | **`PascalCase.tsx`** | kebab-case (Bulletproof React) | Both original articles use `PascalCase.tsx`; keep consistency with them. |
| Zustand stores | **Single store** with `partialize`, **optional** — add only when shared client-only state exists | Three stores (Medium article); Zustand as a default dependency | Local React state is the default; Zustand is a tool, not a baseline. |
| Token storage | **Cookie-first** (`env.authMode = "cookie"` default), `localStorage` bearer fallback | `localStorage` only (Medium + DEV articles) | Bulletproof React warns of XSS token theft. |
| Auth mode | **One `env.authMode` flag** (`cookie` \| `bearer`) — one path live at a time | Dual live paths | Fixes §8/§16 inconsistency; the authMode switch selects exactly one path. |
| Env files | **Root `.env`** (Vite default) | `env/` directory + `envDir` | Simpler; repo already had root `.env.example`. |
| Testing focus | **Integration-first** | Pyramid with unit base (DEV article) | Bulletproof React recommends integration-first. |
| Coverage | **70% statements as CI gate** (`coverage.enabled: true` + `@vitest/coverage-v8`) | Risk-proportionate only | Guide §11; override per-repo via ADR. |
| Barrel files | **Direct imports** | One `index.ts` per feature (Medium article) | Bulletproof React recommends direct imports for tree shaking. |
| Cross-feature imports | **Forbidden** — compose at app layer | Allowed through `index.ts` (Medium article) | Bulletproof React rule. |
| `tokenManager` location | **`src/lib/`** | Inside `features/auth/` | Shared code must never import from features. |
| `api/` folder | **Feature-level `api/`** default | Root `src/api/` (DEV boilerplate) | Bulletproof React default; root `api/` is allowed when many endpoints are shared. |
| `testing/` vs `tests/` | **`src/testing/`** | `src/tests/` | Matches Bulletproof React. |
| `stores/` vs `store/` | **`src/stores/`** | `src/store/` | Matches Bulletproof React. |
| Source maps | **`hidden`** in production | Public source maps | Needed for Sentry upload without public exposure. |
| ky major version | **ky 2** (`prefix`, `baseUrl`) | ky 1 (`prefixUrl`) | ky 2 renames `prefixUrl` to `prefix` and adds `baseUrl`. |
| Terser | **Optional** (`pnpm add -D terser` only when `drop_console` is needed) | Default minifier | esbuild default is fine for most apps. |
| Diagram format | **Mermaid** | Raster screenshots | Portable, diffable, renders on GitHub/GitLab/VS Code; screenshots remain in the linked articles. |

---

## 20. Source provenance

### From the Medium article (Sandesh Rathnayake)

* Problem statement: slow onboarding, hard-to-find files, duplication, hard testing, growing debt.
* Vite rationale and commands.
* Feature rules: self-contained, testable alone, removable, documented with a README.
* Folder structure including `document-workflow`, shared Header/Footer/Sidebar, storage and analytics services, `useRealTimeUpdates`.
* Vite configuration: Terser `drop_console`, chunk warning limit 1000, dev server port 3000 with auto-open.
* Performance strategies: route splitting, vendor chunks, named exports, bundle analyzer, `optimizeDeps`, dynamic imports, environment-based code, `preview` script, `?inline` CSS.
* Rendering habits: state close to use, `children`, lazy initializer, lazy images, Web Vitals.
* `React.FC` reasons: confusing implicit children, awkward generics, less clear typing.
* Type vs interface guidance.
* Migration phases.
* Pitfalls: over-nesting, mixing concerns, circular imports.
* Dashboard example data: `totalDocuments`, `pendingApprovals`, `activeUsers`, `completedWorkflows`, activity, alerts.
* Utility types and `*.test-d.ts`.
* Zustand technique: select single values, computed via `get()`, async actions.
* Store examples: auth, user, app; `partialize`; theme toggle; notifications.
* Auth types and service.
* Shared types, date utilities, email utilities, `useDebounce`, `useLocalStorage`.
* Button component with variant/size/loading; `theme.css` tokens.
* Stack notes: React 19, TypeScript 5.7+.
* VS Code extensions list.
* Path alias alignment between `tsconfig.json` and `vite.config.ts`.

### From the DEV article (Amandeep Singh)

* Layer choices and rationale.
* Barrel-file organization and cross-feature import via `index.ts` *(reversed in this guide — see Decisions log)*.
* `pages/` folder *(not adopted — see Decisions log)*.
* Cypress for E2E *(replaced by Playwright — see Decisions log)*.
* `T` prefix for type aliases *(not adopted — see Decisions log)*.
* Vitest config: jsdom, setup file, type checking, mock reset, V8 coverage with HTML report.
* Test wrapper with theme and real router *(fixed for TanStack Router in §11)*.
* Storybook tests via `@storybook/addon-vitest` and `@storybook/addon-a11y`.
* Cypress scripts and `data-*` selectors *(replaced by Playwright)*.
* MSW setup: starts before React renders, after i18n, sets service worker URL and scope.
* MSW rationale over JSON Server / Express.
* i18n: class wrapper, lazy locale loading with `import.meta.glob`, custom formatters, browser detection cached in `localStorage`, typed keys via `i18next.d.ts`.
* ApiService with ky hooks, timeout, retry, `patch`, `postEmpty`.
* Auth handling in ApiService: Bearer token, 401 refresh, retry once, redirect to login.
* Zustand wrapper order: devtools → subscribeWithSelector → persist; logger via `subscribe` in this guide's snippet.
* Commitizen + Devmoji for commits.
* Changesets + GitHub Actions release flow: `release.yml` → Release PR → merge → npm + GitHub Release.
* DevTools: null component in production, lazy-load in development.
* Shadcn rationale: own code, no runtime overhead, Radix accessibility, CVA variants.
* Components: ThemeToggler, LangToggler, Typography, Brand, RouteLink.
* Dependency test: necessity, quality, size.
* Choices: React Hook Form + Zod, Radash, date-fns.
* Getting started: `npx @singhamandeep/crvb@latest my-app`, Node 24.
* ESLint flat config with separate rules for stories, tests, Cypress.
* Prettier import sorting.
* Diagrams: layer diagram, state split, testing pyramid, commit flow, release flow *(redrawn in this guide as Mermaid)*.
* Screenshots and videos *(linked, not reproduced)*.

### From Bulletproof React

* Feature-based modules and unidirectional imports.
* Direct imports over barrel files.
* Integration-first testing with Vitest + RTL + MSW.
* Playwright for E2E.
* `src/testing/` and `src/stores/` naming.
* Root `api/` option for shared endpoints.
* `noUncheckedIndexedAccess` and strict mode.
* Cookie-first token storage; `localStorage` fallback.
* RBAC + PBAC with `<Can>`.
* Multiple feature-level error boundaries.
* Sentry with source map upload.
* Lint-enforced boundaries with `import/no-restricted-paths` and `import/no-cycle`.
* Rendering habits: colocate state, `children`, lazy initializer, route-level splitting, lazy images, Web Vitals.
* Five state categories (component, application, server cache, form, URL).
* Avoid premature globalization.
* Context rules: low-velocity data only; consider `use-context-selector`.
* Zustand reset in tests via `__mocks__/zustand.ts`.
* Component rules: colocation, no nested render functions, limit props, wrap third-party, no premature shared library.
* Project standards: ESLint, Prettier, Husky pre-commit/pre-push, absolute imports, strict TypeScript.
* Deployment: CDN, SPA fallback, environment-specific env, source maps to Sentry.
* Zero-runtime styling preference.
* No component snapshot tests.
* Coverage target ≥ 70% statements.

### Guide additions (not from the three sources)

* `noImplicitOverride` and `verbatimModuleSyntax` in `tsconfig`.
* `sourcemap: "hidden"` as the production setting.
* CSRF protection notes (including readable `csrf_token` cookie requirement).
* DOMPurify for XSS sanitization.
* `FeatureBoundary` combining `QueryErrorResetBoundary`, `ErrorBoundary`, and Sentry.
* The Mermaid diagrams in this guide (layered view, import direction, state split, request/validation flow, testing split, commit flow, release pipeline).
* The `vite.config.ts` `rolldownOptions` / `codeSplitting` shape for Vite 8.
* The ky 2 hook shapes and the `prefix` migration note.
* The `useRealTimeUpdates` snippet restated from the Medium article's feature list.
* The `vercel.json` and `netlify.toml` deployment snippets.
* The `testing/test-utils.tsx` wrapper restated for TanStack Router.
* The `__mocks__/zustand.ts` pattern restated for Vitest.
* `env.authMode` switch, explicit Cookie vs. Bearer API contract table, and separated `CookieLoginResponse` / `BearerLoginResponse` types.
* Retry ownership note (ky `retry.limit: 0`, TanStack Query owns retries) and `POST` 401 replay body-preservation note.
* 204 No Content handling in cookie-mode `/auth/refresh` (do not `.json()` empty body).
* Dynamic imports for optional Vite plugins + async config callback note.
* `defineConfig` from `vitest/config`, `loadEnv` from `vite`, and explicit `coverage.enabled: true` + `@vitest/coverage-v8`.
* ESLint `except` comment (resolved relative to `from`).

---

## Pre-publish checklist (for the guide author)

This checklist validates **the guide itself** against a fresh project. It is not an application-shipping checklist; use your project's CI for that.

- [ ] Run `pnpm tsc -b` in a fresh Vite project with these examples.
- [ ] Run `pnpm lint` and confirm the ESLint zones block:
  * a cross-feature import,
  * a shared → feature import,
  * a features → routes import.
- [ ] Run `pnpm build` and confirm `dist/stats.html` appears with `pnpm analyze`.
- [ ] Run `pnpm test` with `@vitest/coverage-v8` and `coverage.enabled: true`, and confirm the 70% statement threshold is enforced.
- [ ] Run `pnpm exec playwright test` and confirm the login journey.
- [ ] Confirm Sentry source map upload works with `sourcemap: "hidden"`.
- [ ] Confirm the SPA fallback serves `index.html` for a deep link.
- [ ] Confirm the chosen token storage path (cookie or `localStorage`) is documented in the README and `.env.example` shows `VITE_AUTH_MODE`.
- [ ] Confirm the chosen component file casing (PascalCase or kebab-case) is documented in the README.
- [ ] Confirm the `pages/` decision is documented in the README.
- [ ] Confirm the Playwright-vs-Cypress decision is documented in the README.
- [ ] Confirm the ky major version is pinned and the `prefix` vs `prefixUrl` note matches the installed version.
- [ ] Confirm `renderWithProviders` uses a **test root route** and does not pass `ui` as `RouterProvider` children.
- [ ] Confirm `defineConfig` is imported from `vitest/config` (not `vite`) and `loadEnv` from `vite`.
- [ ] Confirm the Vite config callback is `async` (required for the optional dynamic plugin imports).
- [ ] Confirm `POST /auth/refresh` returns 204 in cookie mode, the `afterResponse` hook does not call `.json()` on it, and an integration test verifies a `POST` request with a body replays cleanly after a `401`.