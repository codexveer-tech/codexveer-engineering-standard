# Backend Engineering Cookbook

The cookbook teaches service engineering from foundations to production delivery. It is framework-aware where a concrete example helps, but principles should remain portable.

## Chapters

1. [Service foundations](01-service-foundations.md) — runtime, process and HTTP lifecycle.
2. [Modular monolith and feature modules](02-modular-monolith-and-feature-modules.md) — boundaries and dependency direction.
3. [HTTP APIs, schemas and errors](03-http-apis-validation-and-errors.md) — route design, JSON Schema, status semantics and error contracts.
4. [Authentication, authorization and tenancy](04-authentication-authorization-and-tenancy.md) — principal, permissions and isolation.
5. [Security, privacy and abuse controls](05-security-privacy-and-abuse-controls.md) — threat boundaries and safe defaults.
6. [Testing and quality](06-testing-and-quality.md) — unit, integration, contract and failure testing.
7. [Reliability, observability and delivery](07-reliability-observability-and-delivery.md) — config, logs, timeouts, health, shutdown and handover.

## How to use

Read the principles and technology selection first. Use the starter only as a small proof of concept. Project-specific blueprints and ADRs must record the selected database, identity provider, hosting and external-service decisions separately.
