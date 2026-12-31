# API ADR-0009: API Protocol Alternatives

- **Status:** Accepted as an alternative path — not a competing default
- **Date:** 1 January 2027
- **Owner:** Codexveer engineering leadership
- **Default relationship:** REST with OpenAPI remains the default under [ADR-0008](0008-api-contract-openapi.md)

## Context

Some products have needs that REST serves poorly. This record defines when another protocol may be used, so that a project does not choose one informally.

## When each alternative applies

| Protocol | Applies when | Does not apply when |
|---|---|---|
| GraphQL | Mobile or slow-network clients; aggregation-heavy backend-for-frontend; web, mobile and partner clients needing different shapes; content aggregation | The frozen auth core; flat CRUD; OpenAPI already serves as the contract; one client with simple data needs |
| gRPC | Service-to-service calls inside a microservices boundary; strict performance requirements; streaming | Anything browser-facing |
| WebSockets | Real-time push such as chat, live dashboards and presence, alongside REST | As a replacement for REST |

## Election mechanism

A project that wants one of these creates `03-architecture-decisions/NNNN-<protocol>-election-<project>.md`, using the next global number. That ADR must:

- cite ADR-0009;
- state which strengths from the table justify the election;
- record the accepted trade-offs (caching, per-field authorization, N+1 database queries, rate-limit estimation, toolchain cost);
- confirm the auth contract is preserved, or record what changes;
- for a mix with REST, state which routes or features use which protocol and how they compose;
- be reviewed and accepted.

Once accepted, it supersedes ADR-0008 for that project, or for the named surface in a mixed design. It does not change the company default.

## Consequences

- No GraphQL, gRPC or WebSocket dependency ships in the starters.
- An electing project takes on the extra tooling and operational cost.

## Changelog

- 2027-01-01: Accepted.
