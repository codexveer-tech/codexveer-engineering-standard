# Future Engineering Domains

This directory holds only domains that have **not** been accepted yet. Accepted domains live in the top-level folders: see the [domain index](../README.md#domain-index).

Every domain starts as a proposal, not as an implied technology decision. When work begins, use [the domain pack template](../05-templates/domain-pack/) and complete the owner approval and source-review gates.

## Domain workstreams

| Domain | Status | Focus |
|---|---|---|
| [API architecture](api/README.md) | Reserved | REST, GraphQL, webhooks, events and contract governance |
| [DevOps and cloud](devops-cloud/README.md) | Reserved | CI/CD, environments, deployment, infrastructure and operations |
| [AI engineering](ai-engineering/README.md) | Reserved | LLMs, agents, RAG, evaluations, safety and cost |
| [System design](system-design/README.md) | Reserved | Distributed systems, scale, resilience and consistency |
| [Security and observability](security-observability/README.md) | Reserved | Threat modelling, monitoring, incident response and auditability |
| [Mobile and desktop](mobile-desktop/README.md) | Reserved | Native platforms, desktop runtimes and cross-platform product design |

**Boundary:** nothing here is an approved technology choice. API, cloud, enterprise identity and observability decisions remain open, and accepted standards must not silently make them.

## Promotion

When a domain is accepted, move it out of this folder in the same change: ADRs to `03-architecture-decisions/` (next global number), guides to `01-cookbooks/`, a standard pointer to `00-approved-standards/`, runnable code to `starters/`, and learning, reference and blueprint material to `04-`, `07-` and `02-`.
