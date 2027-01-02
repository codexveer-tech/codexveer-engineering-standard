# Changelog

## Unreleased

- ADR-0002: `loadEnv` is needed only when the Vite config reads `.env` values, and corrections to the guides are now recorded there. No decision changed.
- The React starter's `src/routeTree.gen.ts` is now the router's own output, so a build no longer changes it.

## 1.4.2 — 2027-01-02

- Both starters now check formatting in CI and local verification. Run `pnpm format` in the affected starter to fix formatting locally. New projects run the same check in their own CI.
- Front-end source maps are deleted before the Render Blueprint publishes the site, and the release checklist asks for this on every host. Copied projects should add `&& find dist -name '*.map' -delete` to their site build command.
- The React starter's `vite.config.ts` now follows ADR-0002 exactly. Nothing changes for users. The guide's example config also passes the type check now.
- Documentation: the website lists Security and every approved standard, the worked examples are indexed, and two outdated security statements are corrected.

## 1.4.1 — 2027-01-01

- Two learning examples, linked from the companion guides: two people editing one record, and not losing unsaved input. Neither changes a rule or a starter.
- README: screenshots of the starters, the learning workbench and the documentation website.
- Fixed: the React starter now shows the API's message (for example a wrong password) instead of "API request failed (401)". Copied projects can make the same change in `src/lib/apiService.ts`.

## 1.4.0 — 2027-01-01

- CI actions are pinned to exact commits, and checkout no longer keeps its access token.
- `pnpm db:check` in the back-end starter fails when a schema change has no migration. CI and `scripts/verify.mjs` run it.
- README: where to start by goal, and what we use and why.

## 1.3.0 — 2027-01-01

- The backend, database, API, deployment and security guides now share a layout: how to read them, common mistakes, a checklist and official references. No rule changed.
- Learning packs for the front-end defaults, in `04-learning-resources/packs/`.
- Issue and pull request templates, and code owners.

## 1.2.0 — 2027-01-01

- Behaviour change: the back end now answers 400 to a body with unknown fields instead of silently dropping them. Clients must send only documented fields. Copied projects can add `ajv: { customOptions: { removeAdditional: false } }` to `Fastify()` in `build-app.ts`.

## 1.1.1 — 2027-01-01

- Security fix: task routes now count requests without a valid session against the rate limit. Projects copied from the starter should make the same change in `task-routes.ts`.

## 1.1.0 — 2027-01-01

- `node scripts/new-project.mjs` creates a project from the starters: fixed rules, guided choices, a project plan and agent instructions. See `docs/start-a-new-project.md`.
- One-command local PostgreSQL: `starters/node-fastify/compose.yaml`.
- Source code is now MIT licensed (`LICENSE-CODE`); documents stay CC BY-SA 4.0.

## 1.0.2 — 2027-01-01

- The documentation website now draws diagrams instead of showing their source.
- New README banner covering all six areas.
- The kickoff template and website exercises name the accepted router, URL state and UI tools (ADR-0002).

## 1.0.1 — 2027-01-01

- Fixed: without a `.env` file the React starter called `/api/` instead of `/api/v1/`, so it could not reach the backend.
- Guides and READMEs brought back in line with the code: sign-in cookie request, refresh addresses, database tables, and what the starter does not show yet.

## 1.0.0 — 2027-01-01

- Security is an active domain: ADR-0013, standard, cookbook, checklist, troubleshooting and learning path. The threat model moved to `01-cookbooks/security/`.
- Sign-in is limited per account (429 `LOGIN_THROTTLED`; migration `0003`). Added `GET /api/v1/admin/security-summary` with a role check.
- Added a plain-language guide, and database and API checklists, troubleshooting and learning paths.

## 0.14.0 — 2027-01-01

- **Breaking for bearer clients** (ADR-0012): `/auth/refresh` also returns a new `refreshToken`; the old one stops working, and reusing it ends the session. Release backend and frontend together. Run migration `0002` first.
- The React starter runs one refresh at a time across tabs.

## 0.13.0 — 2027-01-01

- Cookie sessions end 30 days after sign-in at the latest.
- Failed sign-ins are recorded in `audit_logs`, without email or password.
- The Render static site sends a content security policy and other security headers. **A project that loads scripts, styles or APIs from another address must add it to the policy.**

## 0.12.1 — 2027-01-01

- Fixed three code-scanning alerts in the link checker.
- Website: forced patched `css-select` and `css-what` under `svgo`; remove the override once `svgo` requires them.

## 0.12.0 — 2027-01-01

- CI rejects a pull request that adds a high or critical vulnerable dependency.
- Monthly grouped Dependabot updates, and a list of repository security settings.

## 0.11.0 — 2027-01-01

- Task routes now require a session. **A client that called them signed out gets 401.**
- Login does the same password work for unknown accounts.
- The runtime database role can no longer change or delete audit rows (migration `0001`).
- Added a threat model and gap list for the starters.

## 0.10.1 — 2027-01-01

- The backend sends `Cache-Control: no-store`, so a proxy in front never stores a user's response.
- Recorded what is expected to work on Render. The live deployment is deferred.

## 0.10.0 — 2027-01-01

- Added a Render Blueprint and a Render and Neon runbook for the free demo. Nothing is deployed.

## 0.9.0 — 2027-01-01

- The backend starter can be deployed: container image, release migration, separate database roles, first-user creation, proxy trust (`TRUST_PROXY`) and expired-session cleanup.
- CI builds the image and rehearses a release when the backend changes.

## 0.8.0 — 2027-01-01

- Accepted DevOps ADR-0010 (vendor-neutral deployment) and ADR-0011 (hosting options, free first).
- Added the DevOps standard, cookbook, release checklist, troubleshooting, learning path and website page. No code changed and nothing is deployed.

## 0.7.0 — 2027-01-01

- Brought the roadmap up to date and added the open items and hosting questions.
- Added the database technology selection record.
- Corrected stale descriptions in ADR-0005 and the backend guide. No decision changed.
- Added a study path, run instructions, a roadmap diagram and a screenshot to the README.
- Moved the bundle and continuity note into `docs/`.

## 0.6.1 — 2027-01-01

- Fixed the React starter being unable to sign in to the backend starter: it now requests the CSRF cookie before login.
- The backend starter listens on port 4000 and allows the frontend's port 3000.
- Malformed JSON and non-UUID ids return 400. CORS allows `Idempotency-Key` and exposes rate-limit headers.
- Added a sign-in test that runs both starters together.

## 0.6.0 — 2027-01-01

- Accepted API ADR-0008 (REST and OpenAPI 3.1) and ADR-0009 (protocol alternatives), with an API cookbook and standard.
- The Node + Fastify starter generates `src/api/openapi.json`, has contract tests and serves application routes under `/api/v1/`.
- Fixed rate-limited requests returning 500 instead of 429.
- The frontend example base URL is now `http://localhost:3000/api/v1/`.

## 0.5.0 — 2027-01-01

- Promoted Backend and Database Engineering out of `08-future-domains/` into the top-level folders. Document content is unchanged apart from paths and ADR numbers.
- Put all ADRs in one global sequence: Backend ADR-0001/0002 became ADR-0004/0005, Database ADR-0001/0002 became ADR-0006/0007.
- Moved the Node + Fastify starter to `starters/node-fastify/`.
- Rewrote the root README as a full-stack navigation page with a domain index and diagrams.
- Aligned the source-of-truth order everywhere: ADR, standard, cookbook, starter, companion.
- Replaced four workflows with one `CI` workflow that runs only the areas a pull request changes, and added `scripts/verify.mjs` to run the same gates locally.

## 0.4.0 — 2027-01-01

- Added ADR-0002 as the controlling React + Vite frontend architecture decision and marked ADR-0001 superseded without changing its body.
- Reconstructed the React + Vite starter on the `frontend/react-vite-architecture` branch against ADR-0002.
- Replaced the former frontend cookbook set with the normative Architecture Guide and educational companion.
- Aligned repository instructions, project context, navigation, examples, references and website pages to point to ADR-0002.
- Changed product CI to frozen dependency installs and removed automated lockfile mutation.
- Verification remains pending: the starter lockfile must be regenerated and dependency-backed checks must run before merge.

## 0.3.0 — 2026-12-30

- Reorganised the root README and repository map around the four portal journeys: Explore, Learn, Engineering and Reference.
- Added an editable portal information-architecture graphic to `docs/assets/` and embedded it in the README.
- Added an Astro + Starlight website source with dark theme, responsive four-lane navigation and canonical-content sync.
- Added audience-focused website pages for Explore, Learn, Engineering and Reference.
- Added a React + Vite starter source with a task vertical slice, in-memory demo adapter, runtime validation helper, unit/MSW tests and Playwright smoke test.
- Added learning paths, professional reference pages, future-domain placeholders and reusable domain-pack template.
- Added root scripts and ignore rules for the website and starter.
- Expanded the Markdown checker to understand MDX and website route links.
- Updated agent instructions, project context, roadmap and continuity documentation.

**Verification note:** source files are committed. Website/starter lockfiles, clean installs, dependency-backed builds, browser runs and production deployment remain to be verified; no completion claim is made for those steps.

## 0.2.0 — 2026-12-30

- Published the complete December 2026 React + Vite Masterbook: 28 chapters and five appendices.
- Expanded project scope, approved frontend decisions, continuity and roadmap.
- Replaced missing raster-image references with editable Mermaid links.
- Corrected cookbook navigation and documentation links.

## 0.1.0 — 2026-12-30

- Established initial public Codexveer Engineering Standard repository structure.
- Recorded approved frontend baseline and React + Vite / Next.js selection rules.
- Added governance, agent, contribution, security, quality and ADR foundations.
- Added templates, initial product blueprint outlines and learning-resource index.
