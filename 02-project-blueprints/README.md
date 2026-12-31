# Project Blueprints

Blueprints describe product problems, users, domain boundaries, acceptance criteria and product-specific risks. They are not universal architectures or production guarantees.

## Current product types

- [SaaS](saas/README.md)
- [Ecommerce](ecommerce/README.md)
- [Dashboard](dashboard/README.md)
- [CRM](crm/README.md)
- [AI platform](ai-platform/README.md)

## Backend service shapes

- [Backend blueprints](backend/README.md) — modular monolith HTTP API and asynchronous worker.

## Frontend architecture source

For any React + Vite implementation in a blueprint, follow [ADR-0002](../03-architecture-decisions/0002-frontend-architecture.md) and its two canonical guides. Do not duplicate frontend stack rules in individual blueprints.

## Blueprint contract

Every mature blueprint should include product requirements, users and acceptance criteria; rendering and deployment constraints; data classification and API assumptions; accessibility, security and performance needs; test and release strategy; optional capabilities with adoption triggers; and relevant ADRs.

Do not mark a blueprint as production-proven until a real project validates it.
