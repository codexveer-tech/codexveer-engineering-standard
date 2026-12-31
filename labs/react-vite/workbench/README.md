# Codexveer React + Vite Advanced Workbench

A separate runnable learning application using the same pinned baseline package versions and lockfile as the canonical starter. It keeps specialised dependencies out of the starter.

## Run and verify

~~~bash
pnpm install --frozen-lockfile
pnpm dev
pnpm typecheck
pnpm lint
pnpm test:run
pnpm build
pnpm preview
~~~

For the real browser cross-tab check:

~~~bash
pnpm exec playwright install chromium
pnpm test:e2e
~~~

## Lab index

### L01 — Feature architecture

**Route:** /

Trace the Projects feature from page → query hook → API function → Zod schema → accessible table. The demo API uses a local payload so no backend is needed. The response is still parsed at runtime and remote data remains in TanStack Query.

**Code:** src/features/projects/  
**Expected result:** projects render with loading/error/success handling; tests reject invalid status values.  
**Exercise:** add a validated detail field and a test without widening the feature's public contract unnecessarily.

### L02 — Vite 8 build pipeline and L03 — Tree shaking

**Route:** /reports

The route is lazy-loaded by React Router Data Mode; the report widget is another dynamic import. One formatter export is used while another is deliberately unused.

**Code:** src/app/router.tsx and src/features/bundle/  
**Expected result:** production output includes a deferred report chunk. Compare sizes before and after moving the route into the initial graph.  
**Exercise:** introduce one side-effectful module in a controlled branch and explain the impact. Do not infer behaviour from named/default export syntax alone.

### L04 — Advanced React patterns

**Route:** /react

Observe deferred filtering, a transition and optimistic form submission. This demonstrates scheduling and temporary UI state; it is not a mandate to use these APIs for every input or mutation.

**Exercise:** make filtering computationally expensive, compare responsiveness and explain why useDeferredValue is not a network debounce.

### L05 — Error Boundary recovery

**Route:** /errors

Trigger a render-time failure inside a feature boundary. The app shell remains available and the fallback offers recovery.

**Exercise:** test a route-level boundary separately. Add explicit handling for query failures and event-handler failures; they are not caught by the Error Boundary.

### L06 — Cross-tab coordination

**Route:** /tabs

A single channel is owned by the feature hook. Zod validates the protocol version, source and message ID. Duplicates are ignored in a bounded set, a query key is invalidated and the channel is closed on unmount.

**Expected result:** two tabs on the same origin display an update in the receiving tab.  
**Automated test:** e2e/cross-tab.spec.ts creates two pages in one BrowserContext. Separate contexts are isolated and should not be used for this test.  
**Exercise:** add another event type with its own action. Never add tokens or private records to the protocol.

### L07 — Memory leak clinic

**Route:** /memory

Mount and unmount the intentionally leaky resize listener, repeat the journey, then compare with the correctly cleaned-up listener using Chrome DevTools Memory. The leaky component is deliberately wrong and must not enter a product.

**Exercise:** use a ResizeObserver, disconnect it on cleanup and compare retained objects.

### L08 — IndexedDB and offline data

**Route:** /offline

The local repository stores drafts in an IndexedDB object store with a versioned database and an index. It does not create a second remote-data cache.

**Exercise:** introduce a schema upgrade and migration. For a production outbox, define idempotency, expiry, retry and conflict handling before persisting commands.

### L09 — Workbox and PWA

**Route:** /offline

The base workbench contains a deliberately small shell worker in public/sw.js. It caches the root navigation and same-origin static build assets only; it does not cache API responses or mutations.

For a production app, use the [optional Workbox integration extension](OPTIONAL-WORKBOX.md), after verifying package compatibility. Test a production build and preview; a development-server success is not proof of service-worker behaviour.

**Exercise:** test offline reload, update activation, stale chunks, logout cleanup and the absence of private data in Cache Storage.

## Architecture and safety rules

- The canonical starter is not modified.
- The lab has a separate lockfile and pinned versions.
- TanStack Query remains the single remote-data cache.
- IndexedDB is for deliberate local persistence, not an automatic copy of every API response.
- Cross-tab messages are untrusted invalidation hints; server authorisation remains authoritative.
- The intentionally leaky component is a teaching fixture only.
- The service worker caches the app shell and static build assets only.
- Optional packages must not silently become starter defaults.

## Interview prompts

1. Why validate an API response at runtime when TypeScript already describes the data?
2. What is the difference between dependency optimisation and production tree shaking?
3. Why does a lazy route not guarantee every dependency becomes its own small chunk?
4. What does useDeferredValue change, and what does it not change?
5. Which failures does an Error Boundary catch?
6. Why are BroadcastChannel messages not authorization decisions?
7. How would you prove a listener leak exists?
8. Why should an IndexedDB transaction be short?
9. Why is generic caching of authenticated API responses dangerous?


## Masterbook chapter links

- [Vite 8 internals — Chapter 5](../../../../01-cookbooks/frontend/react-vite/MASTERBOOK.md#56-vite-8-under-the-hood-development-and-production-are-different-jobs)
- [Feature architecture — Chapter 7](../../../../01-cookbooks/frontend/react-vite/MASTERBOOK.md#79-build-a-feature-from-the-route-down-codexveers-reference-walkthrough)
- [Advanced React — Chapter 8](../../../../01-cookbooks/frontend/react-vite/MASTERBOOK.md#87-advanced-react-identity-snapshots-effects-and-composition)
- [Cross-tab protocol — Chapter 10](../../../../01-cookbooks/frontend/react-vite/MASTERBOOK.md#106-production-grade-cross-tab-message-contract)
- [Tree shaking and memory — Chapter 12](../../../../01-cookbooks/frontend/react-vite/MASTERBOOK.md#128-tree-shaking-understand-the-module-graph)
- [Error Boundaries — Chapter 14](../../../../01-cookbooks/frontend/react-vite/MASTERBOOK.md#142-error-boundaries-and-recovery)
- [IndexedDB and PWA — Chapter 22](../../../../01-cookbooks/frontend/react-vite/MASTERBOOK.md#221-indexeddb-structured-durable-browser-side-data)
