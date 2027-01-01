# Operations and Scale Practices

**Educational only.** Nothing here is a default. Adopt a practice when a real need appears.

## Knowing it is broken

| Signal | First step | Later |
|---|---|---|
| Is it up? | An external check of `/health/live` | Alerting with a named person |
| What failed? | Platform logs | Error tracking, log search |
| Is it slow? | Platform metrics | Request timing and tracing |

Frequent uptime checks keep a sleeping free service awake and use its monthly hours.

## Recovery

- **Recovery point:** how much data may be lost.
- **Recovery time:** how long the service may be down.

Provider history protects against recent mistakes, not against losing the account. Keep an encrypted `pg_dump` somewhere else, and restore it on a schedule.

## Infrastructure as code

Start with the platform's own file. Use a general tool such as Terraform or OpenTofu when several providers or environments make manual setup error-prone.

## Release strategies

| Strategy | Use when |
|---|---|
| Replace | One instance, short gaps are fine |
| Rolling | Several instances |
| Blue-green | Instant switch back matters |
| Canary | Traffic is large enough to learn from a fraction |

## Before adding capacity

1. Measure.
2. Fix slow queries and missing indexes.
3. Use a larger instance.
4. Add instances, once sessions and rate limits are shared. The starter keeps sessions in PostgreSQL, but counts rate limits in each instance's memory.
5. Consider queues, caches or orchestration.

## Secrets

Give each environment its own. Rotate after a suspected leak and when someone leaves. A secret pushed to Git must be rotated, not only deleted.
