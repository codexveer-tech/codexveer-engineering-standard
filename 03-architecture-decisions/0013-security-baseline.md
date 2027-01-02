# Security ADR-0013: Security baseline

- **Status:** Accepted (owner merged pull request 28, 1 January 2027)
- **Date:** 1 January 2027
- **Owner:** Codexveer engineering leadership
- **Builds on:** [ADR-0002](0002-frontend-architecture.md), [ADR-0005](0005-backend-architecture.md), [ADR-0006](0006-database-default-postgresql.md), [ADR-0008](0008-api-contract-openapi.md), [ADR-0010](0010-deployment-architecture.md), [ADR-0012](0012-bearer-refresh-token-rotation.md)

## Context

The starters were reviewed and their gaps fixed ([threat model](../01-cookbooks/security/threat-model.md)). Without a record, the next project could drop those protections without noticing.

## Decision

A project built on this standard:

1. Checks the session on the server for every private route, and the role or ownership for every restricted action.
2. Stores passwords with Argon2id and stores only digests of session tokens.
3. Limits sign-in attempts per address **and** per account, and does not reveal which accounts exist.
4. Ends every session at a fixed maximum age. Refresh tokens work once.
5. Records sign-in, sign-out, failures and reuse in an audit trail the running application cannot change.
6. Sends security headers from whatever serves the site.
7. Keeps secrets out of the repository.
8. Protects the main branch and checks dependencies and code for known problems.
9. Gives people a private way to report a vulnerability.

The values used by the starters (10 attempts in 15 minutes, 30-day maximum) are defaults. A project may change a value with a reason; dropping a rule needs its own ADR.

## Not decided here

Identity providers, single sign-on, multi-factor sign-in, secret managers, monitoring and alerting tools, and compliance certification. Observability stays a reserved domain.

## Consequences

- No new product or paid service is required.
- The per-account limit lets someone who knows an address lock it for up to 15 minutes at a time. Multi-factor sign-in would be the better answer and is not yet decided.
