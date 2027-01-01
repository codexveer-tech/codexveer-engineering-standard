# Engineering Reference Library

This section is the quick-access companion to approved standards and architecture guides. Reference pages should be concise and actionable without creating a second source of frontend policy.

## Reference areas

- [Frontend/API boundary](frontend-api-boundary.md) — pointer to the binding frontend API and authentication contract.
- [Frontend release checklist](checklists/frontend-release.md) — pre-merge and release gate.
- [Backend API contract](backend-api-contract.md) — pointer to the server side of the same contract.
- [Backend release checklist](checklists/backend-release.md) — kickoff, endpoint and production readiness.
- [PR review checklist](checklists/pull-request-review.md) — review quality and scope.
- [React + Vite troubleshooting](troubleshooting/react-vite.md) — pointers to normative troubleshooting guidance.
- [Node + Fastify troubleshooting](troubleshooting/node-fastify.md) — first-response backend diagnostics.
- [Node + Fastify upgrade routine](migrations/node-fastify-upgrades.md) — runtime, framework and plugin upgrades.
- [Vite upgrade guide](migrations/vite-upgrades.md) — safe, version-aware upgrade routine.
- [Deployment release checklist](checklists/deployment-release.md) — before, during and after a release.
- [Deployment troubleshooting](troubleshooting/deployment.md) — likely causes by symptom.

- [Security release checklist](checklists/security-release.md) and [troubleshooting](troubleshooting/security.md).
- [Database change checklist](checklists/database-change.md) and [troubleshooting](troubleshooting/database.md).
- [API change checklist](checklists/api-change.md) and [troubleshooting](troubleshooting/api.md).

## Frontend authority

For React + Vite, follow [ADR-0002](../03-architecture-decisions/0002-frontend-architecture.md) and its normative Architecture Guide. The companion document is educational only. Do not duplicate frontend implementation rules here.
