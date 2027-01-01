# Security Release Checklist

Use with [ADR-0013](../../03-architecture-decisions/0013-security-baseline.md).

- [ ] Every new private route checks the session, and the role or owner where needed.
- [ ] Every input has a schema.
- [ ] No secret, password or real personal data is in the code, tests or logs.
- [ ] Production has its own `CSRF_SECRET` and database passwords, and no demo account.
- [ ] The app connects as `app_runtime`.
- [ ] HTTPS only; `COOKIE_SECURE` on; allowed origins listed exactly.
- [ ] The site sends the security headers, and sign-in works with them.
- [ ] `TRUST_PROXY` matches the real proxy, so limits see real addresses.
- [ ] CI, dependency review and code scanning pass; open alerts are read.
- [ ] Someone knows how to revoke sessions and rotate secrets.
