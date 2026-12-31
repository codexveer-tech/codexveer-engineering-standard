# Blueprint — Asynchronous Worker Service

**Use when:** work is too slow or unreliable for a synchronous request, must run on a schedule, or needs controlled retries.

This blueprint is intentionally technology-neutral. Queue/broker, scheduler, storage and hosting choices belong to their own domains.

## Required decisions

- Work item identity and schema/version.
- Producer/consumer ownership.
- Delivery semantics and the idempotency strategy.
- Retryable versus permanent failures.
- Backoff, maximum attempts and poison-message handling.
- Dead-letter review and replay permissions.
- Concurrency, rate and resource limits.
- Timeout, cancellation and graceful shutdown.
- Observability: queue age, depth, attempts, success/failure and processing time.
- Data retention, privacy and audit requirements.

## Worker lifecycle

1. Receive an item and validate its runtime schema.
2. Establish correlation and idempotency context.
3. Verify authorization/ownership for externally triggered jobs.
4. Perform the application use case.
5. Persist completion or safe failure state.
6. Acknowledge only after the required durable outcome.
7. Retry only when safe; send permanent/poison failures to a controlled review path.

## Critical rule

Assume delivery may happen more than once. Exactly-once processing is not a safe assumption without a specifically proven system design. Use idempotent handlers and explicit deduplication where required.
