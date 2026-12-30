---
title: Canonical React + Vite starter
description: The reusable Codexveer frontend scaffold and the assumptions it makes.
---

The canonical starter is a small application scaffold intended to make the approved frontend standard easy to apply.

It includes strict TypeScript, Vite, React Router Data Mode, nuqs, TanStack Query, React Hook Form, Zod, Tailwind CSS, Base UI foundations, Lucide, Vitest, Testing Library, MSW and Playwright.

[Open the starter source in GitHub](https://github.com/codexveer-tech/codexveer-engineering-standard/tree/main/starters/react-vite).

## Important boundary

The starter uses an in-memory demo adapter so it can run without selecting a backend. Replace that adapter with the project's approved API contract. No backend framework, database, authentication provider or hosting vendor is implied by this frontend starter.

Before client use, install dependencies, generate and commit the pnpm lockfile, run all checks, and adapt security, permissions, accessibility and API integration to the real product.
