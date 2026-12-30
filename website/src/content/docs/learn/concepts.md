---
title: Concepts
description: Core mental models behind maintainable frontend applications.
---

A learner should be able to explain these concepts before selecting tools:

- **Rendering model:** client-rendered SPA, server rendering, static rendering and hybrid approaches.
- **State ownership:** URL state, remote/server state, transient UI state, form state and durable offline state.
- **Feature boundaries:** business capability ownership, public APIs and dependency direction.
- **Runtime validation:** TypeScript checks source code; schemas validate untrusted runtime values.
- **Caching:** cache identity, stale data, invalidation, optimistic updates and cancellation.
- **Accessibility:** semantic HTML, focus, keyboard interaction, announcements and assistive technology.
- **Reliability:** loading, empty, error, stale, retry, offline and permission-denied states.
- **Testing pyramid:** unit, component, integration and browser-level verification.
- **Delivery pipeline:** repeatable install, typecheck, lint, tests, build, review and release.

The [React + Vite Masterbook](/engineering/react-vite/) develops these mental models with examples and trade-offs.
