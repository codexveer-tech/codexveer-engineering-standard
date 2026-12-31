---
title: API references
description: Browser-facing integration contracts and API boundary guidance.
---

The API contract is defined in [API Architecture](/engineering/api/). The backend side of the auth contract is indexed in the [backend API contract](/source/07-reference/backend-api-contract/). This page documents the frontend's contract with whatever backend a project selects.

## Frontend API boundary

- Put endpoint calls in feature-owned API modules or a deliberately shared HTTP client.
- Use one shared HTTP client behind a typed boundary (the canonical starter uses ky).
- Parse untrusted payloads at runtime with Zod or an equivalent schema.
- Propagate abort signals and handle cancellation.
- Map transport, validation, authentication, authorization and server errors into UI-safe states.
- Keep credentials out of URLs, logs and BroadcastChannel messages.
- Do not treat TypeScript types or hidden buttons as security controls.

## Pagination and filters

Use stable query keys that include canonical URL-backed search, sort, filter and page state. Keep one remote-data cache.

See the [current architecture guide](/source/01-cookbooks/frontend/react-vite/) and [approved frontend standard](/source/00-approved-standards/frontend-standard/).
