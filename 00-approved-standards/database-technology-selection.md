# Database Technology Selection

**Status:** Record of accepted decisions · **Decisions:** [ADR-0006](../03-architecture-decisions/0006-database-default-postgresql.md) (default), [ADR-0007](../03-architecture-decisions/0007-database-mongodb-alternative.md) (alternative) · **Last reviewed:** 1 January 2027

This page summarises the two ADRs and adds no rule of its own. Where it differs, the ADR wins.

| | PostgreSQL 18.x (default) | MongoDB 8.x (by project election) |
|---|---|---|
| Fits | Relational data, transactional auth, joins, database-enforced integrity | Document-shaped aggregates, varying record shapes, high-volume ingestion, proven sharding needs |
| Does not fit | A workload ADR-0007 shows is document-native | A transactional auth core, join-heavy permissions, cross-entity integrity |
| Access | Drizzle ORM with node-postgres | Mongoose, or the official driver |
| Migrations | Drizzle Kit SQL | migrate-mongo or a reviewed equivalent |
| Tests | Testcontainers PostgreSQL | Testcontainers MongoDB, replica set for transactions |
| To use it | Nothing further | An accepted project ADR citing ADR-0007 |
| In the starter | Yes | No |
