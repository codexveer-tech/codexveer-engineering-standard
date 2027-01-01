# API Contract & Distributed Practices

**Educational companion.** Nothing here is required unless ADR-0008 or a project ADR adopts it. Tiers: **Established** (widely proven), **Situational** (needs a specific problem), **Advanced** (needs an owner and operational maturity).

| Topic | Tier | Note |
|---|---|---|
| Path versus header versioning | Established | Paths are visible and easy to route; headers keep URLs stable but are easier to miss |
| Deprecation signals | Established | `Deprecation` (RFC 9745) and `Sunset` (RFC 8594) headers announce change and removal |
| Cursor versus offset at scale | Established | Large offsets scan skipped rows and shift under writes; cursors need a unique ordering |
| Idempotency stores | Established | A database unique constraint is the simplest guard; the `Idempotency-Key` header is still an IETF draft |
| Token bucket and sliding window | Situational | Bucket allows bursts; sliding window smooths them |
| OpenAPI tooling | Situational | Client generation, linting and breaking-change diffs |
| Problem Details (RFC 9457) | Situational | A standard error format to study; it is not our wire format |
| API gateways | Situational | Central limits and auth, at the cost of another moving part |
| Developer portals | Situational | Worth it with external consumers |
| GraphQL federation | Advanced | Composes schemas across teams |
| gRPC streaming | Advanced | Needs flow control and reconnection design |

Precedence is unchanged: [ADR-0008](../../03-architecture-decisions/0008-api-contract-openapi.md) > [API README](README.md) > normative guide. [ADR-0009](../../03-architecture-decisions/0009-api-protocol-alternatives.md) governs election.

## Learning example

- [Two people edit the same task](examples/two-people-edit-one-record.md): a version number and a 409, with code and a test.
