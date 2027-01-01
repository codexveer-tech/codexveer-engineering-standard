# Repository Scripts

Scripts support documentation validation and website content generation.

| Script | Purpose |
|---|---|
| [`check-links.mjs`](check-links.mjs) | Validate relative Markdown/MDX links and known website routes |
| [`sync-website-content.mjs`](sync-website-content.mjs) | Generate a read-only source library in the Starlight site from canonical root content |
| [`verify.mjs`](verify.mjs) | Run every CI gate locally, in parallel; also tells CI which areas changed |

Run from the repository root:

```bash
node scripts/verify.mjs             # everything
node scripts/verify.mjs --changed   # only what differs from origin/main
node scripts/check-links.mjs
node scripts/sync-website-content.mjs
```

Do not edit generated website source mirrors. Update canonical root content and rerun the sync script.

## New project

`node scripts/new-project.mjs` creates a project from the starters by asking questions. See [Start a new project](../docs/start-a-new-project.md).
