# Documentation and Information Architecture

The documentation experience follows the user's four journeys:

- **Explore:** what Codexveer builds, product capabilities, system overviews and visual workflows.
- **Learn:** progressive learning paths, concepts, examples, tutorials and exercises.
- **Engineering:** approved standards, architecture, implementation and trade-offs.
- **Reference:** API contracts, checklists, troubleshooting and migration guides.

The canonical engineering content remains in the top-level standards, cookbooks, ADRs, blueprints, learning and reference directories. The Astro + Starlight website presents this content for different audiences and generates a source-library mirror at build time.

## Local tooling

- Check repository-relative Markdown links: `node scripts/check-links.mjs`.
- Sync canonical Markdown into the site: `node scripts/sync-website-content.mjs`.
- Build the website: `cd website && pnpm install && pnpm build`.

See [the repository map](repository-map.md), [project context](../PROJECT_CONTEXT.md), and [roadmap](../ROADMAP.md).
