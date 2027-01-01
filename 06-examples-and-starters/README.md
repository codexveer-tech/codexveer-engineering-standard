# Examples and Starters

This folder provides navigation to demonstrations and reusable code foundations. Starter source is kept separately under `starters/`.

## Current starters

- [Codexveer React + Vite starter](../starters/react-vite/README.md): a clean auth/dashboard vertical slice with cookie-first authentication, a bearer fallback, a protected route and colocated tests.
- [Codexveer Node + Fastify starter](../starters/node-fastify/README.md): cookie-default/bearer-fallback auth, CSRF, allowlisted CORS, a generated OpenAPI file and a tasks slice, persisted in PostgreSQL 18 through Drizzle. It is also the reference implementation for the database domain.

A Next.js starter is deferred under [ADR-0003](../03-architecture-decisions/0003-frontend-nextjs.md).

## Architecture authority

[ADR-0002](../03-architecture-decisions/0002-frontend-architecture.md) and its normative Architecture Guide define the frontend implementation. [ADR-0005](../03-architecture-decisions/0005-backend-architecture.md) governs the backend starter and [ADR-0006](../03-architecture-decisions/0006-database-default-postgresql.md) its persistence. Companion documents are educational only.

## Rules

- Keep reusable starter source separate from conceptual examples.
- Examples use synthetic data and identify whether they are illustrative, tested or production-verified.
- Do not infer production readiness from a committed scaffold. The lockfile and all required verification gates must pass.
- Do not embed identity or hosting assumptions before those domains are approved.
