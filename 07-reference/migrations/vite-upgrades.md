# Vite Upgrade Guide

**Verification rule:** check the official Vite release notes and supported-version policy immediately before upgrading. This page describes the repeatable process, not a permanent compatibility matrix.

## Upgrade process

1. Record the current Vite, Node, plugin and framework versions.
2. Read the release notes and migration guide for every crossed major version.
3. Check Node.js minimum versions and supported version lines.
4. Check the compatibility of `@vitejs/plugin-react`, test tooling and framework plugins.
5. Upgrade on a dedicated branch and update the package-manager lockfile.
6. Run typecheck, lint, unit/component tests, browser tests and production build.
7. Inspect changed asset paths, environment variable behaviour, proxy rules and deployment output.
8. Test critical routes in the actual preview/hosting environment.
9. Record any required config migration and rollback path.
10. Update the version snapshot and last-verified date in the cookbook.

## Official sources

- [Vite releases](https://vite.dev/releases)
- [Vite migration guide](https://vite.dev/guide/migration)
- [Vite configuration reference](https://vite.dev/config/)
