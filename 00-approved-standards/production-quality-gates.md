# Production Quality Gates

Requirements are risk-proportionate. Higher-risk, regulated or safety-critical products may require additional controls.

## Required baseline

- Strict TypeScript check and reproducible dependency installation.
- Committed lockfile and pinned runtime/package manager.
- Format, lint, typecheck, tests and production build.
- Explicit loading, empty, error, success and relevant stale/offline states.
- Semantic HTML, accessible names, keyboard operation and visible focus.
- Form errors connected to fields and announced appropriately.
- Runtime validation at untrusted data boundaries.
- Security review of authentication assumptions, browser storage, XSS, CSRF and secrets.
- No secrets in source or browser bundles; Vite-exposed variables are public.
- Deployment recovery/rollback plan and documented known limitations.

## Suggested CI pipeline

    Checkout
      -> Install (frozen lockfile)
      -> Format check
      -> Lint
      -> Typecheck
      -> Unit/component tests
      -> Build
      -> Critical E2E checks
      -> Dependency/security checks
      -> Preview / release approval

## Accessibility

Target WCAG 2.2 AA unless product, procurement or legal requirements specify stronger controls. Combine axe and Lighthouse with keyboard-only use, zoom/reflow inspection and representative screen-reader testing. A Lighthouse score is not a conformance certificate.

## Performance

Use field data when available and test representative devices/networks. Track Core Web Vitals at the 75th percentile: LCP <= 2.5 s, INP <= 200 ms and CLS <= 0.1 are good thresholds. Profile before adding memoisation or complexity.

## Security

The frontend is not a security authority. The backend enforces authentication, authorisation and business rules. Never put secrets in VITE_* variables.
