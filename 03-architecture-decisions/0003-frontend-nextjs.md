# ADR-0003: Next.js Frontend Architecture

- Status: Accepted
- Date: 2027-01-01
- Owner: Codexveer engineering leadership
- Builds on: [ADR-0002 — React + Vite Frontend Architecture](0002-frontend-architecture.md)
- Target framework: **Next.js 16.5.x (Active LTS), App Router**

## Context

ADR-0002 establishes the primary React + Vite frontend baseline. Some products require server rendering, public SEO and metadata, React Server Components, or integrated server capabilities. Next.js is the secondary React framework for those requirements; it is not a replacement for the React + Vite default.

This ADR is a framework-specific delta over ADR-0002. All shared engineering decisions remain in force unless a row below explicitly replaces a framework-specific mechanism. The common authentication and backend API contract is shared with ADR-0002 so the backend is designed once for both frontends.

The repository reference target is **Next.js 16.5.x**. The Next.js support policy lists 16.x as Active LTS and 15.x as Maintenance LTS through **January 31, 2027**. Next.js 16 deprecates the `middleware` file convention in favour of `proxy`; for this target the source file is `src/proxy.ts` and the named export is `proxy`.

## Requirements

- Use the App Router, not the Pages Router, for new Next.js applications.
- Treat this ADR as the Next.js architecture reference until the first real project provides evidence for a project-specific starter.
- Do not create a generic Next.js starter, learning path, troubleshooting guide, migration guide or dedicated website pages in this fast-path change. Those items are deliberately deferred.
- Keep the React + Vite standard in ADR-0002 intact. Next.js is selected only when product requirements justify its server-rendering and integrated-server capabilities.
- The backend contract below is shared with ADR-0002. Do not create framework-specific auth endpoints or response envelopes.

## Options considered

| Option | Benefits | Costs / risks |
|---|---|---|
| Use React + Vite for every product | One frontend baseline and simpler hiring/tooling | Does not meet every server-rendered, metadata-heavy or public SEO requirement cleanly. |
| Make Next.js the default for all React products | Integrated rendering and server capabilities | Adds server/runtime complexity to operational applications that primarily need a client-driven workspace. |
| Keep React + Vite primary and adopt Next.js when requirements justify it | Matches framework to product shape while keeping a common API/auth contract | Requires a small, explicit Next.js decision record and separate implementation conventions. |

## Decision

Keep React + Vite as the default for client-driven authenticated applications. Use Next.js 16.5.x with the App Router when the product needs server-rendered public content, crawlable pages, dynamic metadata, Server Components, or integrated server capabilities.

### ADR-0002 delta — framework-specific replacements

| ADR-0002 decision / mechanism | Next.js replacement |
|---|---|
| Router: TanStack Router | App Router (`src/app/**/page.tsx`, `layout.tsx`, route handlers and supported file conventions). |
| `src/routes/` | `src/app/`. |
| URL state: Router search params + Zod | Server: validate `await searchParams` with Zod in `page.tsx`. Client: `useSearchParams()` with Zod in a Client Component below `<Suspense>`. |
| `src/app/` as providers + router composition | `src/app/layout.tsx` remains a Server Component; `src/app/providers.tsx` is a `"use client"` boundary hosting `QueryClientProvider` and development/test MSW setup. |
| Build configuration: `vite.config.ts` | `next.config.ts`. |
| Build: `vite build` | `next build`. |
| Production source maps: Vite `sourcemap: "hidden"` | `productionBrowserSourceMaps: false` (Next.js default), with source maps uploaded to the error tracker by its Next.js build plugin (for example, `@sentry/nextjs` with `deleteSourcemapsAfterUpload: true`) and then deleted from the served bundle. Never set `productionBrowserSourceMaps: true`; that emits browser maps alongside JavaScript and can serve them publicly. |
| Environment: `VITE_*` via `import.meta.env` | Client: `NEXT_PUBLIC_*` via `process.env`. Server: unprefixed server-only environment variables via `process.env`. |
| Prefetch: TanStack Router `defaultPreload: "intent"` | Next.js `<Link>` automatic prefetch behaviour; use the `prefetch` prop when a route needs different behaviour. |
| ESLint restricted-path zone includes `src/routes/` | ESLint restricted-path zone includes `src/app/`. |

### Next.js component and rendering conventions

- **Repository convention — Server vs Client Components:** use Server Components for the application shell, route composition and SEO pages. Feature UI that uses state, effects, event handlers, browser APIs or `@tanstack/react-query` is a Client Component. Every component that uses those client capabilities must declare `"use client"` at the appropriate module boundary. Keep the client boundary as narrow as practical; do not add it to a server page solely to pass props.
- The Next.js framework default is Server Components; the convention above defines where the repository intentionally opts into Client Components.
- Use `src/app/layout.tsx` for the server-rendered root layout and `src/app/providers.tsx` for client-only providers. Keep the QueryClient lifecycle appropriate to the browser and request; never share a user-scoped QueryClient across server requests.
- Use the Metadata API (`metadata` / `generateMetadata`) for page titles, descriptions, canonical URLs, Open Graph and other route metadata. Keep metadata generation in Server Components or supported server conventions.
- Use parallel, narrowly scoped `<Suspense>` boundaries for independent streamed data sources. Give each boundary a meaningful fallback and avoid one page-wide boundary that hides all useful content.

### Mutations: Server Actions and TanStack Query

Use a hybrid mutation model. Server Actions are appropriate for form-submit mutations that are naturally handled by the server and require server-side validation. TanStack Query mutations are appropriate for interactive client workflows, optimistic updates and client-managed cache transitions. Both may coexist in one application; define the ownership of validation, authorization, cache invalidation and error mapping for each mutation rather than submitting the same action through both paths.

### Server-side data access — two files, one correctness boundary

Keep the two server fetch functions separate. Do not create a single helper that sometimes forwards cookies and sometimes caches the response.

- `src/lib/serverFetch/public.ts` exports `publicServerFetch<T>(url, opts)`: forwards **no cookies**, is cacheable, supports `next: { revalidate }` and tag-based revalidation, and is used for public SEO, marketing and static-page data.
- `src/lib/serverFetch/authed.ts` exports `authedServerFetch<T>(url, opts)`: forwards `await cookies()` for the authenticated server-to-server request and always uses `cache: "no-store"`. It is used for user-specific server-rendered data.
- **Rule: never forward cookies on a cacheable fetch; never cache an authed fetch.** This is a correctness boundary — mixing the two invites cache poisoning or per-user caching.
- The Server Data Access Layer validates the session from `await cookies()` before returning user data. A cookie being present is not sufficient proof of an authenticated or authorized user.

### URL search parameters and static prerendering

- Server Component SEO pages validate `await searchParams` with Zod directly in `page.tsx`. No Suspense boundary is required merely to await the server page prop.
- Client Components that call `useSearchParams()` must be rendered below a React `<Suspense>` boundary. A statically prerendered route without that boundary can fail during `next build`, even if it appears to work in development.
- Prefer the server page's `searchParams` prop when query values are needed to load server data. Use the client hook for client-only URL state.

### Proxy convention and security boundary

For the repository's Next.js 16.5.x target, use `src/proxy.ts` with the named `proxy` export. The minimal function-name convention is `export function proxy() { ... }`; when the implementation needs the incoming request, declare the documented request parameter (for example, `export function proxy(request: NextRequest) { ... }`). Do not introduce a new `middleware.ts` file. On Next.js 15 and earlier, the convention is `middleware.ts`; in Next.js 16 the middleware filename and named export are deprecated and renamed to `proxy.ts` and `proxy`, respectively.

The proxy performs only an optimistic cookie-presence check and UX redirect. It must not import from `src/features/`, call protected APIs as an authorization substitute, or contain feature/business logic.

> SECURITY NOTE — middleware / proxy performs an OPTIMISTIC UX redirect only. It is NEVER the security boundary. Every auth check must be enforced by the backend and, for server-rendered data, by a Server Data Access Layer that validates `await cookies()` before returning user data.

### Caching by page and data type

- Public pages: prefer static rendering when content is build-time stable.
- Public data that changes periodically: opt into ISR / time-based revalidation with `next: { revalidate }` and use tags for deliberate on-demand revalidation.
- User-specific data: `cache: "no-store"` through `authedServerFetch`; never allow per-user responses into a shared cache.
- Do not assume fetches are persistently cached by default. Specify the cache and revalidation behaviour required by each data boundary.

### What does not carry over from the Vite implementation

The following Vite/TanStack Router mechanisms do not transfer as Next.js configuration: router preload configuration and typed loader inference; `rolldownOptions` manual chunks; `optimizeDeps`; `vite-plugin-inspect`; `vite-plugin-checker`; Vite's literal `sourcemap: "hidden"` setting; and Vite-specific `import.meta.env` access.

### Shared decisions reaffirmed from ADR-0002

The following are unchanged unless a future ADR explicitly replaces them: pnpm; feature folders and direct imports; the testing stack and 70% statement coverage with `coverage.enabled: true`; the shared auth endpoint and cookie/bearer contract; the JavaScript-readable CSRF cookie; ky 2 for browser API calls; Zod; React Hook Form; Tailwind; shadcn/ui + Radix; no Zustand in the starter; no barrels; no cross-feature imports; PascalCase component files; no `T` prefix for types; strict TypeScript; and ESLint import boundaries.

## Backend contract (shared with ADR-0002)

The backend is designed once for the React + Vite and Next.js frontends. The following shared contract text is kept in ADR-0002 as well.

### Authentication endpoints and CSRF

| Endpoint | Cookie mode (default) | Bearer mode |
|---|---|---|
| `POST /auth/login` | `{ user }` + HttpOnly cookies | `{ user, accessToken, refreshToken }` |
| `GET /auth/me` | `{ user }` | `{ user }` |
| `POST /auth/refresh` | `204`, rotated cookies | `{ accessToken, refreshToken }` ([ADR-0012](0012-bearer-refresh-token-rotation.md)) |
| `POST /auth/logout` | `204`, cookies cleared | `204`, tokens cleared |

The backend must issue a JavaScript-readable, non-HttpOnly `csrf_token` cookie before the first login and refresh, and rotate it on refresh. The frontend reads it through `document.cookie` and sends `X-CSRF-Token` on state-changing requests. Cookie-mode `/auth/refresh` returns 204; its response body must not be parsed as JSON. Bearer-mode refresh returns the access token in its JSON response.

### Shared API naming, response schemas and environment

- **API response envelopes:** the current Vite starter's `starters/react-vite/src/types/user.types.ts` defines `User`, login request/response and auth-session types. It does **not** currently define `ApiError` or `ApiResponse<T>` under `src/types/`. Do not infer or invent those envelope shapes. Define the canonical error and success envelopes once in the shared OpenAPI contract or shared type package before implementing them; both frontends must consume the same contract.
- **API base URL:** use `VITE_API_URL` for the Vite client, `NEXT_PUBLIC_API_URL` for the Next.js browser client, and server-only `API_URL` for Next.js server-to-server requests. Set these to the same backend base URL for the same deployed environment.
- **Idempotency:** if the project adopts the companion's §5.7 idempotency guidance through an explicit project decision, use the `Idempotency-Key` header consistently in both frontend clients. The educational companion does not make this a default by itself.
- **Schema ownership:** use one OpenAPI specification or one shared type package consumed by Fastify (TypeBox) and both frontends (Zod). Do not let three runtimes describe the same request or response shape three different ways.

### Next.js API access decision

**Hybrid.** Server Components call the API server-to-server (`publicServerFetch` for public SEO data, `authedServerFetch` forwarding cookies for user data); Client Components call the API directly from the browser via ky 2 (`ApiService`). Rationale: matches the public/authed split above and keeps the client ky contract identical to ADR-0002. Backend must therefore accept both server-to-server calls (same-origin, cookie forwarding) and browser calls (CORS with credentials allowed for the frontend origin).

The server-to-server path does not replace the browser API client. Cookie forwarding is limited to the authed server helper; the public helper never forwards cookies. Browser credentialed requests must use an explicit allowed frontend origin, not a wildcard origin.

## Consequences

- The repository now has a clear secondary framework decision without making Next.js the default for every React product.
- A Next.js application can share the same backend auth endpoints, CSRF policy, success/error schema authority and API base environment across the two frontend architectures.
- Public server data can be cached deliberately while authenticated server data is never put into a shared cache.
- Proxy redirects improve navigation UX but do not provide authorization; backend and Server Data Access Layer checks remain mandatory.
- The API envelope types are a recorded gap, not an implied contract. The backend/API design must close that gap once for both frontends.
- A Next.js starter is not justified until a real project pins deployment, cache, auth and rendering requirements.

## Review triggers

Revisit this ADR when a real Next.js project pins a different supported major/minor version, product requirements materially change the rendering or mutation strategy, a security review changes cookie/session handling, or implementation evidence shows that the server data-access split needs revision. Changes to shared API contracts must be reflected in ADR-0002 and this ADR together.

## Official references

- [Next.js support policy](https://nextjs.org/support-policy) — 16.x Active LTS; 15.x Maintenance LTS through January 31, 2027.
- [Next.js 16 upgrade guide](https://nextjs.org/docs/app/guides/upgrading/version-16) — async request APIs and middleware-to-proxy migration.
- [Proxy file convention](https://nextjs.org/docs/app/api-reference/file-conventions/proxy) — filename, named export and limitations.
- [Page file convention](https://nextjs.org/docs/app/api-reference/file-conventions/page) — asynchronous `searchParams` prop.
- [useSearchParams](https://nextjs.org/docs/app/api-reference/functions/use-search-params) — Suspense behaviour during prerendering.
- [Server fetch](https://nextjs.org/docs/app/api-reference/functions/fetch) — cache, revalidation and tags.
- [Production browser source maps](https://nextjs.org/docs/app/api-reference/config/next-config-js/productionBrowserSourceMaps) — production source maps are disabled unless opted in.

## Changelog

- 2027-01-01: Accepted the Next.js 16.5.x App Router delta and shared backend contract.
