# Render and Neon Runbook

Deploys the two starters as the free reference demo from [ADR-0011](../../03-architecture-decisions/0011-hosting-options.md), using [render.yaml](../../render.yaml).

> **Not yet run end to end on Render.** See [what is expected to work](#what-is-expected-to-work). Update this page with what a real run shows. Use invented data only.

## What is expected to work

Assessed on 1 January 2027 from documentation and a local rehearsal. It is a judgement, not a test of Render.

| Part | Assessment | Basis |
|---|---|---|
| Sign-in through one address | Proven locally | Sign-in, deep link and sign-out with production settings |
| Container build and release steps | Proven in CI | The container smoke test |
| `/api/*` rewrite to another service | Expected to work | Render [documents rewrites](https://render.com/docs/redirects-rewrites) to full URLs |
| Cookies through that rewrite | Likely, unconfirmed | The cookies set no `Domain`, so they belong to the address the browser used; Render does not document `Set-Cookie` forwarding |
| API responses staying uncached | Expected to work | The backend sends `Cache-Control: no-store` |
| Rate limits per visitor | Unknown | Depends on the proxy addresses Render shows |

## What gets created

| Where | Resource | Plan | Holds |
|---|---|---|---|
| Neon | One project, PostgreSQL 18, Singapore | Free | Users, sessions, tasks |
| Render | Web service `codexveer-std-api` (container) | Free | The backend |
| Render | Static site `codexveer-std-web` | Free | The frontend, and the `/api` forwarding |

No custom domain, paid plan or GitHub secret. Using your own copy? Change the names and the region.

## Before you start

- A Neon account and a Render account, signed in by you.
- Node.js 26 and pnpm on your computer. Free Render services cannot run a release command, so migrations run from here.

## 1. Database

1. In Neon, create the project with PostgreSQL 18 in Singapore.
2. In its SQL editor, run [`db/roles.sql`](../../starters/node-fastify/db/roles.sql).
3. Set a long random password for each role. Do not save this in a file:

```sql
ALTER ROLE app_migrator PASSWORD '<first password>';
ALTER ROLE app_runtime PASSWORD '<second password>';
```

4. Copy the direct (not pooled) host. Build one connection string per role: `postgresql://<role>:<password>@<host>/<database>?sslmode=require`.

## 2. Migrate and create the first user

In PowerShell, in `starters/node-fastify`:

```powershell
pnpm install --frozen-lockfile
pnpm build
$env:MIGRATION_DATABASE_URL = Read-Host "app_migrator connection string"
pnpm release:migrate
$env:DATABASE_URL = Read-Host "app_runtime connection string"
$env:FIRST_USER_EMAIL = Read-Host "Admin email"
$env:FIRST_USER_PASSWORD = Read-Host "Admin password (12 or more characters)"
pnpm user:create
Remove-Item Env:MIGRATION_DATABASE_URL, Env:DATABASE_URL, Env:FIRST_USER_PASSWORD
```

## 3. Render

1. New > Blueprint, and select this repository and `main`.
2. When asked for `DATABASE_URL`, paste the `app_runtime` string.
3. Check both service addresses. If Render added a suffix, fix the lines marked `ADDRESS` in `render.yaml`, merge, and sync the Blueprint.
4. Deploy the API, then the web site.

## 4. Prove it

- [ ] `https://<web address>/api/v1/auth/csrf` returns 204 and sets a cookie. This proves the forwarding.
- [ ] Sign in, reload, and sign out.
- [ ] Open a deep link such as `/app/dashboard` directly.
- [ ] The session cookie is `HttpOnly` and `Secure`.

If sign-in fails because cookies do not pass the rewrite, stop and record it. The fallback is a small reverse proxy in front of both.

## 5. Proxy trust

Leave `TRUST_PROXY` unset at first. In the API logs, `remoteAddress` shows which proxy connects. Set `TRUST_PROXY` to that range (often `uniquelocal`), redeploy, and check again. If it then shows a Render forwarding address instead of your own, visitors share rate limits; record that as a limit of this layout.

## Later releases

Migrate first (step 2, without creating a user), then choose **Manual deploy** for each service.

## Removing it

Delete both Render services and the Neon project. Nothing else holds data.
