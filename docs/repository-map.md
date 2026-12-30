# Codexveer Engineering — Repository Map

The repository has three connected layers:

1. **Canonical engineering source:** standards, cookbooks, blueprints, ADRs and reference material.
2. **Learning and example layer:** learning paths, starter applications, examples and exercises.
3. **Presentation layer:** a four-path documentation website for Explore, Learn, Engineering and Reference.

## Top-level structure

| Path | Authority / purpose |
|---|---|
| `00-approved-standards/` | Company-approved defaults and quality gates |
| `01-cookbooks/` | Long-form implementation guidance; alternatives are not automatically mandatory |
| `02-project-blueprints/` | Product-specific starting architectures |
| `03-architecture-decisions/` | Material decisions, rationale and review triggers |
| `04-learning-resources/` | Primary sources, learning paths, tutorials and exercises |
| `05-templates/` | Reusable engineering and domain-pack templates |
| `06-examples-and-starters/` | Example and starter navigation |
| `07-reference/` | API contracts, checklists, troubleshooting and migrations |
| `08-future-domains/` | Reserved, not-yet-approved engineering domains |
| `starters/react-vite/` | React + Vite runnable starter source |
| `website/` | Astro + Starlight documentation website source |
| `docs/` | Repository instructions, diagrams and navigation |
| `scripts/` | Quality checks and canonical-content sync |
| `AGENTS.md`, `AI-HANDOFF.md` | Agent instructions and continuity contract |
| `PROJECT_CONTEXT.md`, `ROADMAP.md` | Project charter and delivery plan |

## Four website pathways

| Website path | Canonical content |
|---|---|
| Explore | `website/src/content/docs/explore/` plus public product/system descriptions |
| Learn | `website/src/content/docs/learn/`, `04-learning-resources/` |
| Engineering | `website/src/content/docs/engineering/`, `00-approved-standards/`, `01-cookbooks/`, `02-project-blueprints/`, `03-architecture-decisions/` |
| Reference | `website/src/content/docs/reference/`, `07-reference/` |

The generated `website/src/content/docs/source/` directory is a read-only mirror created by `scripts/sync-website-content.mjs`. Do not edit it directly.

## Source-of-truth hierarchy

1. Approved standards.
2. Accepted ADRs.
3. Project-specific approved blueprint/ADR.
4. Cookbooks.
5. Learning resources and informal examples.

The website and README navigate the source; they do not override policy.
