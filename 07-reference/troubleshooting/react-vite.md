# React + Vite Troubleshooting

## Deep links return 404 after refresh

For a client-rendered SPA, check the static host's history fallback/rewrite to `index.html`. Do not apply SPA fallback rules to an SSR deployment without reviewing its route handling.

## URL state updates but data does not

Check that:
- the selected nuqs adapter matches the router version;
- the parsed URL state updates as expected;
- the TanStack Query key includes every query-relevant value;
- a stale second state source is not used by the view.

## Multiple requests or stale results

Look for duplicate QueryClient instances, unstable keys, duplicate data caches, components fetching the same endpoint independently, and missing mutation invalidation.

## An API response passes TypeScript but fails in production

TypeScript does not validate external JSON. Parse unknown responses at runtime with Zod or another schema library and handle validation failures explicitly.

## Vite builds locally but CI fails

Compare Node and pnpm versions, ensure the lockfile is committed, use frozen installs, check case-sensitive import paths and confirm required environment variables are available at build time.
