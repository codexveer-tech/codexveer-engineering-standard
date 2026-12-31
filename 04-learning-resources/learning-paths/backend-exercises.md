# Backend Exercises

Use synthetic data and the proposed Node + Fastify starter.

## Beginner

1. Add a GET route that returns a stable response schema.
2. Add a POST route with required/min/max validation.
3. Write an HTTP injection test for an invalid payload.
4. Return a consistent 404 error for a missing resource.

## Intermediate

1. Move a business rule out of the route handler into an application service.
2. Add a repository interface and in-memory adapter.
3. Add a request ID and redact authorization/cookie headers from logs.
4. Implement an object-level access check using a synthetic principal.
5. Add a test proving another tenant cannot access a resource.

## Advanced

1. Add idempotency to a side-effecting command.
2. Simulate a dependency timeout and implement bounded retry only for safe operations.
3. Add graceful shutdown with bounded in-flight work.
4. Add a contract test for a client-facing response schema.
5. Write an ADR comparing modular monolith and independent service extraction.

## Review rubric

- Correctness and status semantics.
- Runtime input and response validation.
- Authorization and tenant boundaries.
- Error safety and structured logging.
- Test quality, especially negative and failure paths.
- Operational behaviour and documentation.
