# DevOps and Cloud

**Domain status:** Active · **Decisions:** [ADR-0010](../../03-architecture-decisions/0010-deployment-architecture.md) (requirements), [ADR-0011](../../03-architecture-decisions/0011-hosting-options.md) (choices)

This domain covers how the accepted stack is built, released, hosted and recovered. It works with any provider, for study or for a real service.

> **What exists today:** decisions and guides. The backend starter ships a container file and release tools. A Render Blueprint for the free demo is written but not yet applied; nothing is deployed. See [readiness](Production-Ready%20Deployment%20Guide.md#starter-readiness).

## Boundary

| Decided here | Decided elsewhere |
|---|---|
| Packaging, environments, releases, configuration | Backend framework ([ADR-0005](../../03-architecture-decisions/0005-backend-architecture.md)) |
| Hosting choices, domains | Database engine ([ADR-0006](../../03-architecture-decisions/0006-database-default-postgresql.md)) |
| Backup, restore, rollback | API contract ([ADR-0008](../../03-architecture-decisions/0008-api-contract-openapi.md)) |
| Health checks and logs | Organisation-wide observability and security |

## Start here

| I am… | Read |
|---|---|
| New to deployment | [Principles](principles.md), then the [learning path](../../04-learning-resources/learning-paths/devops-cloud.md) |
| Choosing a host | [Hosting options and costs](Hosting%20Options%20and%20Costs.md) |
| Doing a first release, or rolling one back | [Worked example: first release](examples/first-release.md) |
| Deploying the free demo | [Render and Neon runbook](Render%20and%20Neon%20Runbook.md) |
| About to deploy | [Deployment guide](Production-Ready%20Deployment%20Guide.md) and [release checklist](../../07-reference/checklists/deployment-release.md) |
| Fixing a broken deploy | [Troubleshooting](../../07-reference/troubleshooting/deployment.md) |

## Guides

| Document | Authority |
|---|---|
| [Deployment guide](Production-Ready%20Deployment%20Guide.md) | Normative |
| [Principles](principles.md) | Summary of ADR-0010 |
| [Hosting options and costs](Hosting%20Options%20and%20Costs.md) | Explains ADR-0011 |
| [Render and Neon runbook](Render%20and%20Neon%20Runbook.md) | Worked example of the reference hosts |
| [Operations and scale](Operations%20and%20Scale%20Practices.md) | Educational only |
| [Technology selection](../../00-approved-standards/devops-technology-selection.md) | Comparison record |

## Precedence

ADR-0010 and ADR-0011 > this README > guides. A project may choose another host without a new ADR if it meets ADR-0010.
