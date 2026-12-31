# Learning Path — React + Vite Professional Developer

**Audience:** developers with JavaScript/TypeScript and basic React experience.  
**Sequence:** follow the [Codexveer React + Vite master flow](../../01-cookbooks/frontend/react-vite/MASTER-FLOW.md).  
**Source coverage:** use the [source coverage and reuse register](../../01-cookbooks/frontend/react-vite/SOURCE-COVERAGE-AND-REUSE.md).

## Phase A — Foundations

1. Classify the product and justify React + Vite versus Next.js.
2. Review browser lifecycle, JavaScript modules, TypeScript strictness and runtime validation.
3. Scaffold the approved React + Vite baseline with pnpm.
4. Explain Vite 8 development mode, HMR, dependency optimisation and the production Rolldown/Oxc pipeline.
5. Explain React render/commit, state snapshots, keys, effects and cleanup.

**Practice:** inspect the dev server and production build; explain what changes between the two.

## Phase B — Architecture and product UI

6. Build a feature-first module with a Zod schema, API function, TanStack Query hook, page and narrow public index.
7. Design component contracts and accessible composition patterns.
8. Implement React Router Data Mode and nested layouts.
9. Store shareable search/filter/page state in the URL with nuqs.
10. Use React Hook Form and Zod for form state and validation.
11. Explain useTransition, useDeferredValue, useOptimistic, useActionState, Suspense and Error Boundaries at the appropriate use case.

**Practice:** complete [L01 — Feature architecture](../../labs/react-vite/workbench/README.md#lab-01-feature-architecture) and [L04 — Advanced React](../../labs/react-vite/workbench/README.md#lab-04-advanced-react-patterns).

## Phase C — Data, resilience and browser engineering

12. Keep server data in the TanStack Query cache; validate all untrusted API payloads.
13. Handle cancellation, stale responses, mutation errors and explicit retry policy.
14. Build route/widget Error Boundaries and test recovery behaviour.
15. Implement versioned, Zod-validated cross-tab invalidation; close channels and test two real pages.
16. Use browser profiling to diagnose retained listeners, timers, detached DOM and memory growth.
17. Explain IndexedDB transactions, migrations, quota and offline conflict policy.
18. Build an optional PWA only when offline requirements justify a service worker and cache design.

**Practice:** complete [L05–L09](../../labs/react-vite/workbench/README.md#lab-05-error-boundary-recovery).

## Phase D — Quality and delivery

19. Add Vitest and Testing Library tests for contracts and component behaviour.
20. Add MSW tests at the network boundary.
21. Add Playwright tests for critical user journeys and cross-tab behaviour.
22. Review keyboard navigation, screen-reader feedback, semantic HTML and WCAG 2.2 AA.
23. Profile production output, measure Core Web Vitals and record a performance baseline.
24. Verify CI, deployment, cache headers, stale-chunk recovery, observability and rollback.

## Phase E — Capstone and senior interview practice

Extend the [canonical React + Vite starter](../../../../starters/react-vite/README.md) or use the separate [advanced workbench](../../labs/react-vite/workbench/README.md) to build a multi-feature operational workspace.

The capstone must include two feature modules with public entry points, one typed API boundary and runtime-validated response, URL-backed filters or search, a form with validation and visible server errors, loading/empty/error/recovery states, unit/component/MSW/Playwright coverage, an accessible primary journey, a production-build report and one measured optimisation, an architecture decision record and handover notes.

## Assessment

A professional developer can justify the architecture, explain state ownership, show that the browser data boundary is validated, demonstrate keyboard access, diagnose a memory or bundle problem, explain trade-offs in realtime/offline support, test failure recovery and provide a reproducible handover.

## Interview ladder

- **Foundational:** What does Vite do in development versus production? Why is server state different from client state? What is a React key?
- **Intermediate:** How do you prevent stale network responses? When is useDeferredValue preferable to debouncing? What can an Error Boundary catch?
- **Senior:** How would you split a large application without creating a monorepo prematurely? How do you prove a tree-shaking change helped? How do multiple tabs invalidate remote state safely? How do you design offline mutations with conflict recovery?
