# Delivery and Operations

Frontend delivery requires reproducible builds and safe releases.

- Pin Node and pnpm versions; commit the lockfile.
- Use frozen installs in CI.
- Run format, lint, typecheck, tests and build gates.
- Use preview deployments for review.
- Configure SPA history fallback for client-side routing.
- Cache content-hashed assets immutably; avoid long caching of HTML entry points.
- Design open-tab update behavior and stale-chunk recovery.
- Keep API changes backward compatible during rolling deployments.
- Document rollback and recovery.
- Choose hosting in the separate DevOps/hosting standard, not this cookbook.
