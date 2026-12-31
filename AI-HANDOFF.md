# AI Handoff — Operating Instructions for Future Contributors

This is the continuity contract for ChatGPT, Codex, Claude Code, Copilot and human developers. No previous conversation is required.

## Read in this order

1. `README.md` — purpose, four documentation paths, structure and status.
2. `PROJECT_CONTEXT.md` — owner-approved decisions, scope and future domain boundaries.
3. `ROADMAP.md` — actual priorities and acceptance criteria.
4. `AGENTS.md`, `GOVERNANCE.md`, `CONTRIBUTING.md`.
5. Relevant approved standard and ADR.
6. Relevant cookbook, starter, learning path, blueprint and reference.

Before editing, inspect current main, file tree, commits, issues/PRs and the latest Actions run. Current GitHub main outranks old ZIPs, summaries and generated copies.

## Identity and mission

- Repository: `codexveer-tech/codexveer-engineering-standard`
- Branch: `main`
- Owner: `@codexveer-tech`
- Mission: public non-confidential engineering standards and learning system.
- Current technical domains: frontend baseline (React + Vite primary; Next.js 16.5.x secondary when justified, governed by ADR-0003) and Backend Engineering foundation (proposed Node + Fastify proof of concept; owner approval pending).
- Documentation website paths: Explore, Learn, Engineering, Reference.

## React + Vite frontend source of truth

All React + Vite architecture decisions are controlled by [ADR-0002](03-architecture-decisions/0002-frontend-architecture.md) and the two canonical documents in `01-cookbooks/frontend/react-vite/`. The Architecture Guide is normative; the Runtime and Distributed Front-End Engineering Practices companion is educational only. Do not restate, expand or infer the stack from this handoff.
## Next.js frontend source of truth

Next.js is the secondary React framework, selected only when the product needs server rendering, public SEO/metadata or integrated server capabilities. Follow [ADR-0003](03-architecture-decisions/0003-frontend-nextjs.md) and `01-cookbooks/frontend/nextjs/README.md`; the repository target is Next.js 16.5.x, App Router, `src/proxy.ts` and named `proxy` export. ADR-0003 is a delta over ADR-0002 and shares the auth/API contract. No Next.js starter or deferred learning/troubleshooting/migration pack exists yet; do not create one before a real project pins the constraints. The frontend fast-path reference closes with ADR-0003, the cookbook, pointer alignment and generated website-source synchronization.


## Current repository shape

- `00-approved-standards/`: authoritative policy.
- `01-cookbooks/`: the two canonical React + Vite guides plus the short Next.js reference; ADR-0002 and ADR-0003 control their respective authority and precedence.
- `02-project-blueprints/`: product-specific starting approaches.
- `03-architecture-decisions/`: rationale, consequences and review triggers.
- `04-learning-resources/`: source references and learning paths.
- `05-templates/`: ADR, kickoff, review, handover and domain-pack template.
- `06-examples-and-starters/`: navigation to examples and starter.
- `07-reference/`: API boundary, checklists, troubleshooting and migration guides.
- `08-future-domains/backend/`: active backend foundation with principles, cookbook, blueprints, learning/reference material and proposed Fastify starter; Fastify is not approved as a company-wide default.
- Other `08-future-domains/` packs: database/API/DevOps/AI/system-design/security/mobile remain reserved; no technology choices approved.
- `starters/react-vite/`: canonical auth/dashboard starter on `main`; PR #6 merged after product, documentation and advanced-workbench checks passed. No Next.js starter exists yet.
- `website/`: Astro + Starlight documentation website source with four-path navigation.
- `docs/`: repository navigation and portal information-architecture diagram.
- `scripts/`: Markdown link validation and website source sync.

## Canonical-source rules

- Approved standards and root Markdown are canonical.
- `website/src/content/docs/source/` is generated; never edit it directly.
- Update audience pages by linking to canonical sources, not by duplicating technical policy.
- The portal source is committed, but static build/deployment must be independently verified.
- The React + Vite starter is committed on `main`; PR #6 passed its required product, documentation and advanced-workbench checks before merge. A Next.js starter is deliberately deferred.

## Backend and future domains

Backend Engineering has been opened. Read `08-future-domains/backend/README.md`, its technology-selection page and proposed decision before changing the starter. Node 26 + Fastify 5 is a proposed candidate only. Do not present it as an approved company standard until the owner has reviewed the actual use case and approved the decision.

The backend starter is in-memory and has no auth, database or deployment platform. Database, API governance, DevOps/cloud, identity/security platform, observability, AI, system design and mobile/desktop remain separate domains. Use `05-templates/domain-pack/` when one is formally opened.

## Next actions in priority order

1. Keep the docs-link, product-check and backend-check workflows green with frozen installs on every material change.
2. Review the proposed Node + Fastify backend path against the first real service use case; explicitly accept, change or reject the proposal.
3. Confirm the backend workflow passes using the committed lockfile with `pnpm install --frozen-lockfile`.
4. Add a database adapter only after Database Engineering makes its own technology decision.
5. Add authentication/authorization integration only after the project's identity and permission model is approved.
6. Complete manual keyboard-only, screen-reader and responsive review of the four portal paths and frontend starter.
7. Enrich learning paths with named, verified official resources, exercises, expected outcomes and review dates.
8. Continue technical review of the normative guide examples and dated version claims.
9. Configure hosting, DNS and production deployment only after infrastructure choices and ownership are approved.
10. Enrich product blueprints, troubleshooting guides and migration docs from real engineering evidence; open other domains only when justified.

## Working and verification rules

- Read approved standards and ADRs before changing code.
- Use synthetic data; never expose private/client information or credentials.
- Label source, proposal, scaffold, test result and deployment status accurately.
- Do not claim CI passed from an old run. Inspect the latest run for the current commit.
- Do not claim static site or starter builds pass until actually run.
- Run:
  ```bash
  node scripts/check-links.mjs
  node scripts/sync-website-content.mjs
  ```
  Then run dependency-backed builds and tests as described in each subproject README.
- Report exact changed paths, commands run, results and remaining gaps. Perform work in the current task; do not promise background work.

