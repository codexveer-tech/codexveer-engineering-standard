# Starter Threat Model and Gap List

**Status:** Living review, first written 1 January 2027. The rules are in [ADR-0013](../../03-architecture-decisions/0013-security-baseline.md). **Scope:** `starters/node-fastify`, `starters/react-vite`, their CI and deployment files. Fixed gaps keep their row; the evidence column describes what was first found.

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

| Threat | Boundary | Today's defence | Open gaps |
|---|---|---|---|
| Reading or changing data without permission | 2 | Session on every private route; role check example | None listed |
| Guessing passwords or finding accounts | 1, 2 | Argon2id, limits per address and per account, equal work for unknown accounts | None listed |
| Stealing or reusing a session | 1 | Hashed opaque tokens, rotation, 30-day maximum, `HttpOnly`, `SameSite=Lax` | G7, G8 |
| Script injection in the browser | 1 | React escaping, content security policy | None listed |
| Flooding | 1 | Rate and body limits | G10 |
| Hiding what happened | 3 | Audit rows the running app cannot alter; failed sign-ins recorded | None listed |
| Bad dependency or unreviewed change | 4, 5 | Lockfiles, dependency review, code scanning, protected `main` | G15 |

## Gaps

Severity assumes a project built from the starters and put online. **Tested** means reproduced locally before the fix; **read** means seen in code or settings.

| ID | Severity | Gap | Evidence | Fix | Changes an accepted contract? |
|---|---|---|---|---|---|
| G1 | **High** | Task routes need no sign-in: anyone can list and create tasks | Tested: 200 and 201 | **Fixed:** every task route requires a session | No; API file changes |
| G2 | Medium | Login is about 40 ms slower for a real email, which reveals accounts | Tested: 39–56 ms against 1–2 ms | **Fixed:** unknown accounts are checked against a decoy hash | No |
| G3 | Medium | Limits are per address and in memory. No per-account limit; behind an untrusted proxy all visitors share one | Read | **Fixed:** 10 attempts per account in 15 minutes, shared through the database. The per-address limit is still in memory | No |
| G4 | Medium | Roles exist but no route checks them | Read | **Fixed:** `requireRole`, used by `/admin/security-summary` | No |
| G5 | Medium | A bearer refresh token can be reused for 14 days and theft is not detected | Tested: 200 twice | **Fixed:** each token works once and reuse ends the session (ADR-0012) | **Yes**, needs an ADR |
| G6 | Medium | Cookie refresh extends a session with no final end | Read | **Fixed:** a session ends 30 days after sign-in at the latest | No |
| G7 | Low | A CSRF token is not tied to a session | Tested: another visitor's token accepted | Bind the token to the session | No |
| G8 | Accepted risk | Bearer mode keeps tokens in `localStorage` | Read; chosen in ADR-0002 as fallback | Keep cookie mode as default | Not proposed |
| G9 | Medium | The static site sends no security headers or content security policy | Read `render.yaml` | **Fixed:** headers set in `render.yaml`; other hosts need their own | No |
| G10 | Low | Task list has no pagination | Read | Paginate as ADR-0008 describes | No |
| G11 | Medium | The runtime database role can delete audit rows | Tested | **Fixed:** update and delete revoked by migration `0001` | No |
| G12 | Low | Failed sign-ins are not recorded | Read | **Fixed:** recorded as `auth.login.failed`, without email or password | No |
| G13 | Medium | `main` has no protection or required checks | Read: none returned by GitHub | **Fixed:** ruleset requires a pull request and passing checks | Repository setting |
| G14 | Medium | CI scans no dependencies, secrets or code | Read | **Fixed:** dependency review in CI, Dependabot and CodeQL | No |
| G15 | Low | Actions and container images are pinned by tag, not digest | Read | **Partly fixed:** actions are pinned to exact commits; container images still use tags | No |
| G16 | Low | No private way to report a vulnerability in this repository | Read `SECURITY.md` | **Fixed:** private reporting enabled and described in `SECURITY.md` | Repository setting |

## Still open

| ID | What | Why it can wait |
|---|---|---|
| G7 | CSRF token not tied to a session | `SameSite=Lax` and an origin allowlist already apply |
| G8 | Bearer tokens in `localStorage` | Accepted in ADR-0002; cookie mode is the default |
| G10 | Task list has no pagination | Demo data; ADR-0008 describes the pattern |
| G15 | Container images pinned by tag | Dependabot proposes updates |

Also low: the back end serves `/openapi.json` without sign-in, so a deployed API would publish it. The front-end build creates source maps; `render.yaml` deletes them before publishing, and other hosts must do the same. Neither has been checked on a live site, because nothing is deployed.

## Dependencies

`pnpm audit` on 1 January 2027, after fixes: one moderate finding, `esbuild` through `drizzle-kit`, used only in development. Current findings are in the repository's **Security** tab.

No private keys or common token formats were found by a pattern search of tracked files. This is not a history scan.

## Not covered

No penetration test, no review of Git history, no hosted environment (nothing is deployed), and no review of the workbench or website code.
