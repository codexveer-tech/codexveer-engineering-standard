# Distributed Backend & Runtime Engineering Practices

**Status:** Educational companion — non-normative  
**Authority:** [Backend ADR-0005](../../../03-architecture-decisions/0005-backend-architecture.md) and the [Production-Ready Node.js + Fastify + TypeScript Architecture Guide](Production-Ready%20Node.js%20%2B%20Fastify%20%2B%20TypeScript%20Architecture%20Guide.md) control implementation. This document explains concepts, trade-offs and failure modes; it does not mandate additional infrastructure.

This companion focuses on systems behaviour that becomes relevant as a backend grows. It deliberately does not repeat frontend rendering, browser state or client architecture from the frontend guides.

## 1. From a single process to a distributed system

A modular monolith is usually the best starting point: one deployable process, business capabilities separated by code boundaries, and a small number of dependencies. Distribution becomes useful when independent scaling, availability, ownership, compliance or deployment requirements justify its cost.

Once work crosses a process or network boundary, new failure modes appear:

- A request can time out after the remote side has completed the operation.
- A dependency can be slow while technically still available.
- Retries can multiply load and duplicate side effects.
- Events can arrive late, more than once or out of order.
- Two services can disagree temporarily about state.
- Deployments can run old and new schema versions simultaneously.
- Operators need correlation across multiple processes and queues.

A distributed architecture does not remove complexity. It moves complexity from in-process calls into networks, protocols, operations and data consistency.

## 2. Latency, deadlines and timeout budgets

Every outbound call should have a bounded timeout. A timeout is not merely a client preference: it prevents a slow dependency from consuming all local connections, memory or request slots.

Think in terms of an end-to-end deadline. If an incoming request has a 2-second budget and calls three dependencies sequentially, it cannot safely give each dependency 2 seconds. Reserve time for local work and response transmission, then allocate smaller budgets to the dependency calls.

Useful distinctions:

- **Connection timeout:** time allowed to establish the connection.
- **Request/response timeout:** time allowed for the operation to complete.
- **Deadline:** the latest useful completion time for the whole request.
- **Cancellation:** a signal that remaining work is no longer useful.

Propagate cancellation when the caller disconnects or its deadline expires. Do not continue expensive work merely because a server-side promise is still running.

## 3. Retries, backoff and retry amplification

Retry only when the failure is plausibly transient and the operation is safe to repeat. A retry policy should define:

1. Which errors are retryable.
2. Maximum attempts and total elapsed time.
3. Backoff schedule and jitter.
4. Whether the original operation is idempotent.
5. How operators can see exhausted retries.

Exponential backoff with jitter reduces synchronised retry bursts. A retry without a deadline can keep work alive long after the caller has given up. Retrying a non-idempotent payment, email, or resource creation can duplicate the side effect.

Avoid retries at every layer. If three nested layers each make three attempts, a single user request can generate up to 27 downstream attempts. Assign retry ownership to one boundary where possible.

## 4. Idempotency and duplicate delivery

Networks cannot always distinguish “the operation failed” from “the response was lost after the operation succeeded.” Clients, proxies and workers may retry.

For a side-effecting command, an idempotency key can allow repeated submissions to resolve to one logical operation. A sound design defines:

- Key scope (principal, tenant and operation).
- Retention window and reuse policy.
- Request fingerprint or payload conflict rule.
- Atomic relationship between the key and the side effect.
- Stored result returned for a legitimate duplicate.
- Behaviour when the first attempt is still in progress.

The key is not a substitute for a unique database constraint or transaction. Coordinate with Database Engineering before choosing a persistent implementation.

## 5. Concurrency and shared mutable state

Concurrency bugs arise when two operations read the same state and both make a decision based on an outdated value. Examples include inventory decrement, balance updates, job claiming and duplicate invitation creation.

Common control strategies include:

- **Optimistic concurrency:** compare a version/ETag on update and reject a stale write.
- **Pessimistic locking:** hold a lock while a critical operation runs; useful only when contention and lock duration are understood.
- **Unique constraints:** let the data store arbitrate duplicate identity/uniqueness.
- **Atomic state transitions:** update only when the expected current state still holds.
- **Serialised ownership:** a single worker or partition processes a given key in order.

A JavaScript event loop does not eliminate concurrency. Multiple asynchronous requests interleave, multiple Node processes run concurrently, and shared databases are accessed by many workers.

## 6. Queue and worker design

A background queue is useful when work is long-running, retryable, bursty or independent of the immediate request. It is not a default requirement for every API.

Before choosing a queue, decide:

- Who owns the job and its status.
- Whether the caller receives a job ID or a final response.
- How a job is deduplicated.
- Retry limit, delay, backoff and maximum age.
- Poison-message and dead-letter handling.
- Visibility timeout or lease behaviour.
- Cancellation and operator intervention.
- Ordering requirements and partition key.
- How deploys handle jobs created by older application versions.
- Metrics for queue depth, oldest job age, attempts and failures.

Assume delivery may be at least once unless the selected system and application design prove otherwise. Make handlers idempotent and record progress so a worker crash does not silently lose or double-apply work.

Do not add a broker or worker platform to the starter. Choose it only through a project-specific architecture decision.

## 7. Transactional outbox and event publication

A common failure occurs when an application commits database state, then crashes before publishing the event—or publishes the event and then fails to commit the state.

A transactional outbox stores the state change and an event record in the same database transaction. A separate publisher reads pending outbox records and sends them; consumers deduplicate by stable event ID.

The pattern improves atomic coordination between data changes and event intent, but it does not create exactly-once delivery. The publisher can deliver twice, consumers still need idempotency, and outbox cleanup/retention must be operated.

The outbox depends on database transaction behaviour and therefore needs a separate Database Engineering decision before implementation.

## 8. Caching and invalidation

A cache is a performance/availability trade-off, not the source of truth. Before introducing one, define:

- What is cached and who owns the canonical value.
- Cache key dimensions (tenant, user/permission scope, locale, version).
- TTL and acceptable staleness.
- Invalidation/update strategy.
- Behaviour during cache miss, outage or partial eviction.
- Stampede protection for popular keys.
- Whether cached data contains private or security-sensitive information.

A cache key that omits a tenant or permission dimension can become a data leak. A cache outage should not create unbounded database load. Start with request-scoped or process-local caching only where its limitations are understood; shared caches are a separate platform choice.

## 9. Circuit breakers and bulkheads

A circuit breaker can stop repeatedly calling a failing dependency. Typical states are closed (calls flow), open (calls fail fast), and half-open (a limited number of trial calls are allowed).

A breaker should use meaningful failure signals, a bounded open interval and careful recovery behaviour. A badly tuned breaker can reject healthy traffic or flap between states. It complements timeouts and bulkheads; it does not replace them.

A bulkhead limits how much capacity one dependency or workload can consume. Examples include per-dependency concurrency limits, bounded work queues and isolated worker pools. Bound the queue as well as the active concurrency; an unbounded queue merely moves the memory exhaustion point.

These are project-specific resilience patterns, not automatic libraries for every Fastify service.

## 10. Rate limiting and load shedding

Rate limiting controls request volume by an agreed identity or resource key. Choose the key carefully: IP-only limits can punish shared networks, while user-only limits may not protect unauthenticated expensive endpoints.

Load shedding rejects lower-priority work when service capacity is exhausted, protecting critical paths from total failure. Useful controls include maximum body size, bounded concurrency, per-route limits, dependency budgets and clear 429/503 responses.

An in-process counter is local to one process and resets on restart. Multiple instances need a shared store, gateway or platform-level limit if a global quota is required.

## 11. Observability across service boundaries

Three complementary signals help explain behaviour:

- **Logs** describe discrete events and error context.
- **Metrics** describe aggregate behaviour over time.
- **Traces** connect work across processes and dependencies.

A request ID helps support a single service. A trace context helps connect spans across services. Do not put user-provided or secret values into trace baggage.

Start with questions an operator must answer: Is the service receiving traffic? Is latency rising? Which dependency is slow? Are errors concentrated on a route, tenant or release? Are jobs accumulating? Which release introduced the change?

Avoid high-cardinality metric labels such as raw user IDs, full URLs or arbitrary request values. Apply access control, redaction and retention to telemetry. The backend architecture does not select an organisation-wide observability vendor.

## 12. Graceful degradation and dependency failure

A dependency failure should have a deliberate effect on each route:

- **Fail closed** for identity, authorization, financial correctness and other security-critical decisions.
- **Use stale data** only when the product accepts it and the source/age are visible.
- **Return partial results** only when the contract clearly defines partial success.
- **Queue work** only where asynchronous acceptance and later completion are part of the product contract.
- **Reject early** when the remaining request budget cannot produce a useful result.

Do not silently substitute empty data for a failed dependency. A false success can be more damaging than a clear error.

## 13. Deployments, compatibility and migrations

Distributed components rarely upgrade simultaneously. Consumers and providers may run different releases during rollout.

Prefer additive contract changes first: add optional fields or endpoints, deploy consumers that tolerate them, then remove deprecated behaviour only after usage evidence and an announced compatibility window. Version event schemas and preserve consumer compatibility.

For data changes, use an expand/migrate/contract sequence: add compatible structures, deploy code that can read old and new forms, backfill, switch writes/reads, then remove obsolete structures in a separately verified change. The exact migration mechanism belongs to Database Engineering.

A rollback must be considered alongside forward migration. Reverting application code does not automatically revert a schema change safely.

## 14. Failure-oriented testing

A distributed system should be tested for failure as well as success:

- dependency timeout and connection refusal;
- duplicate delivery and duplicate command submission;
- delayed and out-of-order event arrival;
- worker crash and lease expiry;
- partial completion and lost response;
- exhausted retries and dead-letter handling;
- concurrency races and stale updates;
- cache miss, cache outage and stale values;
- mixed-version compatibility;
- shutdown while work is in flight.

Use deterministic fakes for most unit tests and real isolated dependencies for integration tests when required. Do not build a large test platform before a real dependency exists.

## 15. Choosing when not to distribute

Keep the service as a modular monolith when one deployable unit meets latency, capacity, availability and ownership requirements. Do not add a broker, cache, service mesh, distributed lock, event sourcing, CQRS, multi-region topology or tracing platform to make an architecture diagram look complete.

The decision to distribute should answer:
- Which measured constraint does this solve?
- Which new failure modes does it introduce?
- Who owns operations and on-call?
- How will compatibility and data consistency be maintained?
- How will the system be tested and rolled back?
- What is the total cost of the new moving parts?

A clear in-process boundary is often the right preparation for a future service boundary. It is not a promise that extraction will be free.
