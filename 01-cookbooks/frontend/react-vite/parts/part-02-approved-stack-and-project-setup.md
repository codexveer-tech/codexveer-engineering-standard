---
title: Part II — Approved Stack and Project Setup
description: Codexveer React + Vite cookbook — approved stack and project setup.
---

# Part II — A modern, free-first stack {#part-ii}

# 4. Recommended baseline stack {#ch-04}

This is the recommended baseline for a conventional logged-in React product. It is intentionally smaller than the ecosystem.

| Concern | Codexveer default | Why | Alternative trigger |
|---|---|---|---|
| UI/runtime | React 19.3 | Composable interactive UI | A different rendering/runtime model better fits the product |
| Language | TypeScript strict | Safer refactoring and explicit contracts | JavaScript only for disposable prototypes, never production by default |
| Build | Vite 8.4 line | Fast development/build and a direct SPA baseline | SSR/framework capabilities: evaluate Next.js |
| Runtime | Node 26 Active LTS line | Supported runtime with a clear upgrade path | Platform constraint documented in the project |
| Package manager | pnpm 10.x | Workspace support and reproducible installs | Client mandate with documented exception |
| Routing | React Router 8 Data Mode | Route lifecycle, loaders/actions, nested layouts | Use Next.js native routing in Next.js apps |
| URL state | nuqs 2.x first | Typed parsers and shareable URL state | Native router params for simple isolated cases |
| Server data | TanStack Query 5 | One cache for fetch lifecycle, mutations and invalidation | GraphQL-first app may justify Apollo/Relay; Redux-centred app may use RTK Query |
| Local UI state | React state/reducer | Smallest appropriate owner | Shared client-only state: Zustand |
| Forms | React Hook Form + Zod 4 | Form lifecycle and runtime schema validation | TanStack Form for a demonstrated complex typed-form need |
| Styling | Tailwind CSS 4 | Consistent utility and token workflow | CSS Modules for a small or existing CSS architecture |
| UI primitives | shadcn/ui + Base UI | Copy-owned composable components with accessible primitives | Existing Radix systems remain supported; complete suite only if justified |
| Icons | Lucide | Consistent icon family | Existing product/brand icon system |
| Tests | Vitest 5 + Testing Library + MSW | Fast unit/component/network feedback | Keep tool count low; use the full baseline for production apps |
| Browser tests | Playwright | Real browser workflows and traces | Existing team standard with clear equivalent coverage |
| Quality | ESLint + Prettier | Consistent lint and format gate | Biome only after an explicit team decision |
| Accessibility | axe + Lighthouse + manual testing | Layered verification against WCAG 2.2 AA | Never rely on automated scores alone |
| UI workshop | Storybook | Shared component catalogue and reproducible states | Skip for small apps without reusable component-system needs |
| Dependency automation | Renovate or Dependabot | Reviewable updates | Central platform manages updates |
| CI | GitHub Actions | Accessible default CI entry point | Client/company CI platform mandate |

## 4.1 Version snapshot — 30 December 2026

| Project | Verified line/snapshot at 30 December 2026 | Practical note |
|---|---|---|
| React | 19.3 | Stable View Transitions and Fragment Refs are available in this line |
| Vite | 8.4.x | Follow Vite's supported-version policy before pinning |
| React Router | 8.5.5 | Codexveer uses Data Mode for Vite SPAs |
| Vitest | 5.1.2 | Use a compatible Vite config and environment |
| TypeScript | 7.1.2 | Latest compiler line in this edition; type-aware linting needs a compatibility check. The starter uses TS 6.0.2 for the stable typescript-eslint path; evaluate TS 7.1 through the [experimental native-backend guide](https://typescript-eslint.io/blog/native-typescript-backends/) before adopting it. |
| Node.js | 26.13 LTS | Active LTS; pin the same major locally and in CI |
| pnpm | 10.34.9 | Pin the package-manager version and commit lockfile |
| Tailwind CSS | 4.3.x | Use the official Vite plugin |
| shadcn/ui | Base UI default | Radix remains supported; avoid unnecessary migrations |
| Base UI | 1.6.x line | Unstyled accessible primitives |
| Zod | 4.6.x | Validate untrusted values at runtime |
| TanStack Query | 5.108.x line | Server-state cache, not a universal global UI store |
| nuqs | 2.x | Use the React Router v8 adapter for React Router 8 |
| Astro | 7.5.x | Documentation-site runtime, separate from React app runtime |
| Astro Starlight | 0.43.x | Documentation theme with full-text local search |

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
