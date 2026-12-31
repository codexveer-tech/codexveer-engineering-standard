# Blueprint — Modular Monolith HTTP API

**Use when:** a product needs one server-side API with multiple business capabilities, but does not yet require separately deployed services.

## Shape

- One deployable process and one API boundary.
- A composition root registers shared infrastructure and feature modules.
- Business capabilities own their domain/application behaviour.
- HTTP routes adapt transport requests into application use cases.
- Persistence is behind feature-owned adapters/contracts where it provides meaningful isolation.
- The database technology is selected only through the separate Database Engineering decision.

## Request lifecycle

1. Request enters the HTTP adapter.
2. Request ID and resource limits are applied.
3. Schema validates the transport payload.
4. Authentication establishes the principal.
5. Authorization checks the requested action/resource.
6. Application use case runs business rules and coordinates ports.
7. Transaction boundary commits or rolls back where persistence is involved.
8. Response DTO is validated/serialized.
9. Structured logs and metrics record safe operational context.

## Suggested code shape

    src/
      app/
      config/
      features/
        accounts/
          domain/
          application/
          infrastructure/
          http/
        tasks/
          domain/
          application/
          infrastructure/
          http/
      shared/
        auth/
        errors/
        observability/
      server.ts

Only create modules and layers used by the product. Do not add database adapters, identity integrations or queues merely because the template mentions them.

## Growth triggers

Consider extracting a service only when independent scaling, ownership, release cadence, fault isolation, compliance or data boundary requirements justify the network and operational cost.
