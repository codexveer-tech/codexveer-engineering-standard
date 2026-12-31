# Database ADR-0006: PostgreSQL Default

**Status:** Accepted  
**Decision date:** 1 January 2027  
**Scope:** Codexveer Database Engineering domain and the existing Node.js + Fastify starter  
**Default:** PostgreSQL 18.x

## Context

Database Engineering was previously a reserved placeholder. The initial audit found only the domain README: no database ADRs, principles, cookbook chapters, database starter code, schema, migration files or database configuration existed.

The backend has defined repository-port boundaries and a frozen authentication contract. It now needs persistent users, sessions and tasks without changing those contracts or allowing database code to depend on business features.

PostgreSQL 19 was released on 19 November 2026. PostgreSQL 18 remains supported (18.7 was the current minor shown by the official versioning policy at this decision date, with support through November 2030). This ADR deliberately selects PostgreSQL 18.x as the requested compatibility baseline instead of silently moving the baseline to 19. Re-evaluate the major version before a new production project or major upgrade. See the official [versioning policy](https://www.postgresql.org/support/versioning/) and [PostgreSQL 18 documentation](https://www.postgresql.org/docs/18/).

## Decision

Adopt **PostgreSQL 18.x + Drizzle ORM + node-postgres (pg) via @fastify/postgres + Drizzle Kit migrations + Vitest/Testcontainers** as the default database path for Codexveer backend services.

The starter implementation uses PostgreSQL 18.x, Drizzle ORM with the node-postgres adapter, a pg connection pool owned by the Fastify @fastify/postgres plugin, Drizzle Kit generated SQL migrations, and Vitest with @testcontainers/postgresql. The stack is pinned in the starter manifest and lockfile. Upgrade through reviewed dependency changes; this ADR does not make any package minor version permanent.

## Schema and migration layout

The configuration belongs at the starter root, **not** inside src/db/:

~~~text
node-fastify/
  drizzle.config.ts
  src/
    db/
      client.ts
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

src/db/schema/index.ts is the schema registry imported by Drizzle Kit. Feature-specific schema modules own their tables; the registry only re-exports them. Drizzle client construction is isolated in src/db/client.ts.

The backend owns repository ports. PostgreSQL/Drizzle implementations live in the owning feature's infrastructure folder. The database layer is not a second business-logic layer.

## Boundary rules

1. Schema and table ownership mirrors feature ownership.
2. JOINs within one feature are allowed when they express that feature's read model.
3. Cross-feature JOINs and direct table access across feature boundaries are forbidden by default. Coordinate cross-feature reads through application services/read models or an explicitly reviewed query boundary.
4. src/db/ never imports src/features/; it contains database client and schema definitions only.
5. Repository ports stay in backend feature domain/application code. Drizzle repositories implement those ports in the corresponding feature's infrastructure folder.
6. HTTP routes and application services do not issue raw SQL or import Drizzle table objects.
7. Enforce import direction with ESLint import/no-restricted-paths and import/no-cycle, with negative checks for forbidden paths.

## Identity and deletion

- **User primary key:** UUIDv7. PostgreSQL 18 provides UUIDv7 generation; the application may also supply a standards-compliant UUIDv7 value.
- **Session primary key:** generate an opaque session identifier from cryptographically secure randomness; store only its SHA-256 digest (64 lowercase hexadecimal characters). A session ID is **not a UUID**. Never persist or log the raw session identifier.
- **Access/refresh credentials:** persist only SHA-256 hashes of opaque credentials. Never store or log raw token values.
- **Deletion:** hard delete plus a durable audit record is the default. Preserve audit history with nullable actor references or immutable subject identifiers rather than retaining a deleted user's business row. Use soft deletion only when regulation, legal hold, recovery requirements or an explicit product lifecycle requires it; record the exception.
- **Auth/session writes:** operations that create or rotate multiple auth records and their audit entry use one database transaction.

## Migration discipline

- Use Drizzle Kit generate to create reviewed SQL migrations; use migrate to apply them.
- Production deployments apply committed migrations as a release step with a migration-capable database role.
- Use **expand → migrate → contract** for changes that must coexist with old and new application versions.
- Prefer additive columns/tables and compatible indexes first; backfill in bounded batches; switch reads/writes; remove obsolete structures only after compatibility and rollback windows close.
- Use concurrent index creation where lock impact warrants it, accounting for PostgreSQL's transaction restrictions for CREATE INDEX CONCURRENTLY.
- db:push is not a shared-environment or production workflow. Do not add it as a starter script; direct push may be used only against disposable local development databases.
- Keep migrations immutable after application. Correct a released migration with a new forward migration; never rewrite a migration applied in a shared environment.
- Test migrations from an empty database and from the prior released schema.

## Security and runtime policy

- Hash passwords with Argon2id; never store plaintext or reversibly encrypted passwords.
- Run the app with a least-privilege runtime role. A separate migration role may own DDL rights; the runtime role should not.
- Use parameterised Drizzle/node-postgres queries. Never concatenate untrusted values into SQL identifiers or query strings.
- Store SHA-256 hashes of opaque session and refresh credentials, not raw credentials.
- Use TLS for remote database connections and validate certificates according to deployment policy.
- Keep database URLs and credentials in environment/secret injection, never in source control or logs.
- Bound pool size, idle connections, acquisition time and query/request timeouts. Close the pool during graceful shutdown.
- Review database roles, privileges, backup/restore, retention and audit access before production.

## Transactions, indexing and operations

- Keep transactions short and scoped to one business operation.
- Use explicit transactions for multi-row auth operations and write-plus-audit operations.
- Design indexes from query patterns. Include foreign-key lookup columns and uniqueness constraints that enforce business identity (for example, normalized user email).
- Review EXPLAIN (ANALYZE, BUFFERS) using representative data before adding speculative indexes.
- Configure pool limits from connection budgets across all service replicas. Consider PgBouncer only when connection concurrency and deployment topology justify it.
- Define backups, point-in-time recovery, restore drills, retention and RPO/RTO with the owning operations domain; a backup not restored in a drill is not a verified recovery plan.
- Row-Level Security (RLS) is an option for shared multi-tenant tables, not an automatic substitute for authorization. If enabled, use transaction-scoped tenant context, a non-owner runtime role and tests that prove cross-tenant denial.

## Alternative

MongoDB is a documented alternative. See [Database ADR-0007](0007-database-mongodb-alternative.md) for election criteria and the MongoDB stack.

## Consequences

- PostgreSQL 18.x is the only database engine shipped by the starter.
- Repository ports remain owned by backend features; implementation code lives in feature infrastructure.
- Database schema, SQL migrations, pools and connection lifecycle are part of the starter.
- MongoDB remains documented but is not installed, wired or shipped in the starter.
- Existing backend authentication API and frontend ADRs remain unchanged.

## Out of scope

This ADR does not select a hosted database provider, cloud, secrets manager, backup vendor, PgBouncer deployment, data warehouse or event broker. Those choices belong to their respective domains or project ADRs.

## Official references

- [PostgreSQL versioning policy](https://www.postgresql.org/support/versioning/) — supported major lines and minor releases.
- [PostgreSQL 18 documentation](https://www.postgresql.org/docs/18/).
- [PostgreSQL UUID functions](https://www.postgresql.org/docs/18/functions-uuid.html).
- [Drizzle ORM with node-postgres](https://orm.drizzle.team/docs/get-started-postgresql).
- [Drizzle Kit migrations](https://orm.drizzle.team/docs/migrations).
- [Fastify Postgres plugin](https://github.com/fastify/fastify-postgres) — v6 is compatible with Fastify 5 and exposes a shared node-postgres pool.
- [Testcontainers for Node.js: PostgreSQL](https://node.testcontainers.org/modules/postgresql/).

## Changelog

- 2027-01-01: Accepted PostgreSQL 18.x as the default Database Engineering path, with Drizzle ORM, node-postgres via @fastify/postgres, Drizzle Kit migrations and Vitest/Testcontainers integration testing.
- 2027-01-01: Initial database audit found no legacy database cookbook chapters to remove; only the reserved database README existed. No legacy-file removals were necessary.
- 2027-01-01: Recorded the session-ID hash rule, UUIDv7 user key, hard-delete-plus-audit default, ownership/import boundaries and expand-migrate-contract migration discipline.
- 2027-01-01: Published the shared database cookbook README, normative PostgreSQL + Drizzle guide, MongoDB alternative guide and engine-agnostic Distributed Data & High-Scale Practices companion. The initial audit found no legacy cookbook chapters, so no conflicting legacy chapters were removed or archived.
