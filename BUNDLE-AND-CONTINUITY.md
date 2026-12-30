# Source bundle and continuity

The authoritative source is the current GitHub `main` branch, not an old ZIP archive.

## Reconstruct the project

```bash
git clone https://github.com/codexveer-tech/codexveer-engineering-standard.git
cd codexveer-engineering-standard
```

The repository is documentation-first at this stage. Frontend standards and the complete Masterbook are published source material. The canonical runnable starter and public docs portal are separate roadmap deliverables and must not be assumed to exist until their source directories, commands and CI checks are committed.

## Continuity order

1. `README.md`
2. `PROJECT_CONTEXT.md`
3. `AI-HANDOFF.md`
4. `AGENTS.md`
5. `00-approved-standards/frontend-standard.md`
6. `03-architecture-decisions/0001-frontend-standard-baseline.md`
7. `ROADMAP.md`
8. `01-cookbooks/frontend/react-vite/README.md`
9. `01-cookbooks/frontend/react-vite/MASTERBOOK.md`
10. Relevant blueprints and templates.

Before continuing, inspect the live main branch, open GitHub issues/PRs and latest Actions runs. Old source bundles may contain useful drafts or illustrations, but the current Git history is authoritative.

## Reproducible documentation check

```bash
node scripts/check-links.mjs
```

The canonical starter and website will have separate documented commands/checks when implemented. Never claim a build or deployment passed unless it was run or the corresponding remote workflow result was inspected.

## Scope and confidentiality

This is a public non-confidential engineering knowledge base. Do not include credentials, customer data, private incidents, commercial secrets or restricted runbooks. Use synthetic examples. Internal reference projects may inform lessons but must not be copied or exposed without owner approval.
