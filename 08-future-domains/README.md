# Future Engineering Domains

This directory reserves a consistent place for domains that are part of the longer Codexveer engineering vision but are **not yet approved or implemented**.

Every domain starts as a proposal, not as an implied technology decision. When work begins, use [the domain pack template](../05-templates/domain-pack/) and complete the owner approval and source-review gates.

## Domain workstreams

| Domain | Status | Focus |
|---|---|---|
| [Backend engineering](backend/README.md) | **Foundation started** — framework proposal awaits owner review | Service architecture, runtime and server-side application design |
| [Database engineering](database/README.md) | Reserved | Data modelling, transactions, indexing, migrations and backups |
| [API architecture](api/README.md) | Reserved | REST, GraphQL, webhooks, events and contract governance |
| [DevOps and cloud](devops-cloud/README.md) | Reserved | CI/CD, environments, deployment, infrastructure and operations |
| [AI engineering](ai-engineering/README.md) | Reserved | LLMs, agents, RAG, evaluations, safety and cost |
| [System design](system-design/README.md) | Reserved | Distributed systems, scale, resilience and consistency |
| [Security and observability](security-observability/README.md) | Reserved | Threat modelling, monitoring, incident response and auditability |
| [Mobile and desktop](mobile-desktop/README.md) | Reserved | Native platforms, desktop runtimes and cross-platform product design |

**Boundary:** Backend Engineering is now an active workstream, but its Node + Fastify stack is only a proposed proof-of-concept path. The database, API, cloud and identity choices remain separate. The active frontend standard may describe its interface to these domains; it must not silently choose their implementation technologies.
