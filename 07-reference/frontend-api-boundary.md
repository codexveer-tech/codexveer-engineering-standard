# Frontend API Boundary Reference

**Scope:** browser-to-server integration only. This document does not select or prescribe a backend framework.

## Contract ownership

- The backend owns authentication, authorization, business rules and durable persistence.
- The frontend owns request lifecycle, runtime response validation, user-facing error mapping and accessible interaction.
- Feature API modules own endpoint-specific calls and schemas.
- Shared HTTP infrastructure owns common headers, cancellation, content parsing and transport errors.

## Request rules

- Use native `fetch` behind a typed boundary.
- Pass `AbortSignal` for requests whose lifecycle belongs to a route or query.
- Avoid credentials and sensitive values in URLs.
- Do not trust browser-provided role, price, tenant or permission values.
- Treat network responses as untrusted input and validate them at runtime.
- Keep error objects useful for diagnostics but safe for display.

## State and caching rules

- Use URL state for shareable search, filters, sorting and pagination.
- Include canonical parsed URL state in TanStack Query keys.
- Keep one canonical remote-data cache.
- Invalidate or update the affected query after mutations.
- Avoid copying server records into Zustand or another store without a documented reason.

## Contract changes

For an API contract change, document compatibility, rollout order, error semantics, pagination, idempotency where applicable, and how old and new clients behave during the transition.
