---
title: Architecture
description: Product-first architecture principles and frontend boundaries.
---

Architecture starts with product shape, users, data sensitivity, rendering requirements, delivery constraints and team ownership.

The current frontend baseline favours feature-first modules with explicit public boundaries. FSD-style organisation is used where it improves ownership; Clean Architecture is applied selectively inside complex features.

## Core rules

- High cohesion and low coupling.
- One canonical owner for each state category.
- Explicit API and runtime validation boundaries.
- No cross-feature imports from private implementation paths.
- Avoid empty layers, premature micro-frontends and unnecessary packages.
- Start with one application repository unless real sharing justifies a workspace.

Read the [folder architecture guide](/source/01-cookbooks/frontend/react-vite/02-project-architecture/folder-architecture/) and [architecture decisions](/source/03-architecture-decisions/).
