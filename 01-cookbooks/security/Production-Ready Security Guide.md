# Production-Ready Security Guide

**Authority:** normative, under [ADR-0013](../../03-architecture-decisions/0013-security-baseline.md). Code references are to the starters.

## 1. Who is asking

- Call `authenticate` on every private route. A redirect in the browser is not protection.
- Keep cookie mode unless a client cannot use cookies. Bearer mode follows [ADR-0012](../../03-architecture-decisions/0012-bearer-refresh-token-rotation.md).

## 2. What they may do

- Check the role with `requireRole` after authentication. See `GET /api/v1/admin/security-summary`.
- For records that belong to someone, compare the owner with the signed-in user. A role is not ownership. The demo tasks have no owner; real data should.
- Never take a role, user id or price from the request body.

## 3. Input and output

- Declare a schema for every body, path and query, and reject unknown fields.
- Use the query builder or parameters; never build SQL from text.
- Return the [ApiError shape](../api/README.md); no stack traces or internal names.

## 4. Passwords and sessions

| Rule | Starter value |
|---|---|
| Password storage | Argon2id |
| Access token life | 15 minutes (bearer) |
| Cookie session | 14 days from last refresh, 30 days at most |
| Sign-in limit | 10 a minute per address, 10 in 15 minutes per account |

## 5. Browser

- Cookies: `HttpOnly` for the session, `Secure` in production, `SameSite=Lax`, with a CSRF token on changes.
- List allowed origins exactly. No `*`.
- Send the headers in `render.yaml` from your own host, and add every outside address your site loads from.

## 6. Data and secrets

- Run the app with the `app_runtime` database role, not the owner ([deployment guide](../devops/Production-Ready%20Deployment%20Guide.md)).
- Secrets live in the host's settings. Never in Git, logs or chat.
- If a secret is exposed, replace it first and clean up after.

## 7. Record and respond

- Audit events: `auth.session.created`, `.refreshed`, `.revoked`, `.reuse_detected`, `auth.login.failed`, `.throttled`.
- A burst of failures or any reuse event deserves a look. Nothing sends alerts yet.

## 8. Supply chain

- Commit lockfiles and install with `--frozen-lockfile`.
- Do not merge an update whose checks fail.
- Follow the [repository settings](repository-settings.md).
