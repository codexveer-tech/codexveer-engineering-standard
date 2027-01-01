# DevOps Technology Selection

**Status:** Record of accepted decisions · **Decisions:** [ADR-0010](../03-architecture-decisions/0010-deployment-architecture.md), [ADR-0011](../03-architecture-decisions/0011-hosting-options.md) · **Last reviewed:** 1 January 2027

This page summarises the two ADRs and adds no rule of its own. Where it differs, the ADR wins.

| Concern | Selected | Why | Not selected as a default |
|---|---|---|---|
| Backend packaging | Container image from a `Dockerfile` | Moves between hosts unchanged | Host-specific functions, which tie code to one provider |
| Frontend delivery | Static files | Cheap and portable | Server rendering for the Vite app |
| Reachability | One origin, `/api/*` forwarded | The CSRF cookie stays readable | Separate app and API sites |
| Database | PostgreSQL 18 by connection string | Already accepted in ADR-0006 | A provider-specific database API |
| Reference hosts | Render and Neon free plans | No cost to study | Any single host as a requirement |
| CI | GitHub Actions, affected areas only | Already in use | A second CI service |
| Orchestration | None | One container is enough | Kubernetes |
