# Complete source bundle and continuity guide

This repository is the public home for Codexveer's approved engineering standards and learning material. The complete v0.2.0 source snapshot includes the 15 cookbook parts, full and original masterbook editions, nine approved diagrams, canonical React + Vite starter and Astro Starlight documentation site.

The working source is organised directly in the repository. If using the downloadable source archive, extract it into a clean working directory and read the continuity documents before editing.

## Start here

1. README.md
2. PROJECT_CONTEXT.md
3. AI-HANDOFF.md
4. ROADMAP.md
5. 00-approved-standards/frontend-standard.md
6. 01-cookbooks/frontend/react-vite/README.md
7. 01-cookbooks/frontend/react-vite/MASTERBOOK.md
8. starters/react-vite/README.md
9. website/README.md

## Workspace commands

Use Node.js 26.13.0 and pnpm 12.31.0.

    pnpm install
    pnpm check:links
    pnpm docs:check-sync
    pnpm starter:check
    pnpm docs:build

For browser tests, install Playwright Chromium and run pnpm starter:e2e.

## Continuity and authority

Owner-approved choices are recorded in PROJECT_CONTEXT.md and 00-approved-standards. The approved standard wins when generic cookbook text or an old example differs. Material changes require an ADR. The roadmap tracks progress and acceptance evidence. No prior chat is required.
