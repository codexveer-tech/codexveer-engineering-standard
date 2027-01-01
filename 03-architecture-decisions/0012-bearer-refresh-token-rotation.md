# Security ADR-0012: Rotate bearer refresh tokens

- **Status:** Proposed. Nothing changes until the owner accepts it.
- **Date:** 1 January 2027
- **Owner:** Codexveer engineering leadership
- **Would amend:** [ADR-0005](0005-backend-architecture.md) and [ADR-0002](0002-frontend-architecture.md), bearer refresh response only

## Context

In bearer mode a refresh token works any number of times until 14 days after sign-in (tested; gap G5 in the [threat model](../08-future-domains/security-observability/threat-model.md)). A stolen copy gives an attacker access for that long, and nothing notices. The frontend keeps the token in `localStorage`, where an injected script can read it.

[RFC 9700 §4.14.2](https://www.rfc-editor.org/rfc/rfc9700.html#section-4.14.2), the OAuth 2.0 security best practice, requires public clients' refresh tokens to be either bound to the client or rotated. These starters are not an OAuth server; the same risk applies.

Cookie mode, the default, is not affected.

## Options

| Option | Stops reuse | Notices theft | Cost |
|---|---|---|---|
| **A. Rotate and revoke on reuse** (recommended) | Yes | Yes, once both parties have used it | Contract, database and frontend change |
| B. Rotate only | Old copies only | No | Contract and frontend change |
| C. Bind the token to the client (DPoP, RFC 9449) | Yes | Not needed | Much more code in both starters |
| D. Keep as now; tell teams to use cookie mode | No | No | None |

## Proposed decision

Option A.

1. `POST /auth/refresh` in bearer mode returns `{ accessToken, refreshToken }`. The old refresh token stops working.
2. The server keeps the digests of used tokens for the session. If one comes back, it deletes the session and records `auth.session.reuse_detected`.
3. The 14-day end stays fixed from sign-in. Rotation does not extend it.
4. The frontend saves the new token, and runs **only one refresh at a time**, across requests and tabs (Web Locks API). Without this, two parallel refreshes look like theft.
5. No grace period for a used token.

## Consequences

- A bearer client that ignores the new `refreshToken` is signed out at its second refresh. Backend and frontend must be released together.
- If the response is lost on a bad network, the user has to sign in again.
- A thief who uses the token first keeps access until the real user next refreshes; then the session is revoked.
- One new table and migration. Rows are removed with their session.
- A script already running in the page can still act as the user. Rotation does not fix script injection.

## Acceptance checks

- A used refresh token returns `401` and ends the session.
- Parallel expired requests cause one refresh, in one tab and across two.
- `openapi.json`, both guides and both starters show the new response.
- Cookie mode behaves as before.

## Decision boundary

Accepting this changes no access token lifetime, no cookie behaviour and no endpoint path.
