# API Protocol Alternatives Guide

> **ALTERNATIVE — elect per [ADR-0009](../../03-architecture-decisions/0009-api-protocol-alternatives.md).** Use a section only after the project's election ADR is accepted.

## Same as the REST guide

Contract first, the frozen auth contract, safe errors with a stable code, explicit authorization, rate limits and contract tests. See the [REST + OpenAPI guide](Production-Ready%20REST%20%2B%20OpenAPI%20%2B%20TypeScript%20API%20Guide.md).

## GraphQL

- The schema is the contract; generate client and resolver types from it.
- Batch related reads with DataLoader, created per request, to avoid N+1 queries.
- Prefer persisted queries for caching and to restrict what clients may run.
- Authorize per field and object, not only at the endpoint.
- Limit depth and cost; put the `ApiError` code in `extensions`.

## gRPC

- Service-to-service only, never browser-facing.
- `.proto` files are the contract; never reuse a removed field number.
- Set deadlines on every call and propagate cancellation.
- Map errors to gRPC status codes and keep the stable application code in the details.

## WebSockets

- A complement to REST: keep commands and history in REST.
- Authenticate at the handshake and check the `Origin` header; re-check when the session expires or is revoked.
- Bound message size and send queues; drop or disconnect slow consumers.
- Define message types and versions in the contract, and how a client resumes after reconnecting.

## What differs

Wire format, toolchain, caching, rate-limit estimation and error transport all differ from REST. Record each in the election ADR.
