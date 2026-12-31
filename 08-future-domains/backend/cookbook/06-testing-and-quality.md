# 6. Testing and Quality

## Test layers

| Layer | What it proves | Typical tools |
|---|---|---|
| Unit | Domain rules and pure application behaviour | Vitest or Node test runner |
| HTTP integration | Route registration, validation, status, serialization and error mapping | Fastify inject |
| Persistence integration | Queries, transactions, migrations and isolation against a real engine | Database-specific test environment |
| Contract | Compatibility with consumers/providers | OpenAPI/schema and consumer contract tooling |
| End-to-end | A critical user/business flow across actual service boundaries | API/client-level E2E tools |

## What to test

- valid and invalid payloads, query strings and headers;
- response shape and absence of sensitive/internal fields;
- authentication missing, invalid and expired;
- authorization denied, wrong tenant and object-level access;
- not found, duplicate and state-conflict behaviour;
- validation and unexpected error envelopes;
- cancellation, dependency timeout and retry policy;
- idempotent command replay and concurrent updates;
- startup failure for invalid configuration and graceful shutdown.

## Fastify integration test pattern

Build the application without listening to a port. Use app.inject with method, URL and payload and assert status, headers and response body. Close the app after the test. This exercises routing and validation through Fastify's HTTP pipeline while remaining fast and deterministic.

## Test data

Use synthetic fixtures. Keep tests isolated and deterministic. Do not rely on production data or a developer's local database. Integration tests that require an external database should provision and reset an isolated environment.

## Quality gate

Typecheck, lint, unit tests, HTTP integration tests, production build and vulnerability review should run on pull requests. Add database integration tests once that dependency is selected. Measure coverage, but review meaningful assertions rather than optimizing only the percentage.
