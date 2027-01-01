# Learning pack: Vite and pnpm

Rules come from [ADR-0002](../../03-architecture-decisions/0002-frontend-architecture.md) and the [architecture guide](../../01-cookbooks/frontend/react-vite/Production-Ready%20React%20%2B%20Vite%20%2B%20TypeScript%20Architecture%20Guide.md). This page only helps you learn them.

**Last verified:** 2027-01-01. **Written for:** Vite 8.4, pnpm 10.34.9, Node.js 22.12 or later for the front end, as pinned in the [starter](../../starters/react-vite/package.json).

## Vite

- **Official documentation:** [Vite guide](https://vite.dev/guide/)
- **Releases and migration:** [Vite migration guide](https://vite.dev/guide/migration)
- **Go deeper:** Section 4 of the [architecture guide](../../01-cookbooks/frontend/react-vite/Production-Ready%20React%20%2B%20Vite%20%2B%20TypeScript%20Architecture%20Guide.md) on configuration and performance.
- **Practitioner article:** Section 4 links the sources behind it.
- **Video:** [Vite in 100 Seconds](https://www.youtube.com/watch?v=KCrXgy8qtjM), Fireship
- **Exercise:** Run the bundle analysis script and name the three largest parts of the build.
- **You are done when:** You can say which part you would split first, and why.
- **Reference:** [Vite configuration](../../starters/react-vite/vite.config.ts)

## pnpm

- **Official documentation:** [Why pnpm](https://pnpm.io/motivation)
- **Releases and migration:** [pnpm releases](https://github.com/pnpm/pnpm/releases)
- **Go deeper:** [The node_modules layout](https://pnpm.io/symlinked-node-modules-structure)
- **Practitioner article:** Not chosen yet.
- **Video:** Not chosen yet.
- **Exercise:** Delete `node_modules`, install with `--frozen-lockfile`, then import a package you never declared.
- **You are done when:** The install matches the lockfile and the undeclared import fails.
- **Reference:** [Package manifest](../../starters/react-vite/package.json)
