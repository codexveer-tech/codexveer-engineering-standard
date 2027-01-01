# Starter Threat Model and Gap List

**Status:** Review draft, 1 January 2027. Not an approved standard. **Scope:** `starters/node-fastify`, `starters/react-vite`, their CI and deployment files. G1, G2, G5, G6, G9, G11 and G12 were fixed after the review; the evidence column describes what was found.

## What is protected

Accounts and passwords, sessions, application data (tasks), the audit trail, secrets (`CSRF_SECRET`, database roles) and the code that is released.

```mermaid
flowchart LR
  A["Anyone on the internet"] -->|1| E["Static host or proxy"]
  E -->|2| B["Backend"]
  B -->|3| D[("PostgreSQL")]
  G["Contributors and dependencies"] -->|4| C["GitHub and CI"]
  C -->|5| E
  C -->|5| B
```

The numbers are trust boundaries.

| Threat | Boundary | Today's defence | Gaps |
|---|---|---|---|
| Reading or changing data without permission | 2 | Session checks on auth, dashboard and task routes | G4 |
| Guessing passwords or finding accounts | 1, 2 | Argon2id, login limit of 10 a minute per address | G3 |
| Stealing or reusing a session | 1 | Hashed opaque tokens, `HttpOnly`, `SameSite=Lax` | G7, G8 |
| Script injection in the browser | 1 | React escaping, content security policy | None listed |
| Flooding | 1 | Rate and body limits | G3, G10 |
| Hiding what happened | 3 | Audit rows written with session changes; the runtime role cannot alter them | None listed |
| Bad dependency or unreviewed change | 4, 5 | Lockfiles, frozen installs, read-only CI token | G13 to G16 |

## Gaps

Severity assumes a project built from the starters and put online. **Tested** means reproduced locally; **read** means seen in code or settings.

| ID | Severity | Gap | Evidence | Fix | Changes an accepted contract? |
|---|---|---|---|---|---|
| G1 | **High** | Task routes need no sign-in: anyone can list and create tasks | Tested: 200 and 201 | **Fixed:** every task route requires a session | No; API file changes |
| G2 | Medium | Login is about 40 ms slower for a real email, which reveals accounts | Tested: 39–56 ms against 1–2 ms | **Fixed:** unknown accounts are checked against a decoy hash | No |
| G3 | Medium | Limits are per address and in memory. No per-account limit; behind an untrusted proxy all visitors share one | Read | Per-account throttle; shared store when scaled | No |
| G4 | Medium | Roles exist but no route checks them | Read | A role check, with one example | No |
| G5 | Medium | A bearer refresh token can be reused for 14 days and theft is not detected | Tested: 200 twice | **Fixed:** each token works once and reuse ends the session (ADR-0012) | **Yes**, needs an ADR |
| G6 | Medium | Cookie refresh extends a session with no final end | Read | **Fixed:** a session ends 30 days after sign-in at the latest | No |
| G7 | Low | A CSRF token is not tied to a session | Tested: another visitor's token accepted | Bind the token to the session | No |
| G8 | Accepted risk | Bearer mode keeps tokens in `localStorage` | Read; chosen in ADR-0002 as fallback | Keep cookie mode as default | Not proposed |
| G9 | Medium | The static site sends no security headers or content security policy | Read `render.yaml` | **Fixed:** headers set in `render.yaml`; other hosts need their own | No |
| G10 | Low | Task list has no pagination | Read | Paginate as ADR-0008 describes | No |
| G11 | Medium | The runtime database role can delete audit rows | Tested | **Fixed:** update and delete revoked by migration `0001` | No |
| G12 | Low | Failed sign-ins are not recorded | Read | **Fixed:** recorded as `auth.login.failed`, without email or password | No |
| G13 | Medium | `main` has no protection or required checks | Read: none returned by GitHub | Require pull requests and CI | Repository setting |
| G14 | Medium | CI scans no dependencies, secrets or code | Read | Alerts plus light scanning | No |
| G15 | Low | Actions and container images are pinned by tag, not digest | Read | Pin and update automatically | No |
| G16 | Low | No private way to report a vulnerability in this repository | Read `SECURITY.md` | Enable private reporting and say so | Repository setting |

Also low: `/openapi.json` is public in production, and source map files are published with the static build.

## Dependency audit

`pnpm audit`, 1 January 2027:

| Project | Result |
|---|---|
| React starter, workbench | None |
| Node starter | 1 moderate, `esbuild` through `drizzle-kit` (development only, not in the image) |
| Website | 2 high and 7 moderate, through `astro` → `svgo` (build time only) |

No private keys or common token formats were found by a pattern search of tracked files. This is not a history scan.

## Suggested order

1. Done: G1, G2, G11.
2. G13, G14, G16: repository settings and checks.
3. G3, G4. Done: G6, G9, G12.
4. Done: G5, through ADR-0012.

## Not covered

No penetration test, no review of Git history, no hosted environment (nothing is deployed), and no review of the workbench or website code.
