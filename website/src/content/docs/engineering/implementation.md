---
title: Implementation
description: The approved baseline implementation path for new React frontends.
---

## Recommended implementation sequence

1. Confirm the product should be a React + Vite SPA.
2. Scaffold strict TypeScript with pnpm.
3. Add the app shell, route tree and shared providers.
4. Create one feature module with a narrow public API.
5. Add URL state where a view should be shareable.
6. Use TanStack Query for remote data and one canonical cache.
7. Add forms and Zod runtime validation.
8. Add accessible UI components and design tokens.
9. Test schema, feature behaviour and one browser journey.
10. Add production quality gates and document the project's exceptions.

Use the [canonical React + Vite starter](/engineering/react-vite-starter/) as the starting point. Read the [complete Masterbook](/engineering/react-vite/) for trade-offs and detailed recipes.
