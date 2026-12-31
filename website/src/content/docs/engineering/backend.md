---
title: Backend Engineering
description: Service architecture, Node runtime evaluation, API implementation, security, reliability and learning resources.
---

Backend Engineering is the next active engineering workstream. It is being developed as a separate domain so frontend, backend, database, API, DevOps and security standards can evolve without silently choosing technologies for one another.

## Start with the principles

- [Backend engineering principles](/source/08-future-domains/backend/00-backend-engineering-principles/)
- [Technology selection and framework comparison](/source/08-future-domains/backend/01-technology-selection/)
- [Backend cookbook](/source/08-future-domains/backend/cookbook/)

## Proposed starter

The first proof of concept evaluates Node.js 26 LTS + TypeScript + Fastify 5, JSON Schema/TypeBox, Pino logging and Fastify HTTP injection tests.

<badge color="warning">Proposed technology choice — owner review required</badge>

[Open the Node + Fastify starter](/source/08-future-domains/backend/starters/node-fastify/)

The starter uses in-memory data only. No production database, identity provider, cloud, broker or hosting platform is selected.

## Learning and reference

- [Backend learning path](/source/08-future-domains/backend/learning/learning-path/)
- [Practical exercises](/source/08-future-domains/backend/learning/exercises/)
- [Backend checklists](/source/08-future-domains/backend/reference/checklists/)
- [Troubleshooting](/source/08-future-domains/backend/reference/troubleshooting/)

## Decision boundary

The database, API governance, cloud/DevOps, identity and observability platforms remain separate domains. A project should record its own choices in an ADR and must not treat this proposal as an approved company default.
