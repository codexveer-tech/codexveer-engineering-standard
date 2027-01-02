# ADR-0002: React + Vite Frontend Architecture

- Status: Accepted
- Date: 2027-01-01
- Owner: Codexveer engineering leadership

## Context

The repository previously recorded a broad frontend baseline in ADR-0001 and maintained a React + Vite cookbook and starter based on that earlier set of choices. A new *Production-Ready React + Vite + TypeScript Architecture Guide* has now been approved as the normative implementation baseline. Its companion, *Runtime and Distributed Front-End Engineering Practices*, is educational only.

This is a clean adoption of the newly approved architecture, not an incremental migration of the previous starter. The existing starter is to be replaced as a whole after this ADR-only commit; the new architecture is not to be blended with the older scaffold. The history remains available in Git.

## Requirements

- The Architecture Guide is the normative source for React + Vite implementation. Every row in its §19 Decisions log is mandatory and is reproduced below as this ADR's controlling record.
- The Runtime and Distributed Front-End Engineering Practices companion is educational only. Do not implement its additional practices by default; the Architecture Guide and this ADR take precedence.
- The two supplied Markdown guides become the only React + Vite guides in the repository. Their content is copied verbatim except for the specifically approved pre-publish checklist formatting correction.
- The approved cookie/bearer authentication contract, CSRF requirement, starter constraints, verification gates and repository-cleanup sequence below are part of this adoption.
- Step 1 is an ADR-only commit. Step 2 must not begin until this commit is present on the repository's main branch.

## Options considered

| Option | Benefits | Costs/risks |
|---|---|---|
| Retain ADR-0001 and incrementally patch the existing cookbook and starter | Smaller immediate diff | Preserves conflicting decisions and encourages contributors to follow stale implementation guidance. |
| Combine the new guide and companion into one expanded cookbook | One large document | Blurs the distinction between mandatory architecture and educational extensions; increases the risk of adopting optional practices by default. |
| Adopt the Architecture Guide as normative, keep the companion educational, and rebuild the starter from scratch | Establishes one mandatory decisions record, a clear learning/reference boundary and a clean implementation baseline | Requires repository-wide documentation alignment and complete starter reconstruction. |

## Decision

Adopt the supplied *Production-Ready React + Vite + TypeScript Architecture Guide* as the normative React + Vite baseline. Adopt *Runtime and Distributed Front-End Engineering Practices* as an educational companion only. These documents will be committed in `01-cookbooks/frontend/react-vite/` and replace the existing React + Vite cookbook as the only two guides in that domain.

The §19 Decisions log reproduced below is the mandatory record. A change to a row requires a pull request that edits this table. The companion does not create a default or mandate unless a practice is subsequently promoted through an explicit ADR decision.

### Approved authentication contract

Implement and document this endpoint contract exactly:

| Endpoint | Cookie mode (default) | Bearer mode |
|---|---|---|
| `POST /auth/login` | `{ user }` + HttpOnly cookies | `{ user, accessToken, refreshToken }` |
| `GET /auth/me` | `{ user }` | `{ user }` |
| `POST /auth/refresh` | `204`, rotated cookies | `{ accessToken, refreshToken }` ([ADR-0012](0012-bearer-refresh-token-rotation.md)) |
| `POST /auth/logout` | `204`, cookies cleared | `204`, tokens cleared |

The backend must issue a JavaScript-readable, non-HttpOnly `csrf_token` cookie before the first login and refresh, and rotate it on refresh. The frontend reads it through `document.cookie` and sends `X-CSRF-Token` on state-changing requests. Cookie-mode `/auth/refresh` returns 204; its response body must not be parsed as JSON. Bearer-mode refresh returns the access token in its JSON response.

### Shared API naming, response schemas and environment

- **API response envelopes:** the current Vite starter's `starters/react-vite/src/types/user.types.ts` defines `User`, login request/response and auth-session types. It does **not** currently define `ApiError` or `ApiResponse<T>` under `src/types/`. Do not infer or invent those envelope shapes. Define the canonical error and success envelopes once in the shared OpenAPI contract or shared type package before implementing them; both frontends must consume the same contract.
- **API base URL:** use `VITE_API_URL` for the Vite client, `NEXT_PUBLIC_API_URL` for the Next.js browser client, and server-only `API_URL` for Next.js server-to-server requests. Set these to the same backend base URL for the same deployed environment.
- **Idempotency:** if the project adopts the companion's §5.7 idempotency guidance through an explicit project decision, use the `Idempotency-Key` header consistently in both frontend clients. The educational companion does not make this a default by itself.
- **Schema ownership:** use one OpenAPI specification or one shared type package consumed by Fastify (TypeBox) and both frontends (Zod). Do not let three runtimes describe the same request or response shape three different ways.


### Approved starter constraints

- Rebuild `starters/react-vite/` from scratch after this ADR commit; do not blend or migrate the old scaffold.
- Use pnpm only. Use TanStack Router with file-based routes under `src/routes/`; do not use React Router, nuqs, or a top-level `src/pages/`.
- Use ky 2 with the `prefix` option and a central `src/lib/apiService.ts`. Set `retry: { limit: 0 }`; TanStack Query owns query retries. The one-time 401 refresh/replay is handled in the `afterResponse` hook, sets `x-retried`, and must re-supply request options/body when replaying.
- Use shadcn/ui with Radix. Do not use Base UI.
- Do not include Zustand in the starter. Use TanStack Query's `["auth", "me"]` query as session state and pass the session into TanStack Router context for protected routes. Zustand remains optional only if genuinely shared client-only state later appears.
- Follow the Architecture Guide's §3 folder layout and import rules: shared test infrastructure in `src/testing/`, individual tests colocated with covered code, direct imports, no `index.ts` barrels, no cross-feature imports, and no `src/shared/` or `src/test/`.
- Enforce strict TypeScript, the `@/*` path alias without `baseUrl`, and ESLint `import/no-restricted-paths` plus `import/no-cycle` zones that include `src/routes/`. Preserve the §3 ESLint exception pattern exactly:
  ```js
  except: [`./${f}`]
  ```
  Do not rewrite the exception to `./src/features/${f}`.
- Keep environment files at the repository root, with no `envDir`. Document `VITE_AUTH_MODE` in `.env.example` and the starter README; cookie is the default and only one auth mode is live at a time.
- Use the guide's Vite/Vitest configuration: `loadEnv` from `vite` when the config itself reads `.env` values, `defineConfig` from `vitest/config`, an async config callback for optional dynamic plugin imports, hidden production source maps, and explicitly enabled V8 coverage.
- Install `@vitest/coverage-v8`; enforce the 70% statement threshold in `pnpm test`. Use Vitest, Testing Library, MSW and Playwright.
- Keep Sentry, i18next, Storybook and Terser optional and uninstalled by default. Do not implement companion-only capabilities such as BroadcastChannel, Web Locks, Service Worker, IndexedDB/Dexie, LoAF, virtualization or CRDT unless approved through a new ADR row.

## Consequences

- ADR-0001 is retained as a historical record and marked superseded; its body is not rewritten.
- The new ADR becomes the controlling project record for the frontend architecture and the §19 decision table.
- The existing React + Vite cookbook and conflicting implementation instructions must be removed, replaced or pointed to this ADR so that contributors and AI agents have one normative source.
- The old starter is replaced rather than incrementally adapted. Verification is required before the new starter is treated as complete.
- Each document removed or superseded during repository cleanup is recorded by path in the inventory below.

## Security, accessibility and performance

Cookie mode is the default authentication path. State-changing cookie-mode requests include the CSRF token in `X-CSRF-Token`; the session cookies remain HttpOnly while the CSRF cookie is JavaScript-readable. Bearer mode is an explicit alternative selected by the single `VITE_AUTH_MODE` setting, not a simultaneously live second path.

The starter must test cookie-mode 204 refresh handling without calling `.json()`, as well as a POST-with-body 401 replay that re-supplies the consumed request body. The guide's accessibility and performance requirements apply; production source maps are hidden, and the 70% statement-coverage threshold is an enforced quality gate.

## Implementation and migration

1. **Step 1 — ADR-only commit:** mark ADR-0001 superseded with the single requested status line, create this ADR with the full §19 table, and update the ADR index. No starter or repository-wide cleanup is included in this commit.
2. **Step 2 — clean starter reconstruction:** rebuild `starters/react-vite/` against this ADR and the Architecture Guide. Do not begin before Step 1 is committed.
3. **Step 3 — verification:** run the specified pnpm typecheck, lint, test, build, analyzer and Playwright commands; perform the three deliberate boundary-violation checks; verify SPA fallback, hidden source maps, auth-mode documentation and both auth replay cases. Report actual command output.
4. **Step 4 — repository-wide alignment:** install the two guides as the sole React + Vite guides; update or remove conflicting standards, cookbooks, blueprints, learning/reference material, starter documentation and AI instructions; synchronize the website using the repository script; and make CI installs frozen. Record every removed or superseded path below.
5. **Step 5 — engineering report:** report commits, changed and removed files, actual verification output, failures/deviations and any proposed new ADR rows.

The two supplied guide files are not to be edited, except that when copying the Architecture Guide into the repository the pre-publish checklist marker pattern `* \[ \]` may be corrected to `- [ ]` so the checklist renders properly. This is a formatting-only correction and must not change the checklist's meaning. After adoption, a pull request may also correct a guide so that it matches an accepted ADR or its code works. Each such correction is recorded in the Changelog below and must not change a decision.

## Review trigger

Revisit this ADR when product requirements demonstrate that a baseline decision is unsuitable, a security or browser-platform change materially affects the chosen design, the authentication contract changes, or evidence justifies promoting a companion practice. A §19 decision changes only through a pull request that edits the controlling table.

## 19. Decisions log

Precedence: this table is the mandatory record. If the Architecture Guide, a PR, or the companion document disagrees with a row, this row wins until it is changed. Changes require a PR that edits this table.

| Decision | Chosen | Rejected | Reason |
| --- | --- | --- | --- |
| Package manager | **pnpm** | npm | Repo standardised on pnpm; guide's npm examples are notation. |
| `pages/` folder | **No top-level `src/pages/`** — feature-owned `features/<x>/pages/` allowed; compose routes under `src/routes/` | Top-level `pages/` (used by DEV boilerplate) | Bulletproof React does not require `pages/`; route-level composition is closer to its model. Feature-owned pages are fine. |
| Router | **TanStack Router** | React Router Data Mode | Typed params/search/loader/context; guide §5. |
| URL state | **TanStack Router search params + Zod** | `nuqs` | One source of truth for URL state. |
| UI primitives | **shadcn/ui + Radix** | Base UI | Radix accessibility primitives; guide §9. |
| HTTP client | **ky 2** | native `fetch` | Central ApiService with hooks/timeout/retry; guide §7. |
| E2E tool | **Playwright** | Cypress (DEV boilerplate) | Bulletproof React recommends Playwright; Storybook tests already use it. |
| Type alias naming | **Plain names** (`User`, `LoginRequest`) | `T` prefix (DEV author's convention) | Bulletproof React uses plain names. |
| Component file casing | **`PascalCase.tsx`** | kebab-case (Bulletproof React) | Both original articles use `PascalCase.tsx`; keep consistency with them. |
| Zustand stores | **Single store** with `partialize`, **optional** — add only when shared client-only state exists | Three stores (Medium article); Zustand as a default dependency | Local React state is the default; Zustand is a tool, not a baseline. |
| Token storage | **Cookie-first** (`env.authMode = "cookie"` default), `localStorage` bearer fallback | `localStorage` only (Medium + DEV articles) | Bulletproof React warns of XSS token theft. |
| Auth mode | **One `env.authMode` flag** (`cookie` \| `bearer`) — one path live at a time | Dual live paths | Fixes §8/§16 inconsistency; the authMode switch selects exactly one path. |
| Env files | **Root `.env`** (Vite default) | `env/` directory + `envDir` | Simpler; repo already had root `.env.example`. |
| Testing focus | **Integration-first** | Pyramid with unit base (DEV article) | Bulletproof React recommends integration-first. |
| Coverage | **70% statements as CI gate** (`coverage.enabled: true` + `@vitest/coverage-v8`) | Risk-proportionate only | Guide §11; override per-repo via ADR. |
| Barrel files | **Direct imports** | One `index.ts` per feature (Medium article) | Bulletproof React recommends direct imports for tree shaking. |
| Cross-feature imports | **Forbidden** — compose at app layer | Allowed through `index.ts` (Medium article) | Bulletproof React rule. |
| `tokenManager` location | **`src/lib/`** | Inside `features/auth/` | Shared code must never import from features. |
| `api/` folder | **Feature-level `api/`** default | Root `src/api/` (DEV boilerplate) | Bulletproof React default; root `api/` is allowed when many endpoints are shared. |
| `testing/` vs `tests/` | **`src/testing/`** | `src/tests/` | Matches Bulletproof React. |
| `stores/` vs `store/` | **`src/stores/`** | `src/store/` | Matches Bulletproof React. |
| Source maps | **`hidden`** in production | Public source maps | Needed for Sentry upload without public exposure. |
| ky major version | **ky 2** (`prefix`, `baseUrl`) | ky 1 (`prefixUrl`) | ky 2 renames `prefixUrl` to `prefix` and adds `baseUrl`. |
| Terser | **Optional** (`pnpm add -D terser` only when `drop_console` is needed) | Default minifier | esbuild default is fine for most apps. |
| Diagram format | **Mermaid** | Raster screenshots | Portable, diffable, renders on GitHub/GitLab/VS Code; screenshots remain in the linked articles. |

## Changelog

- 2027-01-01: Added the shared backend API contract used by ADR-0003.
- 2027-01-01: Recorded the permitted copy-time formatting-only correction on the Architecture Guide's pre-publish checklist: replace the literal pattern `* \[ \]` with `- [ ]`; checklist meaning is unchanged.
- 2027-01-01: Architecture Guide aligned with [ADR-0012](0012-bearer-refresh-token-rotation.md) (bearer refresh returns both tokens, through the single-flight helper) and with the starter (`GET /auth/csrf` before login, API base URL). No decision changed here.
- 2027-01-02: Architecture Guide's Vite config example states its return type, `Promise<ViteUserConfig>`, because it failed `tsc -b` without it. Clarified that `loadEnv` is needed only when the config reads `.env` values, and how guide corrections are recorded. No decision changed.

## Superseded / removed documents

- `03-architecture-decisions/0001-frontend-standard-baseline.md` — superseded by ADR-0002; retained with its original body as a historical record.
- `01-cookbooks/frontend/react-vite/MASTERBOOK.md` — scheduled for removal/replacement by the two canonical guides during Step 4.
- `01-cookbooks/frontend/react-vite/00-CODEXVEER-BASELINE.md` — replaced by ADR-0002 and the canonical guides.
- `01-cookbooks/frontend/react-vite/02-project-architecture/folder-architecture.md` — replaced by the normative Architecture Guide.
- `01-cookbooks/frontend/react-vite/03-routing-and-url-state/README.md` — replaced by the normative Architecture Guide.
- `01-cookbooks/frontend/react-vite/04-state-management/README.md` — replaced by the normative Architecture Guide.
- `01-cookbooks/frontend/react-vite/05-data-fetching/README.md` — replaced by the normative Architecture Guide.
- `01-cookbooks/frontend/react-vite/06-forms-and-validation/README.md` — replaced by the normative Architecture Guide.
- `01-cookbooks/frontend/react-vite/07-design-systems/README.md` — replaced by the normative Architecture Guide.
- `01-cookbooks/frontend/react-vite/08-accessibility/README.md` — replaced by the normative Architecture Guide.
- `01-cookbooks/frontend/react-vite/09-performance/README.md` — replaced by the normative Architecture Guide.
- `01-cookbooks/frontend/react-vite/10-testing/README.md` — replaced by the normative Architecture Guide.
- `01-cookbooks/frontend/react-vite/11-security/README.md` — replaced by the normative Architecture Guide.
- `01-cookbooks/frontend/react-vite/12-realtime-and-offline/README.md` — replaced by the normative Architecture Guide; companion remains educational only.
- `01-cookbooks/frontend/react-vite/13-delivery-and-operations/README.md` — replaced by the normative Architecture Guide.
- `01-cookbooks/frontend/react-vite/MASTER-FLOW.md` — superseded by the two canonical guides.
- `01-cookbooks/frontend/react-vite/MASTERBOOK.md` — superseded by the two canonical guides.
- `01-cookbooks/frontend/react-vite/SOURCE-COVERAGE-AND-REUSE.md` — superseded by the two canonical guides.
- `01-cookbooks/frontend/react-vite/assets/architecture-diagrams.md` — diagrams are maintained in the normative guide as Mermaid source.
- `01-cookbooks/frontend/react-vite/parts/00-how-to-use-this-cookbook.md` — superseded by the two canonical guides.
- `01-cookbooks/frontend/react-vite/parts/part-01-choose-the-right-software-shape.md` — superseded by the two canonical guides.
- `01-cookbooks/frontend/react-vite/parts/part-02-approved-stack-and-project-setup.md` — superseded by ADR-0002 and the normative guide.
- `01-cookbooks/frontend/react-vite/parts/part-03-architecture-and-folder-structures.md` — superseded by the normative guide.
