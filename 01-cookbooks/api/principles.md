# API Principles

These summarise [ADR-0008](../../03-architecture-decisions/0008-api-contract-openapi.md). Where they differ, the ADR wins.

1. **Contract first.** Agree the schema before writing the handler or the client.
2. **One source of truth.** TypeBox schemas generate OpenAPI. Nothing is described twice by hand.
3. **Version with discipline.** Add within a version; break only in a new one.
4. **One error shape.** Every failure is an `ApiError`.
5. **Safe to retry.** Creation and money-moving requests accept an idempotency key.
6. **Limits are part of the contract.** Clients are told the limit and when to retry.
7. **Security headers are part of the wire.** Helmet and an explicit CORS allowlist.
8. **Drift fails the build.** Contract tests compare real responses with the specification.
