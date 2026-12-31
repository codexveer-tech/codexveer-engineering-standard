# Next.js 16 Frontend Reference

Use this reference when product requirements justify server-rendered public pages, SEO metadata, React Server Components or integrated server capabilities. React + Vite remains the default for client-driven authenticated applications.

## Source of truth

- **[ADR-0003 — Next.js Frontend Architecture](../../../03-architecture-decisions/0003-frontend-nextjs.md)** is the accepted, normative Next.js decision record. It targets **Next.js 16.5.x (Active LTS)** and the App Router.
- **[ADR-0002 — React + Vite Frontend Architecture](../../../03-architecture-decisions/0002-frontend-architecture.md)** remains the authority for shared frontend decisions, the existing Vite starter and the common backend authentication/API contract.
- **[Runtime and Distributed Front-End Engineering Practices](../react-vite/Runtime%20and%20Distributed%20Front-End%20Engineering%20Practices.md)** is a shared educational companion, not an implementation mandate. Its practices become defaults only when an ADR or project decision adopts them.

Do not duplicate stack rules here. Where Next.js uses a different framework mechanism, follow ADR-0003; otherwise retain ADR-0002's shared standards.

## Environment variables

| Runtime | Variable convention | Example |
|---|---|---|
| Vite browser client | `VITE_*` exposed through `import.meta.env` | `VITE_API_URL` |
| Next.js browser client | `NEXT_PUBLIC_*` exposed through `process.env` | `NEXT_PUBLIC_API_URL` |
| Next.js server runtime | Unprefixed server-only variables through `process.env` | `API_URL` |

For a given deployment, set the Vite and Next.js API variables to the same backend base URL. Never put a private server secret behind `NEXT_PUBLIC_`; Next.js exposes that prefix to browser bundles.

## Implementation boundary

ADR-0003 records the App Router delta, Server/Client Component convention, public versus authenticated server fetch split, `useSearchParams()` Suspense requirement, `src/proxy.ts` UX-only redirect convention, caching, metadata, streaming, source maps and the shared hybrid API decision. Read it before creating or changing a Next.js application.

This is an architecture reference, not a starter. Defer a Next.js starter, learning path, troubleshooting guide, migration guide and dedicated website pages until a real project pins its deployment, authentication and rendering constraints.
