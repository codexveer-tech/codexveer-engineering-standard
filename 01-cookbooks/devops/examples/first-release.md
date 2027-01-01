# Worked example: first release, rollback and troubleshooting

Release the [Node + Fastify starter](../../../starters/node-fastify/README.md) the way the [deployment guide](../Production-Ready%20Deployment%20Guide.md) describes, on any host.

**In plain words:** get the database ready, create the first person who can sign in, start the new version, check it really works, and know how to go back.

**What was proven:** the steps were rehearsed on one computer against PostgreSQL 18, with the built backend in production mode. The container image is built and run in CI. Nothing here has been tried on a hosting provider; for that, follow the [Render and Neon runbook](../Render%20and%20Neon%20Runbook.md) and note what differs.

## The first release

```mermaid
flowchart TB
  R["Create the two database roles<br/>once"] --> M["Apply migrations<br/>as app_migrator"]
  M --> U["Create the first administrator"]
  U --> S["Start the application<br/>as app_runtime"]
  S --> H{"/health/ready is 200?"}
  H -->|no| F["Read the log<br/>see troubleshooting"]
  H -->|yes| V["Sign in, reload, sign out"]
```

### 1. Roles, once per database

As the database owner, run [`db/roles.sql`](../../../starters/node-fastify/db/roles.sql), then set both passwords with `psql`'s `\password`.

### 2. Secrets

Set these in the host's secret store, never in the repository. The full list is in the guide, section 2.

| Variable | Value |
|---|---|
| `DATABASE_URL` | Connection string for `app_runtime`, with TLS |
| `CSRF_SECRET` | Random, 32 characters or more |
| `AUTH_DEMO_PASSWORD` | Any long random value; required, and unused when seeding is off |
| `SEED_DEMO_USER` | `false` |
| `CORS_ORIGINS` | The public address of the front end, with no path |

### 3. Migrate, create the first user, start

With the container image, where each variable is already in your shell:

```bash
TAG=$(git rev-parse --short HEAD)
docker build -t backend:$TAG .
docker run --rm -e MIGRATION_DATABASE_URL backend:$TAG node dist/cli/migrate.js
docker run --rm -e DATABASE_URL -e FIRST_USER_EMAIL -e FIRST_USER_PASSWORD backend:$TAG node dist/cli/create-user.js
docker run -p 4000:4000 -e DATABASE_URL -e CSRF_SECRET -e AUTH_DEMO_PASSWORD -e CORS_ORIGINS backend:$TAG
```

Without Docker, to rehearse: `pnpm build`, then `pnpm release:migrate`, `pnpm user:create` and `NODE_ENV=production pnpm start`. A local `.env` still supplies any variable you did not set, so move it aside first.

Expected output of the two release commands:

```text
Migrations applied.
Administrator created.
```

### 4. Check it

| Check | Expected |
|---|---|
| `GET /health/live` | `200 {"status":"ok"}` |
| `GET /health/ready` | `200 {"status":"ready"}` |
| Sign in at the public address | Works, and the session cookie is `Secure` and `HttpOnly` |
| Reload, then sign out | Still signed in after the reload; signed out after |

## Rollback

```mermaid
flowchart TB
  P["Something is wrong after a release"] --> D{"Is data damaged?"}
  D -->|no| I["Redeploy the previous image<br/>leave the database as it is"]
  D -->|yes| B["Restore into a new database<br/>check it, then switch the connection"]
  I --> C["Run the checks again"]
  B --> C
```

Rolling back code is safe only if the old version works with the new schema. That is why a change that removes or renames something takes two releases. In the rehearsal, the build was restarted after a new nullable column was added to the database: it reported ready and sign-in worked.

Before each release, write down the image you are replacing.

## Troubleshooting

```mermaid
flowchart TB
  A["It does not work"] --> B{"/health/live answers?"}
  B -->|no| C["It did not start<br/>read the log"]
  B -->|yes| D{"/health/ready is 200?"}
  D -->|no| E["The database is unreachable"]
  D -->|yes| F["It runs: check addresses,<br/>cookies and the /api rule"]
```

### Messages from a failed start

Recorded in the rehearsal. The process exits with code 1 and prints `Service failed to start:` followed by:

| Message | Fix |
|---|---|
| `Set CSRF_SECRET before running in production.` | Add the secret |
| `SEED_DEMO_USER must be false in production.` | Set it to `false` |
| `CORS origin must not contain a path: https://app.example.com/` | Remove the trailing slash |
| `password authentication failed for user "..."` | Check the role's password in `DATABASE_URL` |
| `connect ECONNREFUSED ...` | Check the database host, port and network rules |

### When the database goes away while running

`/health/live` stays `200` and `/health/ready` turns `503 {"status":"not_ready"}`. When the database returns, readiness recovers without a restart. So restart on failed **liveness**, and stop sending traffic on failed **readiness**.

For symptoms at the public address, see [deployment troubleshooting](../../../07-reference/troubleshooting/deployment.md).
