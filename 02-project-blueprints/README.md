# Project Blueprints

Blueprints describe a product-specific starting architecture. They are not universal architectures or production guarantees. Adapt each one to the real requirements and record meaningful deviations in an ADR.

## Current product types

- [SaaS](saas/README.md)
- [Ecommerce](ecommerce/README.md)
- [Dashboard](dashboard/README.md)
- [CRM](crm/README.md)
- [AI platform](ai-platform/README.md)

## Blueprint contract

Every mature blueprint should include:
- product problem, users and acceptance criteria;
- rendering/framework decision;
- frontend architecture and state ownership;
- API boundary assumptions without prescribing a backend;
- accessibility, security and performance requirements;
- test strategy, release gates and maintenance;
- optional capabilities with adoption triggers;
- an example project shape and associated ADRs.

Do not mark a blueprint as production-proven until a real project validates it.
