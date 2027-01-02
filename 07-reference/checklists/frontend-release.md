# Frontend Release Checklist

## Before merge

- [ ] Scope and acceptance criteria match the implementation.
- [ ] Typecheck and lint pass.
- [ ] Unit/component tests pass.
- [ ] Network boundaries and invalid payloads are tested.
- [ ] Critical Playwright journeys pass.
- [ ] Loading, empty, error, stale and permission-denied states are handled.
- [ ] Keyboard navigation, focus and responsive layouts are reviewed.
- [ ] No secrets or sensitive data are committed.

## Next.js App Router checks

- [ ] Every Client Component call to `useSearchParams()` is rendered within a React `<Suspense>` boundary; confirm the production `next build` passes static prerendering.
- [ ] Every SEO page that consumes query parameters validates the awaited `searchParams` prop server-side with Zod in `page.tsx`.

## Before production

- [ ] Frozen package install and production build pass.
- [ ] The published files contain no `.map` source maps; any needed for error tracking were uploaded privately first.
- [ ] Environment variables and API endpoints are verified.
- [ ] Auth/session and permissions are tested against server behaviour.
- [ ] Redirects, SPA fallback or server rendering rules are verified for the selected hosting model.
- [ ] Performance and accessibility targets are measured.
- [ ] Monitoring, error reporting and support ownership are known.
- [ ] Rollback plan and release notes are ready.
- [ ] Documentation and handover are updated.
