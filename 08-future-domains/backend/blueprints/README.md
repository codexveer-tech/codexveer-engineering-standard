# Backend Project Blueprints

Blueprints describe starting shapes for backend products. They are not universal architectures or production guarantees.

## Current blueprints

- [Modular monolith HTTP API](modular-monolith-api.md) — one deployable API with business-capability modules.
- [Asynchronous worker service](async-worker.md) — background processing with bounded concurrency and retry/idempotency requirements.

## Blueprint contract

Every project blueprint should record:
- product requirements, users and acceptance criteria;
- runtime and framework decision with alternatives;
- service boundary and module ownership;
- authentication and authorization assumptions;
- API contract and versioning requirements;
- persistence and transaction requirements without choosing a database prematurely;
- security/privacy classification and retention;
- failure modes, timeouts, retries and idempotency;
- test strategy, CI gates, deployment and rollback;
- ADRs, owners and review triggers.

Use a project-specific ADR whenever the generic blueprint is adapted materially.
