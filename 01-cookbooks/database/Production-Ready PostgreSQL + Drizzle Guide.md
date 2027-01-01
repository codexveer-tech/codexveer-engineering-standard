# Production-Ready PostgreSQL + Drizzle Guide

**Status:** Normative default-engine implementation guide  
**Precedence:** Database ADR-0006 > [Database cookbook shared rules](README.md) > this guide.  
**Default:** PostgreSQL 18.x with Drizzle ORM and node-postgres through @fastify/postgres.

## How to read this guide

**Why it exists.** Data outlives code. A careless schema change or a missing backup costs far more than a bug in a page.

Read sections 1 to 6 before your first schema change. Section 17 is the release checklist and section 19 records the decisions.

## 1. Purpose and baseline

This guide implements Database ADR-0006. The default stack is PostgreSQL 18.x, Drizzle ORM using its node-postgres adapter, pg through Fastify's @fastify/postgres plugin, Drizzle Kit migrations, Vitest and Testcontainers.

PostgreSQL 19 is the newest major release as of January 2027. The repository deliberately retains PostgreSQL 18.x as the requested compatibility baseline; PostgreSQL 18 remains supported. Before starting a new long-lived production project, review the PostgreSQL versioning policy and record a major-version decision rather than silently changing this default.

The database code is separate from the backend framework. Backend features own repository ports; database-specific implementation code remains in the feature's infrastructure layer.

## 2. Folder layout

The Drizzle Kit configuration is at the starter root:

~~~text
node-fastify/
  drizzle.config.ts
  src/
    db/
      client.ts
      migrate.ts
      schema/
        index.ts
        auth.schema.ts
        tasks.schema.ts
      migrations/
        meta/
        0000_*.sql
    features/
      auth/
        domain/
        application/
        infrastructure/
          drizzle-user-repository.ts
          drizzle-session-repository.ts
      tasks/
        domain/
        application/
        infrastructure/
          drizzle-task-repository.ts
~~~

The schema registry imports/re-exports schema modules. It does not contain feature workflows, repository interfaces or routes. Each feature owns its own schema file and repositories.

## 3. Drizzle configuration

Use a root drizzle.config.ts, for example:

~~~ts
import { defineConfig } from 'drizzle-kit';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is required for Drizzle Kit.');

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema/index.ts',
  out: './src/db/migrations',
  dbCredentials: { url },
  strict: true,
  verbose: true,
});
~~~

Keep the real URL in the environment or approved secret-injection platform. Never commit credentials. The application pool is created by @fastify/postgres; Drizzle uses the plugin-owned pg Pool through drizzle-orm/node-postgres.

## 4. Schema definition

Use Drizzle's PostgreSQL schema primitives and strongly typed columns. Name database columns explicitly in snake_case and map them to TypeScript properties consistently.

### The starter's tables

```mermaid
erDiagram
  users ||--o{ sessions : has
  sessions ||--o{ used_refresh_tokens : remembers
  users |o--o{ audit_logs : "acted in"
  tasks {
    uuid id PK
    varchar title
    boolean completed
  }
  login_attempts {
    varchar email_hash PK
    integer attempts
  }
```

Deleting a user removes their sessions; audit rows stay, with the actor left empty. `tasks` and `login_attempts` are linked to no other table: the example tasks have no owner. To add a related table, follow the [worked example](examples/task-comments.md).

### Users, sessions and audit

- users.id is UUIDv7. PostgreSQL 18's uuidv7() may be used as the database default; the application may provide UUIDv7 for portable fixtures.
- Store normalized email with a unique constraint. Normalize in the application and constrain at the database boundary as well.
- roles are a constrained enum or check constraint; never trust a role supplied by the client.
- sessions.id is a SHA-256 digest of a cryptographically random opaque session identifier, stored as 64-character text; it is not a UUID.
- sessions.credential_hash and refresh_token_hash contain only SHA-256 hashes of opaque credentials. Hash columns are unique where non-null.
- Store session expiry, refresh expiry, creation time, the transport mode (cookie or bearer) and any revocation metadata required by the implementation.
- used_refresh_tokens holds digests of bearer refresh tokens already exchanged, so a copied token is recognised ([ADR-0012](../../03-architecture-decisions/0012-bearer-refresh-token-rotation.md)).
- login_attempts counts sign-ins per account, keyed by a digest of the address, so that all instances share one limit.
- audit_logs retain security and administrative events independently from a user's hard-deleted row. A nullable actor FK with ON DELETE SET NULL is one suitable pattern. The running application may add and read audit rows but not change or delete them (migration `0001_audit_append_only.sql`).

### Tasks

The example task feature owns the tasks table. Use UUIDv7 primary keys, not a database-specific serial ID when a stable UUID is already part of the backend contract. Keep task-specific constraints and indexes in tasks.schema.ts.

### Example schema

~~~ts
import { pgTable, uuid, varchar, text, timestamp, boolean, uniqueIndex } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const users = pgTable('users', {
  id: uuid('id').primaryKey().default(sql`uuidv7()`),
  email: varchar('email', { length: 254 }).notNull(),
  name: varchar('name', { length: 160 }).notNull(),
  role: varchar('role', { length: 16 }).notNull().default('user'),
  passwordHash: text('password_hash').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  uniqueIndex('users_email_uq').on(table.email),
]);

export const sessions = pgTable('sessions', {
  id: varchar('id', { length: 64 }).primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  credentialHash: varchar('credential_hash', { length: 64 }).notNull().unique(),
  refreshTokenHash: varchar('refresh_token_hash', { length: 64 }).unique(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  refreshExpiresAt: timestamp('refresh_expires_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});
~~~

This is a focused illustration, not the full starter schema. The real one, with the mode column, constraints, indexes and the audit, used-token, sign-in-attempt and task tables, is in [`src/db/schema/`](../../starters/node-fastify/src/db/schema/auth.schema.ts).

## 5. Migrations with Drizzle Kit

Use reviewed SQL migrations generated from schema changes:

~~~bash
pnpm db:generate
pnpm db:migrate
~~~

- Generate migrations from the schema registry and review every SQL statement before commit.
- Commit both the generated SQL and Drizzle metadata/journal.
- Apply migrations with a deployment/release step using a migration-capable role. `pnpm db:migrate` is for development; a built image runs `pnpm release:migrate`, which uses `MIGRATION_DATABASE_URL`. [`db/roles.sql`](../../starters/node-fastify/db/roles.sql) creates the separate migration and runtime roles.
- Never edit a migration already applied to a shared environment. Add a corrective forward migration.
- Test the complete migration sequence against an empty PostgreSQL 18 container and the immediately prior schema version.
- Do not use db:push in staging or production. No db:push script is provided by the starter.

### Who changes what

```mermaid
flowchart LR
  G["Schema change"] --> M["Generated SQL<br/>reviewed and committed"]
  M --> R["Release step<br/>role: app_migrator"]
  R --> D[("PostgreSQL")]
  A["Running application<br/>role: app_runtime"] -->|"reads and writes rows"| D
```

The running application cannot change tables, so a flaw in it cannot either.

## 6. Expand → migrate → contract

For a schema change that must coexist with running application versions:

1. **Expand:** add nullable columns, compatible tables or indexes without removing old fields.
2. **Deploy compatible code:** read old/new forms and dual-write only when necessary.
3. **Migrate:** backfill in small bounded batches; monitor lag, locks and errors.
4. **Switch:** move reads/writes to the new representation after verification.
5. **Contract:** remove obsolete columns/tables only after old code is gone and rollback is no longer needed.

```mermaid
flowchart TB
  E["1. Expand<br/>add the new"] --> C["2. Deploy<br/>compatible code"]
  C --> M["3. Migrate<br/>backfill in batches"]
  M --> S["4. Switch<br/>use the new"]
  S --> T["5. Contract<br/>remove the old"]
```

Up to step 4 you can go back to the previous version, because the old data is still there.

Avoid long table rewrites or blocking index builds during peak load. Use CREATE INDEX CONCURRENTLY when justified; because it cannot run inside a normal transaction block, configure and review the migration accordingly.

## 7. Transactions

Use Drizzle transactions for business operations that must commit atomically. Auth flows should persist related state and their audit event in one transaction.

~~~ts
await db.transaction(async (tx) => {
  await tx.insert(sessions).values(sessionRow);
  await tx.insert(auditLogs).values({
    event: 'auth.session.created',
    actorUserId: sessionRow.userId,
    sessionIdHash: sessionRow.id,
  });
});
~~~

```mermaid
sequenceDiagram
  participant A as Application
  participant D as PostgreSQL
  A->>D: BEGIN
  A->>D: insert session
  A->>D: insert audit record
  alt both succeed
    A->>D: COMMIT
  else either fails
    A->>D: ROLLBACK, neither is kept
  end
```

For refresh, update the credential hash and expiry and write the refresh audit event within the same transaction. For logout, hard-delete the session and write its audit event within one transaction. Keep transactions short; do not perform network requests or password hashing while holding a transaction open.

Use unique constraints as the final concurrency authority. Catch and map expected constraint conflicts rather than relying on a prior read alone.

## 8. Indexing

- Add an index for every high-volume filter/order path justified by a query.
- Enforce normalized email uniqueness with a unique index.
- Index sessions by user_id and expiry where cleanup/reporting requires it; credential_hash and refresh_token_hash are unique lookup keys.
- Index audit logs by event/time and actor/time only where operational access patterns require them.
- Include foreign-key columns in indexes when deletion or joins will otherwise scan large child tables.
- Use composite indexes in the same leading-column order as the query predicates and sort.
- Avoid speculative indexes; each index adds write, disk and maintenance cost.
- Verify with EXPLAIN (ANALYZE, BUFFERS) on representative data, not toy fixtures.

## 9. Connection pooling and Fastify integration

Register @fastify/postgres once at the Fastify composition root. Configure its node-postgres pool with bounded max connections, idle timeout and connection timeout. Obtain the shared pool from the Fastify instance and construct the Drizzle client over that pool.

- Do not create a new pg Pool per request or repository.
- Register the plugin so Fastify closes its pool during app shutdown.
- Set the application pool budget using maximum service replicas × pool max, including workers and migration jobs.
- Use PgBouncer only when deployment concurrency and connection churn justify it. Transaction pooling has session-state limitations; do not rely on session-level settings surviving between transactions.
- Keep statement/query timeouts bounded and surface pool-acquisition failures as dependency errors.

## 10. Repository ports

Define repository contracts in the backend feature's domain/application layer. For example, UserRepository exposes findById/findByEmail/createIfAbsent; SessionRepository exposes save, lookup-by-hash and revoke; TaskRepository exposes list/findById/save.

The Drizzle implementation belongs in the same feature's infrastructure folder. Keep Drizzle models and query builder expressions out of HTTP route types and application service signatures. The database client can be passed into repository constructors from the composition root.

Parameterized query builders are the default. For unavoidable raw SQL, use Drizzle's parameterised sql template; never interpolate untrusted values as SQL fragments.

## 11. Testing with Vitest and Testcontainers

Use @testcontainers/postgresql to start a real PostgreSQL 18 instance for repository and HTTP integration tests. The container image is explicit and pinned to the supported 18 line. Tests run migrations against the empty container before repository tests execute.

~~~ts
import { PostgreSqlContainer } from '@testcontainers/postgresql';

const postgres = await new PostgreSqlContainer('postgres:18.7-alpine').start();
const databaseUrl = postgres.getConnectionUri();
// Run committed migrations, then construct the Fastify app against databaseUrl.
~~~

Test:
- every repository's create/read/update/delete or revoke behaviour;
- unique email and credential hash constraints;
- atomic login/session/audit writes and refresh rotation;
- rollback when the second operation in a transaction fails;
- hard-delete plus audit retention;
- task persistence across app reconstruction;
- migrations from an empty database and prior migration state;
- connection cleanup after tests;
- auth contract: login → /me → refresh → logout, with identical flat payloads/statuses as before persistence.

Docker is required for local Testcontainers runs. GitHub Actions Ubuntu runners provide Docker; local developers need Docker Desktop or an equivalent daemon running. Unit tests that do not require a database may use fakes, but database behaviour is proven against PostgreSQL rather than mocked SQL.

## 12. Backup, restore and retention

A production project must define:
- full and incremental backup method and cadence;
- WAL archiving and point-in-time recovery where RPO requires it;
- encryption and access controls for backups;
- retention schedule and legal hold;
- restore runbook, ownership and periodic restore drills;
- RPO/RTO objectives and evidence they can be met.

Do not assume that a provider snapshot alone is sufficient or that backup success proves restore success. Backup tooling/hosting provider selection belongs to the owning operations domain.

## 13. Multi-tenancy and Row-Level Security

Use application-level authorization for every request even when RLS is enabled. RLS can add defence in depth for shared tables.

For RLS:
- define tenant ownership consistently;
- use transaction-local tenant context, not persistent connection session state;
- run the application as a non-owner role that cannot bypass RLS;
- apply restrictive policies to reads and writes;
- test missing context, wrong tenant, pooled connection reuse and privileged bypass;
- avoid trusting tenant IDs supplied by clients.

Do not add RLS to every table automatically. Make it an explicit tenancy design decision.

## 14. Deletion and audit

Hard delete plus an audit record is the default. Prefer durable audit records with a nullable actor reference and immutable subject identifier. Cascading deletion of business/session data may be appropriate, but do not cascade away the audit record that explains the deletion.

Soft delete only for a specific regulated, recoverable or business lifecycle requirement. Define how unique indexes, reads, retention, restore and permanent erasure behave; record the choice in a project ADR.

## 15. Error mapping

Do not expose raw SQLSTATE values, constraint names, SQL text or database details to clients. Map known errors to the existing direct ApiError shape:

| PostgreSQL SQLSTATE | Typical meaning | Public mapping |
|---|---|---|
| 23505 | Unique violation | 409 Conflict for a genuine duplicate resource; use a generic safe code/message |
| 23503 | Foreign-key violation | 400 for an invalid submitted reference or 404 when the referenced resource is deliberately treated as absent |
| 23502 | Not-null violation | 400 for invalid client input; otherwise 500 indicates a server/schema defect |
| 23514 | Check constraint violation | 400 when it reflects a validated business rule; otherwise 500 |
| 40001 | Serialization failure | Retry the complete idempotent transaction within a bounded retry budget; otherwise safe 409/503 |
| 40P01 | Deadlock detected | Bounded retry of the whole transaction; otherwise safe 503 |

Only expected, named constraints are mapped to client errors. Unknown database errors are logged with a request ID and redacted diagnostic data, then returned as a generic 500. Never include SQL, table, column, connection URL or constraint details in ApiError.

## 16. Pooling, latency and operational hygiene

Measure pool wait, active/idle connections, transaction duration, query latency, lock waits, deadlocks, slow statements and replication lag where applicable. Bound result sizes and pagination. Do not run unbounded list queries.

Use statement_timeout and idle_in_transaction_session_timeout appropriate to service operations. Cancel or time out work when the caller no longer needs it. Avoid holding a connection during external HTTP calls.

## 17. Migration and release checklist

- [ ] Schema ownership follows feature boundaries.
- [ ] Migration generated, reviewed and committed with metadata.
- [ ] Empty-database migration test passes on PostgreSQL 18.
- [ ] Expand/migrate/contract considered for live schema changes.
- [ ] Migration and runtime roles are distinct and least privilege.
- [ ] Indexes have query evidence and lock impact reviewed.
- [ ] Auth/session/audit writes are atomic and credentials are hashed.
- [ ] Pool limits fit the replica/worker connection budget.
- [ ] Backup, restore, retention and RPO/RTO are assigned before production.
- [ ] Direct error mapping does not leak SQL or schema details.
- [ ] Testcontainers integration and migration tests pass.

## 18. Related database decisions

MongoDB is not a runtime fallback or automatic read store. A project that meets the criteria must use the election mechanism in [Database ADR-0007](../../03-architecture-decisions/0007-database-mongodb-alternative.md) and the [MongoDB Alternative Guide](MongoDB%20Alternative%20Guide.md). This guide remains the default implementation path otherwise.

## 19. Decisions log

| Decision | Default | Review trigger |
|---|---|---|
| Engine | PostgreSQL 18.x | PostgreSQL support/security lifecycle or project constraint |
| ORM | Drizzle ORM | Type-safety, migration or team requirement changes |
| Driver/pool | node-postgres pg via @fastify/postgres | Runtime, driver or pool topology changes |
| Migrations | Drizzle Kit committed SQL migrations | Migration tool no longer meets safety/operability needs |
| Testing | Vitest + Testcontainers PostgreSQL | CI/runtime/container constraints change |
| User key | UUIDv7 | Interoperability or storage evidence |
| Session key | SHA-256 hash of opaque random identifier | Auth/security contract changes |
| Deletion | Hard delete + audit | Regulation/recovery/product lifecycle requirement |
| RLS | Situational, not universal | Shared multi-tenant table/security review |
| MongoDB | Documented alternative; project ADR required | Evidence satisfies ADR-0007 criteria |

## Common mistakes

| Mistake | What goes wrong | Do instead |
|---|---|---|
| Editing a migration that has already run | Environments drift apart | Add a new corrective migration (section 5) |
| Renaming a column in one release | The previous version stops working and rollback fails | Expand, migrate, then contract (section 6) |
| Calling another service inside a transaction | Locks and connections are held while you wait | Keep transactions short (section 7) |
| Checking for a duplicate, then inserting | Two requests can both pass the check | Use a unique constraint and map the error (sections 7 and 15) |
| Running the app with the owner role | A flaw in the app can change or drop tables | Use the runtime role (section 5) |
| Adding indexes by guesswork | Slower writes, no faster reads | Check the query plan on realistic data (section 8) |

## References

Official sources. Where one disagrees with an accepted decision here, the decision applies until it is changed.

- [PostgreSQL 18 manual](https://www.postgresql.org/docs/18/index.html)
- [Drizzle ORM documentation](https://orm.drizzle.team/docs/overview)
- [Use The Index, Luke: how indexes work](https://use-the-index-luke.com/)
