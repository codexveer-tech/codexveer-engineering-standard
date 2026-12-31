# Optional React + Vite Advanced Workbench

<sup>Superseded / legacy learning artifact — isolated exercise only, not the canonical starter or a current architecture example. Its historical dependencies and implementation patterns must not be copied as project defaults.</sup>

This isolated exercise application demonstrates browser/runtime topics that are not enabled by default in product starters. Its own package manifest and lockfile are not the canonical starter's dependency contract.

For current React + Vite architecture and implementation rules, follow [ADR-0002](../../../03-architecture-decisions/0002-frontend-architecture.md) and the [normative Architecture Guide](../../../01-cookbooks/frontend/react-vite/Production-Ready%20React%20%2B%20Vite%20%2B%20TypeScript%20Architecture%20Guide.md). The companion guide provides educational breadth only.

## Run and verify this isolated lab

```bash
pnpm install --frozen-lockfile
pnpm dev
pnpm typecheck
pnpm lint
pnpm test:run
pnpm build
pnpm preview
```

For the optional two-page browser exercise:

```bash
pnpm exec playwright install chromium
pnpm test:e2e
```

## Learning modules

- **Projects:** a feature exercise that demonstrates runtime payload validation.
- **Build pipeline:** lazy loading, chunk inspection and tree shaking.
- **React patterns:** deferred rendering and optimistic UI as measured techniques, not universal requirements.
- **Error recovery:** subtree isolation and explicit recovery.
- **Cross-tab coordination:** message validation and duplicate handling.
- **Memory:** comparing a deliberately leaking fixture with cleanup.
- **Offline storage:** an isolated IndexedDB draft exercise.
- **Service worker:** a small app-shell caching exercise.

These modules are isolated exercises. They do not amend the starter, do not create new project defaults and must not be copied without a product requirement and review.
