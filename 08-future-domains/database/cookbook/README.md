# Database Engineering Cookbook

**Precedence:** Database ADR-0001 (PostgreSQL default) > this shared-rules README > engine-specific guides. Database ADR-0002 defines when a project may elect MongoDB. If this README or a guide conflicts with ADR-0001, ADR-0001 wins; a MongoDB project must first have an accepted election ADR under ADR-0002.

## Choose the path

- [Database ADR-0001 — PostgreSQL default](../decisions/0001-database-default-postgresql.md) is the controlling default.
- [Production-Ready PostgreSQL + Drizzle Guide](Production-Ready%20PostgreSQL%20%2B%20Drizzle%20Guide.md) is the normative implementation guide for the shipped starter.
- [Database ADR-0002 — MongoDB alternative](../decisions/0002-mongodb-alternative.md) defines the election criteria and required project ADR.
- [MongoDB Alternative Guide](MongoDB%20Alternative%20Guide.md) is ready for a project that has accepted the election; it does not authorize MongoDB in the default starter.
- [Distributed Data & High-Scale Practices](Distributed%20Data%20%26%20High-Scale%20Practices.md) is an engine-agnostic educational companion.

## Shared rules for both engines

### 1. Folder layout and ownership

Keep database client/configuration/schema concerns in src/db/ and feature-specific repository implementations in the owning feature's infrastructure folder. The Drizzle configuration remains at the starter root. The MongoDB layout is activated only after a project election.

Schema/collection ownership mirrors feature ownership. A shared schema registry is a composition point only; it must not become a place for business rules or cross-feature queries.

### 2. Boundaries

- Repository ports are defined by backend feature domain/application code.
- Database-specific implementations live in that same feature's infrastructure folder.
- src/db/ never imports src/features/.
- Intra-feature joins or lookups are allowed where required by the feature's read model.
- Cross-feature joins/references are forbidden by default. Use application-level coordination or an explicitly reviewed read model.
- Keep HTTP handlers and application services independent of ORM/driver types.
- Enforce imports with ESLint import/no-restricted-paths and import/no-cycle, including negative checks.

### 3. Testing strategy

Use Vitest for unit and integration tests. Use Testcontainers to create an isolated real database for repository, transaction, migration and end-to-end tests. The container image differs by engine; isolation, cleanup, migration and assertion strategy are the same. PostgreSQL uses @testcontainers/postgresql; a MongoDB election uses @testcontainers/mongodb and a replica-set-capable container for transaction tests.

### 4. Security baseline

- Argon2id password hashes; never plaintext passwords.
- Cryptographically random opaque session/refresh credentials; persist only SHA-256 hashes.
- Least-privilege runtime database roles; separate migration privileges.
- Parameterised SQL for PostgreSQL. For MongoDB, allowlist query fields/operators and never pass untrusted query objects directly.
- TLS for remote database connections, secret injection, safe logging and bounded connection pools.
- Audit security-sensitive changes; hard deletion plus an audit record is the default unless a documented legal/regulatory/product requirement requires soft delete.

### 5. Authentication contract preservation

Database selection does not alter the frozen backend/frontend auth wire contract: POST /auth/login, GET /auth/me, POST /auth/refresh and POST /auth/logout retain their agreed methods, flat successful response shapes and status semantics. Cookie mode remains the default and bearer mode the fallback. Cookie-mode CSRF and session revocation remain server-side. A database election must preserve the contract or propose a separate API ADR; do not make the change implicitly.

## Implementation precedence

1. Database ADR-0001 controls the default engine, identity/deletion rules, security and migration discipline.
2. This README supplies shared rules for both engines.
3. The PostgreSQL and MongoDB guides explain engine-specific implementation. The MongoDB guide is usable only after a project ADR has elected it under ADR-0002.
4. Distributed Data & High-Scale Practices is educational and does not add mandatory infrastructure.
