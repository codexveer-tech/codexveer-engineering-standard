# Database Engineering

**Domain status:** Active · **Default:** PostgreSQL 18.x · **Decision:** Database ADR-0001 · **Alternative:** MongoDB by project election under ADR-0002

Database Engineering owns relational/document data modelling, schema and collection ownership, transactions, indexes, migrations, connection pools, persistence security, backup/restore, retention and data access governance.

## Start here

| Goal | Document |
|---|---|
| Understand the default relational architecture | [Database ADR-0001 — PostgreSQL default](decisions/0001-database-default-postgresql.md) |
| Implement PostgreSQL with Drizzle | [Production-Ready PostgreSQL + Drizzle Guide](cookbook/Production-Ready%20PostgreSQL%20%2B%20Drizzle%20Guide.md) |
| Understand when MongoDB can be elected | [Database ADR-0002 — MongoDB alternative](decisions/0002-mongodb-alternative.md) |
| Implement a project that has elected MongoDB | [MongoDB Alternative Guide](cookbook/MongoDB%20Alternative%20Guide.md) |
| Study distributed data and high-scale patterns | [Distributed Data & High-Scale Practices](cookbook/Distributed%20Data%20%26%20High-Scale%20Practices.md) |
| See shared security and boundary rules | [Database cookbook](cookbook/README.md) |

## Accepted default

PostgreSQL 18.x is the default database engine. The canonical Node + Fastify starter ships only the PostgreSQL path, using Drizzle ORM, pg through @fastify/postgres, Drizzle Kit migrations and Vitest/Testcontainers.

PostgreSQL 19 is now the newest major release; PostgreSQL 18 remains supported. Version 18 is retained as the explicitly selected compatibility baseline for this standard. Review the official PostgreSQL support matrix before starting a new production project or upgrading a major version.

## MongoDB alternative

MongoDB 8.x is documented as a supported alternative path, not a second default. A project may use it only after an accepted project-specific election ADR cites Database ADR-0002, justifies the applicable workload criteria, records accepted trade-offs, preserves the auth contract and defines any polyglot boundaries. No MongoDB code or dependency is included in the starter.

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

Database ADR-0001 controls the default and shared data policy. This domain README navigates the cookbook. The PostgreSQL guide is normative for the default implementation. The MongoDB guide applies only after an accepted project election under ADR-0002. The distributed-data companion is educational only.

