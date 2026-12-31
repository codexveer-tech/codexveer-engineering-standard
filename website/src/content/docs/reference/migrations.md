---
title: Migration guides
description: Version-aware upgrade and migration guidance.
---

Migration guides are written only after checking official release notes and testing the target path. Each guide must identify supported source/target versions, breaking changes, automated tooling, manual steps, validation commands and rollback considerations.

## Required migration topics

- Vite major-version upgrade and Node compatibility.
- React major/minor upgrade and compiler/runtime considerations.
- TanStack Router file-based routing and route-generation compatibility.
- Tailwind CSS major-version migration.
- TypeScript compiler and ESLint/tooling upgrades.
- TanStack Query major-version changes.
- PWA/service worker cache invalidation and IndexedDB schema migrations.

## Current rule

Do not treat the version snapshot in a cookbook as a permanent pin. Before a real upgrade, verify current upstream guidance and the project's compatibility matrix. See the [current architecture guide](/source/01-cookbooks/frontend/react-vite/Production-Ready%20React%20%2B%20Vite%20%2B%20TypeScript%20Architecture%20Guide.md).
