# Backend Engineering Checklists

## Project kickoff

- [ ] Product users, capabilities and acceptance criteria are written.
- [ ] Service boundary and synchronous/asynchronous work are identified.
- [ ] Runtime, framework and support window have been reviewed.
- [ ] Authentication model and authorization requirements are understood.
- [ ] Data classification, privacy, retention and tenancy are documented.
- [ ] Database, API, identity, hosting and observability owners are identified.
- [ ] Timeouts, traffic shape, latency and availability expectations are recorded.

## Endpoint review

- [ ] Method, resource path and status semantics are consistent.
- [ ] Path/query/header/body validation is explicit.
- [ ] Response schema limits the fields returned.
- [ ] Authorization checks resource ownership and tenant scope.
- [ ] Error responses are safe and stable.
- [ ] Pagination, idempotency and concurrency are addressed where needed.
- [ ] Rate/size/time limits protect expensive operations.

## Production readiness

- [ ] Runtime and dependency versions are supported and pinned.
- [ ] Environment configuration is validated at startup.
- [ ] Liveness/readiness semantics are clear.
- [ ] Logs are structured and secrets/PII are redacted.
- [ ] Timeouts, cancellation, retry and idempotency rules are explicit.
- [ ] Graceful shutdown and in-flight request handling are tested.
- [ ] Unit and HTTP integration tests pass.
- [ ] Database integration tests exist where persistence is used.
- [ ] Security, dependency and privacy reviews are complete.
- [ ] Deployment, rollback, backup/restore and operational owner are documented.
