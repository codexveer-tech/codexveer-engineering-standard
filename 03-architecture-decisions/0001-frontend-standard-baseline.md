Status: Superseded by ADR-0002
# ADR-0001: Codexveer Frontend Standard Baseline

- **Status:** Accepted
- **Date:** 2026-12-30
- **Owner:** Codexveer engineering leadership

## Context

Codexveer needs repeatable frontend defaults for internal applications and client projects while keeping technology choices adaptable to product requirements. The standard must also teach developers and interns the reasoning behind those choices.

## Decision

Adopt React + Vite as the primary frontend baseline and Next.js as the secondary React framework when SSR, public SEO or server framework capabilities justify it.

Use strict TypeScript, pnpm, feature-first architecture with FSD-style public boundaries and selective Clean Architecture, React Router Data Mode, nuqs for substantial URL state, TanStack Query, native React state first with Zustand when necessary, React Hook Form + Zod, Tailwind + shadcn/ui with Base UI, Vitest/Testing Library/MSW/Playwright, WCAG 2.2 AA, and Storybook for shared/complex UI systems.

Use a single repository by default; adopt pnpm workspaces and Turborepo when shared apps/packages and coordinated task pipelines justify them. Keep backend, database and hosting standards separate.

## Consequences

Defaults reduce decision overhead, but optional tools are not mandatory dependencies. The cookbook must teach alternatives, trade-offs and implementation. Exact versions are reviewed separately and are not permanently fixed by this ADR.

## Revisit when

Major ecosystem changes, evidence from multiple projects, significant team growth, or a default proving costly or unsuitable.
