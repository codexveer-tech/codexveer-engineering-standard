# Future Engineering Domains

This directory reserves a consistent place for separate engineering domains. Backend Engineering and Database Engineering are active with separate accepted domain decisions; the other listed domains remain reserved and do not inherit those technology choices.

Every domain starts as a proposal, not as an implied technology decision. When work begins, use [the domain pack template](../05-templates/domain-pack/) and complete the owner approval and source-review gates.

## Domain workstreams

| Domain | Status | Focus |
|---|---|---|
| [Backend engineering](backend/README.md) | **Active — Backend ADR-0002 accepted**; starter and cookbook implementation in progress | Service architecture, runtime and server-side application design |
| [Database engineering](database/README.md) | **Active — Database ADR-0001 accepted**; PostgreSQL 18.x default, MongoDB alternative by project election | Data modelling, transactions, indexing, migrations and backups |
| [API architecture](api/README.md) | Reserved | REST, GraphQL, webhooks, events and contract governance |
| [DevOps and cloud](devops-cloud/README.md) | Reserved | CI/CD, environments, deployment, infrastructure and operations |
| [AI engineering](ai-engineering/README.md) | Reserved | LLMs, agents, RAG, evaluations, safety and cost |
| [System design](system-design/README.md) | Reserved | Distributed systems, scale, resilience and consistency |
| [Security and observability](security-observability/README.md) | Reserved | Threat modelling, monitoring, incident response and auditability |
| [Mobile and desktop](mobile-desktop/README.md) | Reserved | Native platforms, desktop runtimes and cross-platform product design |

**Boundary:** Backend Engineering has an accepted Node 26 + Fastify 5.12.x domain baseline. Database Engineering independently accepts PostgreSQL 18.x as the default under Database ADR-0001; MongoDB 8.x is documented as an alternative elected only by project ADR under Database ADR-0002. The starter ships PostgreSQL only. API, cloud, enterprise identity and observability decisions remain separate. The frontend standard may describe its interfaces to these domains; it must not silently choose their implementation technologies.
