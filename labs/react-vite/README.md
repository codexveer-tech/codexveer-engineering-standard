# Codexveer React + Vite Laboratories

[Advanced workbench](workbench/README.md) is a separate runnable React + Vite application. It follows the same pinned baseline package versions as the canonical starter while keeping specialised tools out of that starter.

It contains:
- L01 feature-first architecture and runtime validation.
- L02–L03 Vite 8 build inspection, lazy loading and tree shaking.
- L04 modern React state scheduling and optimistic UI.
- L05 Error Boundary isolation and recovery.
- L06 versioned BroadcastChannel messaging and real two-page Playwright verification.
- L07 intentional memory leak versus cleanup.
- L08 native IndexedDB drafts and schema ownership.
- L09 a minimal offline app-shell worker and optional Workbox extension notes.

Optional package extensions are documented separately: [Workbox/PWA and Dexie](workbench/OPTIONAL-WORKBOX.md). Neither is added to the canonical starter.

~~~bash
pnpm --dir workbench install --frozen-lockfile
pnpm --dir workbench typecheck
pnpm --dir workbench lint
pnpm --dir workbench test:run
pnpm --dir workbench build
pnpm --dir workbench test:e2e
~~~
