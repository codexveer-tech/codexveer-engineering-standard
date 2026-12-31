# 7. Reliability, Observability and Delivery

## Configuration and startup

Validate configuration once at startup. A service that is missing a required setting should fail clearly rather than run in a partially configured state. Do not print secret values in startup logs.

## Health semantics

- **Liveness:** process is alive and should not be restarted.
- **Readiness:** the instance can accept work under the project's policy.
- **Startup:** optional signal for slow initialization.

A readiness check may consider essential dependencies, but do not fan out expensive checks on every probe. Avoid exposing version, topology or secret information publicly.

## Timeouts, retries and cancellation

Set explicit connection and request timeouts for downstream systems. Propagate cancellation when callers disconnect or deadlines expire. Retry only transient failures and only where the operation is safe to repeat. Use bounded exponential backoff with jitter; do not amplify an outage by retrying indefinitely.

For commands with side effects, idempotency must be designed before retry is enabled.

## Graceful shutdown

On SIGTERM/SIGINT:
1. mark the instance unready;
2. stop accepting new work;
3. allow in-flight requests and jobs to finish within a deadline;
4. close application dependencies;
5. exit within the platform's termination grace period.

Ensure the hosting platform's termination timeout is long enough for the service policy.

## Structured logs

Use structured logs and a request ID. Include method, route template, status, duration and safe principal metadata where appropriate. Redact tokens/cookies/passwords and avoid full payload logging. Keep error details in logs, not public responses.

## Metrics and traces

Monitor request volume, latency percentiles, error rate, saturation, downstream dependency timeouts, queue age/depth and job outcomes. Add distributed tracing when there are meaningful service boundaries. Do not adopt a vendor before the Observability domain has made that decision.

## Delivery and operations

Every service should have a supported runtime and reproducible lockfile; validated environment configuration; health/readiness and shutdown behaviour; build, test and security CI; deployment and rollback instructions; owner/on-call/support path; backup/restore responsibility for durable state; dependency and runtime upgrade policy; and operational runbook and handover.

Hosting, container, infrastructure and CI/CD provider decisions remain in DevOps/Cloud Engineering.
