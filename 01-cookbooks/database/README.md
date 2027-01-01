# Database Engineering

**Domain status:** Active · **Default:** PostgreSQL 18.x · **Decision:** Database ADR-0006 · **Alternative:** MongoDB by project election under ADR-0007

Database Engineering owns relational/document data modelling, schema and collection ownership, transactions, indexes, migrations, connection pools, persistence security, backup/restore, retention and data access governance.

## Start here

| Goal | Document |
|---|---|
| Understand the default relational architecture | [Database ADR-0006 — PostgreSQL default](../../03-architecture-decisions/0006-database-default-postgresql.md) |
| Implement PostgreSQL with Drizzle | [Production-Ready PostgreSQL + Drizzle Guide](Production-Ready%20PostgreSQL%20%2B%20Drizzle%20Guide.md) |
| See a related table built with a transaction and an index | [Worked example: comments on a task](examples/task-comments.md) |
| Understand when MongoDB can be elected | [Database ADR-0007 — MongoDB alternative](../../03-architecture-decisions/0007-database-mongodb-alternative.md) |
| Implement a project that has elected MongoDB | [MongoDB Alternative Guide](MongoDB%20Alternative%20Guide.md) |
| Study distributed data and high-scale patterns | [Distributed Data & High-Scale Practices](Distributed%20Data%20%26%20High-Scale%20Practices.md) |
| See shared security and boundary rules | [Shared rules](#shared-rules-for-both-engines) |

## Accepted default

PostgreSQL 18.x is the default database engine. The canonical Node + Fastify starter ships only the PostgreSQL path, using Drizzle ORM, pg through @fastify/postgres, Drizzle Kit migrations and Vitest/Testcontainers.

PostgreSQL 19 is now the newest major release; PostgreSQL 18 remains supported. Version 18 is retained as the explicitly selected compatibility baseline for this standard. Review the official PostgreSQL support matrix before starting a new production project or upgrading a major version.

## MongoDB alternative

MongoDB 8.x is documented as a supported alternative path, not a second default. A project may use it only after an accepted project-specific election ADR cites Database ADR-0007, justifies the applicable workload criteria, records accepted trade-offs, preserves the auth contract and defines any polyglot boundaries. No MongoDB code or dependency is included in the starter.

MongoDB 9.0 is the current major series as of this edition; the MongoDB 8.0 series remains supported. Verify the latest supported 8.0 patch and re-evaluate 9.x at election time.

## Domain boundaries

| Related domain | Database responsibility | Separate decision boundary |
|---|---|---|
| Backend | Persist feature-owned entities behind repository ports | Backend owns use cases, ports and HTTP contracts |
| Frontend | Support the frozen API/auth contract | Browser state, UX and client libraries remain in frontend ADRs |
| DevOps/cloud | Expose connection, backup and recovery requirements | Hosting, secrets platforms, network and cloud services remain separate |
| Security/observability | Enforce DB least privilege, hashing, audit and safe diagnostics | Enterprise security governance and observability platforms remain separate |

The backend owns repository ports in feature domain/application layers. Database adapters belong in the matching feature infrastructure layer. src/db/ owns only engine client and schema registry code and never imports feature modules.

## Testing and operations

Use Vitest + Testcontainers to validate real database behaviour. Local integration tests require Docker Desktop or an equivalent Docker daemon. GitHub Actions Linux runners provide Docker. Production projects must separately assign ownership for migration release steps, least-privilege roles, backup/restore drills, retention, RPO/RTO and on-call operations.

## Precedence

Database ADR-0006 controls the default and shared data policy. This domain README navigates the cookbook. The PostgreSQL guide is normative for the default implementation. The MongoDB guide applies only after an accepted project election under ADR-0007. The distributed-data companion is educational only.

## Cookbook precedence and shared rules

**Precedence:** Database ADR-0006 (PostgreSQL default) > this shared-rules README > engine-specific guides. Database ADR-0007 defines when a project may elect MongoDB. If this README or a guide conflicts with ADR-0006, ADR-0006 wins; a MongoDB project must first have an accepted election ADR under ADR-0007.

## Choose the path

- [Database ADR-0006 — PostgreSQL default](../../03-architecture-decisions/0006-database-default-postgresql.md) is the controlling default.
- [Production-Ready PostgreSQL + Drizzle Guide](Production-Ready%20PostgreSQL%20%2B%20Drizzle%20Guide.md) is the normative implementation guide for the shipped starter.
- [Database ADR-0007 — MongoDB alternative](../../03-architecture-decisions/0007-database-mongodb-alternative.md) defines the election criteria and required project ADR.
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

Database selection does not alter the frozen backend/frontend auth wire contract: GET /auth/csrf, POST /auth/login, GET /auth/me, POST /auth/refresh and POST /auth/logout retain their agreed methods, flat successful response shapes and status semantics. Cookie mode remains the default and bearer mode the fallback. Cookie-mode CSRF and session revocation remain server-side. A database election must preserve the contract or propose a separate API ADR; do not make the change implicitly.

## Implementation precedence

1. Database ADR-0006 controls the default engine, identity/deletion rules, security and migration discipline.
2. This README supplies shared rules for both engines.
3. The PostgreSQL and MongoDB guides explain engine-specific implementation. The MongoDB guide is usable only after a project ADR has elected it under ADR-0007.
4. Distributed Data & High-Scale Practices is educational and does not add mandatory infrastructure.
