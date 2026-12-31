# Distributed Data & High-Scale Practices

**Status:** Educational companion — engine-agnostic  
**Precedence:** Database ADR-0001 > [Database cookbook shared rules](README.md) > engine-specific implementation guides. This document explains patterns and trade-offs; it does not add mandatory infrastructure or change the PostgreSQL default.

## Tier labels

- **Established:** broadly understood, proven practices that should be understood before production data is entrusted to a system.
- **Situational:** useful when a measured workload or product requirement justifies the additional complexity.
- **Advanced:** specialised patterns requiring deliberate operational ownership and testing.

## 1. Zero-downtime schema changes — Established

Use expand → migrate → contract when old and new application instances may overlap.

Add compatible structures first. Deploy code that can tolerate both versions. Backfill in bounded batches and monitor progress. Move reads/writes only after verification. Remove the old representation after all old binaries and rollback paths have expired.

Do not bundle destructive DDL with the first application release that stops writing the old field. A rollback plan must include the schema state, not only the application binary.

For PostgreSQL, consider lock levels, long table rewrites and concurrent index creation. For MongoDB, consider validator changes, index builds and mixed document versions.

## 2. Query tuning and explain plans — Established

Tune from representative workload evidence:
- PostgreSQL: EXPLAIN (ANALYZE, BUFFERS), rows estimated vs actual, sequential/index scans, sort/hash memory, buffer hits and lock waits.
- MongoDB: explain('executionStats'), COLLSCAN vs IXSCAN, keys/documents examined, returned docs and stage cardinality.

Start with query shape, projection and pagination before adding indexes. Avoid SELECT * and loading complete documents when only a small projection is needed. Test query plans with realistic data volume and distribution.

## 3. Connection pooling — Established

Connection pools limit concurrent database sessions and avoid a new TCP/TLS handshake for every query. Size them across the whole deployment, not one process at a time.

For PostgreSQL, pg pools have a per-process max. PgBouncer can multiplex clients, but transaction pooling changes session-state assumptions; avoid relying on connection-local settings outside a transaction.

For MongoDB, MongoClient maintains per-server pools. Configure maxPoolSize, waitQueueTimeoutMS, maxIdleTimeMS and server selection timeouts.

Bound queues and acquisition time. An unbounded wait queue can convert a short outage into memory exhaustion and a long recovery tail.

## 4. Read replicas and replica sets — Situational

PostgreSQL read replicas can offload read-heavy workloads, but replicas are usually asynchronous. A read immediately following a write may be stale. Route consistency-sensitive reads to the primary or use an explicit read-your-writes strategy.

MongoDB replica sets provide replication and failover, but a secondary read can be stale depending on read preference and read concern. Replica sets are also the normal foundation for multi-document transactions.

Replication is not backup: deletions, corruption and malicious writes replicate too.

## 5. Partitioning and sharding — Situational to Advanced

Partition PostgreSQL tables when measured table size, retention or query locality justifies it. Partition keys must match query/maintenance patterns; partitioning can make indexes, uniqueness and FK requirements more complicated.

Shard MongoDB only when measured scale/geo-write requirements need it. Shard-key choice affects distribution, hotspots, transaction coordination and query routing. Resharding is an operational project, not a configuration toggle.

Do not adopt partitioning or sharding because a roadmap predicts future traffic. Measure first.

## 6. Transactional outbox — Situational

A classic failure occurs when application state commits but publishing the event fails, or the event publishes but the database transaction rolls back. A transactional outbox stores both the business change and event intent in the same database transaction. A publisher later delivers pending events; consumers deduplicate by stable event ID.

This is at-least-once delivery in practice. Consumers must be idempotent, and operators need visibility into oldest pending event, retry count and poison messages.

The outbox schema/collection and transaction design are engine-specific; see the PostgreSQL guide for the relational approach. Do not introduce a broker until a real consumer/workflow justifies it.

## 7. Advisory locks and coordination — Advanced

PostgreSQL advisory locks can coordinate application-defined critical sections when a database row is not the natural lock target. Choose lock keys carefully, prefer transaction-scoped locks when possible, and ensure lock holders have bounded transaction duration.

Do not use advisory locks as a substitute for unique constraints, optimistic concurrency or correct transaction boundaries. A process crash, connection pool and lock lifetime must all be understood.

MongoDB commonly uses atomic conditional updates, leases and unique indexes rather than a universal cross-document advisory-lock primitive. Model ownership/lease expiry explicitly.

## 8. Row-Level Security at scale — Situational to Advanced

PostgreSQL RLS can provide defence in depth for shared multi-tenant tables, but it requires disciplined transaction-local tenant context, a non-owner runtime role and policy tests across pooled connections. A connection with missing tenant context should fail closed.

RLS does not remove application authorization. It also does not solve cross-tenant analytics, admin/support access or background-job identity by itself. Document privileged access and audit it.

MongoDB has no direct PostgreSQL-style RLS equivalent. Tenant filters must be applied by repository boundaries, and tests should ensure every query/update includes the correct tenant scope. Never accept a tenant filter object directly from an untrusted client.

## 9. Backups and restore at scale — Established

A mature data service needs:
- encrypted full/incremental backups or snapshots;
- point-in-time recovery where required;
- clear retention, legal hold and deletion policy;
- independent backup access controls;
- restore runbooks and verified recovery environments;
- regular restore drills with actual timing;
- evidence against the agreed RPO/RTO.

PostgreSQL PITR depends on base backups plus WAL retention/archiving. MongoDB backup/restore must account for replica-set or sharded-cluster consistency. Replica sets are not backups.

A restore drill should measure recovery, check row/document counts and integrity constraints, validate application access and document any data-loss window.

## 10. Data retention and deletion — Established

Retention is a product, regulatory and operational rule, not merely a TTL index. Define what expires, who approves deletion, how audit records are preserved, how backups age out and what happens under legal hold.

PostgreSQL often implements retention through bounded DELETE batches, partition drops or archival. MongoDB may use TTL indexes for data whose expiry semantics are precise. TTL deletion is asynchronous and should not be treated as an exact deadline.

## 11. Established / Situational / Advanced map

| Pattern | Tier | Why |
|---|---|---|
| Backups, restore drills and retention | Established | Data durability must be operationally proven |
| Query plan review and bounded pagination | Established | Prevents accidental full scans/unbounded reads |
| Connection pool limits and timeouts | Established | Protects database and service capacity |
| Expand → migrate → contract | Established | Safe compatibility across rolling releases |
| Read replicas / replica sets | Situational | Read scaling/failover trade-offs |
| Transactional outbox | Situational | Needed when durable event intent crosses boundaries |
| PostgreSQL partitioning | Situational | Useful after measured table/retention pressure |
| MongoDB sharding | Advanced | Requires shard-key and multi-region operations expertise |
| RLS at scale | Situational/Advanced | Defence in depth for shared multi-tenant tables |
| Advisory locks | Advanced | Requires explicit contention and lifecycle design |

## 12. Design questions before adding complexity

Before introducing any high-scale pattern, answer:
1. Which measured bottleneck or correctness requirement does it solve?
2. What consistency or freshness trade-off is acceptable?
3. Who operates it and what alerts signal failure?
4. How are migrations, rollback, restore and incident response tested?
5. Does the added moving part materially reduce total risk/cost?

Keep the modular monolith and one PostgreSQL database until evidence supports a more distributed data architecture. MongoDB is a project election, not an automatic second store.
