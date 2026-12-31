# MongoDB Alternative Guide

<badge>ALTERNATIVE — ELECT PER ADR-0007</badge>

**Use only after a project ADR cites and is accepted under [Database ADR-0007](../../03-architecture-decisions/0007-database-mongodb-alternative.md).** See [Database cookbook README](README.md) for shared rules that still apply.

**Precedence:** Database ADR-0006 (default) > shared cookbook README > this engine guide. ADR-0007 defines when the MongoDB alternative may be elected. This guide does not itself elect MongoDB or change the starter.

## 1. Purpose and bounded baseline

This guide is ready for a project that has elected MongoDB. The documented compatibility target is MongoDB 8.x (8.0 series), with latest supported patch required at implementation time. MongoDB 9.0 is current overall; a new project should explicitly review whether 9.x is a better supported choice before writing its election ADR.

Default ODM: Mongoose 9.x. Use the official MongoDB Node.js driver instead only when the project records why lower-level driver access is required. Do not mix multiple ODM abstractions inside one feature.

## 2. Folder layout

~~~text
src/
  db/
    mongo/
      schemas/
        index.ts
      client.ts
  features/
    auth/
      domain/
      application/
      infrastructure/
        mongoUserRepository.ts
        mongoSessionRepository.ts
    <feature>/
      domain/
      application/
      infrastructure/
        mongo<Feature>Repository.ts
migrations/
  001_create_initial_collections.js
migrate-mongo-config.js
~~~

Project-specific migration directory/configuration may be adjusted by an accepted project ADR. Database client/schema files must never import features. Feature repositories remain with their owner feature.

## 3. Mongoose schema definition

Use explicit schemas, required fields, allowlisted values and deliberate collection names. Enable timestamps only when the project needs them. Do not allow arbitrary client objects to become stored documents.

~~~ts
import { Schema, model } from 'mongoose';

const userSchema = new Schema({
  email: { type: String, required: true, lowercase: true, trim: true },
  name: { type: String, required: true },
  role: { type: String, enum: ['admin', 'user', 'manager'], required: true },
  passwordHash: { type: String, required: true },
}, { timestamps: true, strict: 'throw' });

userSchema.index({ email: 1 }, { unique: true, name: 'users_email_unique' });

export const UserModel = model('User', userSchema);
~~~

Mongoose schema validation is an additional persistence boundary, not a replacement for HTTP runtime validation or application invariants. Do not expose Mongoose documents as HTTP DTOs.

## 4. ObjectId and stable identity

ObjectId is the default MongoDB primary key. Use UUIDv7 only where an accepted project decision needs stable identifiers across stores or public contracts. Do not convert identifier types opportunistically; document migration and compatibility impacts.

The session model preserves the PostgreSQL auth security rule: generate an opaque random session ID and store only its SHA-256 hash. Store hashed access/refresh credentials; never store raw tokens.

## 5. migrate-mongo migrations

Use migrate-mongo or an equivalent reviewed migration runner. Migrations must be ordered, immutable after shared-environment application and safe to observe/retry.

- Commit the migration config and each migration.
- Use bounded data backfills and explicit read/write compatibility windows.
- Make migrations idempotent where practical; record completion in the migration collection.
- Test from an empty database and from the prior release.
- Production migrations run with a migration-capable identity; the app runtime receives least privilege.
- Never use an unreviewed schema synchronization command against shared/prod databases.

Example migration shape:

~~~js
module.exports = {
  async up(db) {
    await db.collection('users').createIndex({ email: 1 }, { unique: true, name: 'users_email_unique' });
  },
  async down(db) {
    await db.collection('users').dropIndex('users_email_unique');
  },
};
~~~

## 6. Transactions: pass the session explicitly

Single-document writes are atomic. A workflow that changes more than one document and requires all-or-nothing semantics uses a multi-document transaction. Every operation in that transaction must receive the same session. Use a replica set or sharded cluster; do not expect a standalone server to provide multi-document transaction semantics.

~~~ts
const session = await mongoose.startSession();
try {
  await session.withTransaction(async () => {
    await SessionModel.create([{ ...sessionDocument }], { session });
    await AuditModel.create([{ event: 'auth.session.created', actorId: userId }], { session });
  });
} finally {
  await session.endSession();
}
~~~

Do not start external network work inside the transaction. Keep transactions short and retry only according to the driver's transient transaction error guidance. The session argument must be passed explicitly to each operation; an omitted session silently breaks atomicity.

## 7. Indexes and query patterns

Use createIndex or Mongoose schema index definitions. Design indexes from real filters, sorts and uniqueness requirements.

- Create a unique index for normalized email.
- Index session credential hashes uniquely, expiry for cleanup, and userId for session management.
- Use compound indexes in the same leading-key order as common filters and sort.
- Keep index names explicit and track them in migrations.
- Avoid unbounded array growth; high-cardinality child records belong in their own collection where aggregate size/update patterns require it.
- Review explain('executionStats') with representative data.
- Shard-key and compound-index design require production query distributions, not guessed values.

There are no foreign keys. Add application validation and tests for reference existence, ownership, cascade cleanup and concurrent deletion.

## 8. MongoClient pooling

Create one long-lived MongoClient per process and reuse its connection pool. Do not construct a new client per request or repository call.

- Configure maxPoolSize, minPoolSize, maxIdleTimeMS, serverSelectionTimeoutMS and waitQueueTimeoutMS to explicit bounded values.
- Use a TLS-enabled connection string for remote deployments.
- Reuse the same client/session for transaction operations.
- Close the client during graceful shutdown.
- Configure a connection budget across all replicas and workers; avoid multiplying an excessive per-process pool.

If Atlas or a managed host is used, document provider-specific connection limits in the project operations plan; no hosting provider is selected by this guide.

## 9. Repository ports

Ports stay in feature domain/application code. Mongoose/driver repositories live in that feature's infrastructure folder.

Return domain values or DTO-shaped objects, not Mongoose documents or driver cursors. Map ObjectId consistently at the repository boundary. Filter fields and operators through allowlists; never pass an untrusted request object directly to find(), aggregate() or update operators.

Avoid cross-feature collection lookups. Same-feature aggregation pipelines are allowed when they implement that feature's read model and are covered by query/permission tests.

## 10. Testcontainers

Use Vitest and @testcontainers/mongodb. If tests need multi-document transactions, the container must be configured as a replica set; a standalone MongoDB container is not sufficient.

~~~ts
import { MongoDBContainer } from '@testcontainers/mongodb';

const mongo = await new MongoDBContainer('mongo:8.0').start();
// Use the container connection string for an isolated Mongoose/MongoClient test.
~~~

Test indexes, uniqueness conflicts, schema validation, migration ordering, transaction rollback, duplicate requests, missing references, owner checks, pool cleanup and the auth login/refresh/logout path. Test both replica-set transaction success and failure rollback.

## 11. No cross-collection references by default

Prefer embedded documents for bounded sub-entities that are always read/written with their aggregate. Use references for independently owned/lifecycle-managed entities, but resolve and authorise those references in the application. Do not create ad hoc cross-feature $lookup pipelines. Cross-feature query requirements need an explicit read-model/API boundary.

## 12. Security and least privilege

- Argon2id password hashes.
- SHA-256 hashes of opaque session and refresh credentials.
- Separate migration and runtime database users; runtime cannot create users, roles, indexes or collections.
- TLS, secret injection and credential redaction.
- Use allowlisted projections and update fields; prevent mass assignment and operator injection.
- Bound document size, query complexity, aggregation stages and max execution time.
- Audit security-sensitive writes.
- No raw auth payload or token values in logs.

## 13. Backups, retention and recovery

Define backup schedule, consistency, point-in-time recovery capability, encryption, retention and restore drills. For replica sets, distinguish replication from backup; replication copies logical deletion and corruption too. For sharded clusters, backup/restore must account for config metadata and cross-shard consistency. Document RPO/RTO in the project operations plan.

## 14. Error mapping

Map known duplicate-key conflicts (for example, MongoDB duplicate key code 11000) to 409 with a safe public code/message. Map invalid references or schema-validation failures to 400 where they reflect client input. Map missing resources to 404. Do not expose index names, collection names, raw server messages or document data in ApiError.

## 15. Same as the PostgreSQL guide

The following rules are shared and still apply:
- feature-owned schema/collection boundaries and no src/db-to-feature imports;
- ports in backend features and engine repositories in infrastructure;
- frozen authentication contract and server-side authorization;
- Argon2id, hashed opaque session/refresh credentials and least privilege;
- Vitest + Testcontainers, migration tests and failure-path tests;
- hard-delete-plus-audit default unless a project requirement justifies soft delete;
- expand/migrate/contract, backup/restore evidence and safe error mapping.

See [Production-Ready PostgreSQL + Drizzle Guide](Production-Ready%20PostgreSQL%20%2B%20Drizzle%20Guide.md) for the canonical shared rules and relational implementation detail.

## 16. Different from the PostgreSQL guide

| Concern | PostgreSQL default | MongoDB elected path |
|---|---|---|
| Data model | Relational tables and constraints | Document collections and schema validation |
| ORM/driver | Drizzle + pg | Mongoose 9 or official MongoDB driver |
| Primary key | UUIDv7 | ObjectId by default; UUIDv7 by decision |
| Migrations | Drizzle Kit SQL migrations | migrate-mongo or equivalent |
| Transactions | SQL transactions through Drizzle/node-postgres | Explicit ClientSession passed to every multi-document operation |
| Relationships | Foreign keys and same-feature JOINs | Application-managed references; no FK enforcement |
| Indexes | CREATE INDEX and relational query plans | createIndex/compound indexes and explain('executionStats') |
| Local integration test | @testcontainers/postgresql | @testcontainers/mongodb; replica set for transactions |

## 17. Operational and release checklist

- [ ] Accepted project election ADR cites Database ADR-0007.
- [ ] Workload evidence identifies the exact MongoDB strength being used.
- [ ] Trade-offs and no-FK integrity work are assigned to owners.
- [ ] Authentication contract is preserved or separately proposed.
- [ ] Schema validation, migrations and indexes are committed.
- [ ] Every multi-document auth/audit operation passes the same session.
- [ ] Replica-set/transaction test coverage is enabled where needed.
- [ ] Backup/restore and RPO/RTO are documented and tested.
- [ ] Runtime/migration roles, TLS and connection pool limits are reviewed.

## 18. Related default and election decisions

PostgreSQL remains the company default under [Database ADR-0006](../../03-architecture-decisions/0006-database-default-postgresql.md). This alternative is not a second default. Use it only where the accepted project election ADR makes the MongoDB path normative for that project or specified feature set.

## 19. Decisions log

| Decision | MongoDB path | Review trigger |
|---|---|---|
| Server | MongoDB 8.0 series, latest supported patch | Major version or lifecycle changes |
| ODM/driver | Mongoose 9; native driver by project ADR | Performance, abstraction or driver compatibility |
| Migrations | migrate-mongo or reviewed equivalent | Migration/rollback safety needs |
| Tests | Vitest + Testcontainers MongoDB replica set for transactions | Container or replica topology changes |
| Primary key | ObjectId; UUIDv7 by project ADR | Cross-store identity/public contract |
| Session | SHA-256 hash of opaque random ID | Auth/security contract change |
| References | Same-feature references only by default | Cross-feature read-model requirement |
| Election | Accepted project ADR required | Scope, workload or engine changes |

