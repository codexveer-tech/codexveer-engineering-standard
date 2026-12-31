# React + Vite optional learning laboratories

<sup>Superseded / legacy learning artifact — isolated exercise only, not the canonical starter or a current architecture example. Its historical dependencies and implementation patterns must not be copied as project defaults.</sup>

The advanced workbench is a separate runnable exercise application. Its package manifest and lockfile belong to that isolated lab; do not assume they match the current canonical starter or treat its implementation choices as approved defaults.

For all current React + Vite implementation, follow [ADR-0002](../../03-architecture-decisions/0002-frontend-architecture.md) and the [normative Architecture Guide](../../01-cookbooks/frontend/react-vite/Production-Ready%20React%20%2B%20Vite%20%2B%20TypeScript%20Architecture%20Guide.md). The companion guide is educational only. The exercises below illustrate optional browser/runtime capabilities and are not requirements for product applications.

- L01 feature-oriented code and runtime validation.
- L02–L03 build inspection, lazy loading and tree shaking.
- L04 React scheduling and optimistic UI.
- L05 error isolation and recovery.
- L06 cross-tab messaging.
- L07 memory leak diagnosis.
- L08 IndexedDB and offline data.
- L09 service worker and PWA concepts.

Optional package notes live in [OPTIONAL-WORKBOX.md](workbench/OPTIONAL-WORKBOX.md). None of these optional capabilities is included in the canonical starter by default.

Use the workbench only as a learning exercise. Verify package compatibility, security and product requirements independently before adapting any code.
