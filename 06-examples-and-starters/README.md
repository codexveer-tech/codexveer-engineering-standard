# Examples and Starters

This folder provides navigation to demonstrations and reusable code foundations. The canonical React + Vite starter source is kept separately at [starters/react-vite](../starters/react-vite/README.md).

## Current example

- [Codexveer React + Vite starter](../starters/react-vite/README.md): a clean auth/dashboard vertical slice with cookie-first authentication, a bearer fallback, a protected route and colocated tests.

## Architecture authority

[ADR-0002](../03-architecture-decisions/0002-frontend-architecture.md) and its normative Architecture Guide define the frontend implementation. The companion document is educational only.

## Rules

- Keep reusable starter source separate from conceptual examples.
- Examples use synthetic data and identify whether they are illustrative, tested or production-verified.
- Do not infer production readiness from a committed scaffold. The lockfile and all required verification gates must pass.
- Do not embed backend, database or hosting assumptions before those domains are approved.
