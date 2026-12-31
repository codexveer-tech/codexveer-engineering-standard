# 2. Modular Monolith and Feature Modules

## Start with one service boundary

A modular monolith is one deployable service whose modules own distinct business capabilities. It offers a place to enforce code ownership without introducing network failure, distributed transactions or multi-service operations too early.

## Module contract

Each module should expose a small public surface: use cases or application services; request/response contracts needed by other modules; and events only where asynchronous decoupling has a reason.

Keep its domain objects, persistence adapters and route internals private. Do not allow arbitrary imports into another module's internal folders.

## Dependency direction

    HTTP / queue / scheduler adapters
                  |
                  v
           Application use cases
                  |
                  v
           Domain rules and ports
                  ^
                  |
           Infrastructure adapters

The domain should not import Fastify, an ORM or cloud SDKs. Infrastructure implements ports; the application coordinates them.

## Avoid premature abstraction

- Do not add repository interfaces around every trivial read just to satisfy a pattern.
- Do not create generic base services that hide domain behaviour.
- Do not use a service locator or global mutable container.
- Do not let HTTP request/response objects leak into domain rules.
- Do not split a module into a separate service without a measurable reason.

## When to consider service extraction

Consider an independent service when a capability has clear data ownership and needs independent scaling, deployment, fault isolation, compliance boundary or team ownership. Record the operational consequences: network calls, authentication between services, retries, observability, schema evolution, deployment coordination and data consistency.
