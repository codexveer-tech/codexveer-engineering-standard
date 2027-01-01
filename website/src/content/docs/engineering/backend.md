---
title: Backend Engineering
description: Accepted Node.js + Fastify baseline, guides, starter, learning and reference material.
---

Backend Engineering has an accepted domain baseline. It is not a company-wide framework mandate for every service.

## Decide and implement

- [ADR-0005 — Backend architecture](/source/03-architecture-decisions/0005-backend-architecture/)
- [Backend cookbook](/source/01-cookbooks/backend/node-fastify/)
- [Technology selection and framework comparison](/source/00-approved-standards/backend-technology-selection/)
- [Engineering principles (proposed foundation)](/source/01-cookbooks/backend/node-fastify/backend-engineering-principles/)
- [Service blueprints](/source/02-project-blueprints/backend/)

## Starter

The [Node + Fastify starter](https://github.com/codexveer-tech/codexveer-engineering-standard/tree/main/starters/node-fastify) persists users, sessions, audit events and tasks in PostgreSQL. It is a reference implementation, not a production deployment.

## Learning and reference

- [Backend learning path](/source/04-learning-resources/learning-paths/backend-engineering/)
- [Practical exercises](/source/04-learning-resources/learning-paths/backend-exercises/)
- [Backend checklists](/source/07-reference/checklists/backend-release/)
- [Troubleshooting](/source/07-reference/troubleshooting/node-fastify/)

## Decision boundary

Persistence is decided separately in [Database Engineering](/engineering/database/). Deployment is decided in [DevOps and Cloud](/engineering/devops/). Identity and observability platforms are not yet standardised.
