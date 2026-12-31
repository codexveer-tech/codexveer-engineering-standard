# API Technology Selection

**Status:** Accepted · **Decisions:** [ADR-0008](../03-architecture-decisions/0008-api-contract-openapi.md) (default), [ADR-0009](../03-architecture-decisions/0009-api-protocol-alternatives.md) (alternatives) · **Last reviewed:** 1 January 2027

REST described by OpenAPI 3.1 is the default. GraphQL, gRPC and WebSockets are elected per project.

| Style | Use when | Do not use when | Main cost |
|---|---|---|---|
| REST + OpenAPI 3.1 | Default for browser and partner APIs | — | Some over- or under-fetching |
| GraphQL | Several clients need different shapes; aggregation-heavy backend-for-frontend | Flat CRUD, one simple client, the auth core | Caching, per-field authorization, N+1 queries |
| gRPC | Service-to-service calls with strict performance or streaming needs | Anything browser-facing | Protocol toolchain and debugging |
| WebSockets | Real-time push alongside REST | Request/response work | Connection state, backpressure, scaling |

## Sources to re-check at adoption

- OpenAPI: https://spec.openapis.org/oas/latest.html
- Fastify Swagger: https://github.com/fastify/fastify-swagger
- GraphQL: https://graphql.org/learn/
- gRPC: https://grpc.io/docs/
- WebSocket protocol: https://www.rfc-editor.org/rfc/rfc6455
