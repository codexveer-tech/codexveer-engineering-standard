# Database Standard

**Status:** Accepted default for Database Engineering · **Decision:** [Database ADR-0001](../08-future-domains/database/decisions/0001-database-default-postgresql.md)

## Default

- **Engine:** PostgreSQL 18.x. PostgreSQL 19 is the newest major release as of this edition; 18.x is the selected supported compatibility baseline. Re-evaluate current support and patch releases before a new project or major upgrade.
- **ORM:** Drizzle ORM with node-postgres.
- **Fastify integration:** pg connection pool via @fastify/postgres; Drizzle shares that pool.
- **Migrations:** Drizzle Kit generated, reviewed and committed SQL migrations.
- **Testing:** Vitest + Testcontainers PostgreSQL. Local Testcontainers tests require Docker.
- **Schema layout:** drizzle.config.ts at the starter root; src/db/client.ts; src/db/schema/; src/db/migrations/.
- **Boundaries:** schema ownership follows feature ownership; repository ports remain in backend features; database implementations are in the owning feature infrastructure; src/db never imports src/features; enforce import/no-restricted-paths and import/no-cycle.
- **Identity:** user primary keys are UUIDv7; session IDs are opaque random identifiers represented in storage only by their SHA-256 hashes (not UUIDs).
- **Deletion:** hard delete plus an audit record by default; soft delete only for a documented regulatory, recovery or product-lifecycle requirement.
- **Migrations:** expand → migrate → contract; no db:push in shared or production environments.
- **Security:** Argon2id passwords, least-privilege runtime roles, parameterized queries, hashed opaque tokens, TLS and secret injection.

## Alternative

MongoDB 8.x is a documented alternative, not a second default. It may be elected only through an accepted project ADR citing [Database ADR-0002](../08-future-domains/database/decisions/0002-mongodb-alternative.md), justifying its workload criteria and documenting trade-offs. The canonical starter ships PostgreSQL only.

## Source of truth

1. [Database ADR-0001 — PostgreSQL default](../08-future-domains/database/decisions/0001-database-default-postgresql.md) controls the default.
2. [Database ADR-0002 — MongoDB alternative](../08-future-domains/database/decisions/0002-mongodb-alternative.md) defines the election mechanism.
3. [Database Engineering README](../08-future-domains/database/README.md) navigates the domain.
4. [Database cookbook](../08-future-domains/database/cookbook/README.md) defines shared rules and guide precedence.
