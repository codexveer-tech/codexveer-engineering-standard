---
title: Troubleshooting
description: First-response diagnostics for common React + Vite frontend problems.
---

## The app works on the home page but refresh fails on a nested route

The static host may not be configured to serve the SPA entry point for application routes. Confirm the hosting platform's rewrite/fallback configuration. Do not add a catch-all rewrite blindly to an SSR app.

## URL filters and displayed data disagree

Check that parsed URL state is the single canonical state, that query keys include the relevant values, and that stale local state is not shadowing the URL.

## Data appears twice or becomes stale unexpectedly

Look for duplicate fetches, multiple QueryClient instances, a second server-data cache, unstable query keys and missing mutation invalidation.

## TypeScript accepts an invalid API response

TypeScript does not validate network data at runtime. Parse the response with Zod or another runtime schema before using it.

## Works locally but fails in CI

Check Node and package-manager versions, committed lockfile, frozen install, environment variable availability, case-sensitive paths and build-time assumptions.

## Keyboard users cannot operate a control

Prefer semantic HTML and native controls. Verify tab order, focus visibility, keyboard activation and accessible names; do not fix only the automated score.

For wider failure modes, consult the [React + Vite architecture guide](/source/01-cookbooks/frontend/react-vite/Production-Ready%20React%20%2B%20Vite%20%2B%20TypeScript%20Architecture%20Guide.md).
