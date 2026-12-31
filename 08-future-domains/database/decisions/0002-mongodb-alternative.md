# Database ADR-0002: MongoDB Alternative

**Status:** Accepted as a documented alternative path — not a competing default  
**Decision date:** 1 January 2027  
**Scope:** Projects that demonstrate the criteria below and elect MongoDB through a project ADR  
**Default relationship:** PostgreSQL remains the default under [Database ADR-0001](0001-database-default-postgresql.md)

## Purpose and current support note

This ADR documents a complete alternative so a project that fits a document database can elect it without inventing its own database architecture. It does not install MongoDB in the Codexveer starter and does not supersede PostgreSQL as the default.

MongoDB 8.0 is a supported major line with its lifecycle extending to October 2029. MongoDB 9.0 is the current major series as of this decision date. This alternative deliberately records **MongoDB 8.x** as the bounded compatibility target requested for this domain; at election/implementation time, select the latest supported 8.0 patch and verify its lifecycle, features and security fixes. Do not deploy an outdated 8.0 patch. See the official [release notes](https://www.mongodb.com/docs/manual/release-notes/8.0/) and [lifecycle schedule](https://www.mongodb.com/legal/support-policy/lifecycles).

## When MongoDB applies

A project may propose MongoDB when one or more of these strengths are central to its data shape or operational requirements:

1. **Document-native domain:** business objects are naturally aggregate documents that are read and written together, with bounded embedded subdocuments and limited cross-document joins.
2. **Sharded multi-region writes at TB scale:** the product has demonstrated scale and geo-distribution requirements that justify a shard-key, consistency and operational design; this is not a speculative future-scale argument.
3. **High-velocity write ingestion:** append-oriented events, telemetry or logs dominate the workload and the team has defined retention, TTL, aggregation and downstream processing.
4. **Content catalog with varying shapes:** records have materially different optional attributes and schema variation is a domain characteristic rather than uncontrolled input.
5. **Hierarchical/nested data:** nested structures are frequently fetched and updated as a cohesive aggregate, and embedding avoids a costly join-heavy read model.

## When MongoDB does NOT apply

Do not elect MongoDB as the transactional core when these characteristics dominate:

1. **Transactional authentication core:** auth workflows perform multiple-entity atomic writes (for example, a login records a session and audit event, or refresh rotates one session's credential hash). PostgreSQL is the default for this relational transactional path.
2. **JOIN-heavy permission checks:** permissions routinely span users, roles, permissions, memberships and sessions with strong relational integrity needs.
3. **Cross-entity referential consistency:** correctness depends on database-enforced foreign keys and multi-entity constraints across many related records.

MongoDB supports multi-document ACID transactions, but transaction design, shard placement, contention and operational cost must be justified explicitly; transaction capability alone is not a reason to choose MongoDB.

## MongoDB stack

The stack deltas from PostgreSQL ADR-0001 are:

| Concern | MongoDB alternative |
|---|---|
| Server | MongoDB 8.0 series; use the latest supported 8.0 patch at implementation time. MongoDB 9.0 is current overall, so re-evaluate 9.x before a new election. |
| ODM/driver | Mongoose 9.x as the default ODM; official MongoDB Node.js driver as an explicit lower-level alternative. Do not mix ODMs within a feature. |
| Migrations | migrate-mongo or a reviewed equivalent; migration scripts must be repeatable, ordered and observable. |
| Integration tests | Vitest + Testcontainers @testcontainers/mongodb, using a MongoDB replica-set container when testing multi-document transactions. |
| Primary key | ObjectId by default; UUIDv7 is a documented alternative when cross-store identity or external contract consistency warrants it. |
| Sessions | Same opaque credential model as PostgreSQL: cryptographically random opaque token, SHA-256 hash only in the sessions collection. Never persist the raw token. |
| Transactions | Multi-document auth and write-plus-audit operations must explicitly pass the same MongoDB session through every operation and commit/abort as one unit. |
| Indexes | Create indexes explicitly using createIndex/Mongoose schema index definitions; use compound indexes for known query patterns. Index build and uniqueness deployment must be planned. |
| Referential integrity | MongoDB has no foreign-key enforcement. Validate references and ownership in the application; test missing/orphan references and concurrent writes. |

## Folder layout

Only a project that has accepted a MongoDB election adds these paths:

~~~text
src/
  db/
    mongo/
      schemas/
        index.ts
      client.ts
  features/
    <feature>/
      domain/
      application/
      infrastructure/
        mongo<Feature>Repository.ts
~~~

- Feature schema/collection ownership mirrors business feature ownership.
- Feature repository implementations remain in the owning feature's infrastructure folder.
- src/db/ never imports src/features/.
- Same-feature references/aggregation lookups are allowed when they express one feature's query model; cross-feature lookups are forbidden by default.
- Repository ports remain in backend domain/application code.
- Enforce the same ESLint import/no-restricted-paths and import/no-cycle boundaries as PostgreSQL ADR-0001.

## Election mechanism

A project may use MongoDB only after creating and accepting an election ADR at:

**08-future-domains/database/decisions/000N-mongodb-election-<project>.md**

That project ADR must:

1. Cite this ADR-0002 and Database ADR-0001.
2. State which specific strengths from the When MongoDB applies list justify the election; include workload evidence, read/write patterns and expected scale.
3. Record accepted trade-offs: no native foreign keys, application-managed reference integrity, transaction overhead, cross-collection query limitations, schema evolution and operational complexity.
4. Confirm the frozen frontend/backend authentication contract is preserved, or document a separately proposed contract change. A database election does not itself authorise an auth API change.
5. Define which features use MongoDB and which remain PostgreSQL in a polyglot design, plus how identity, transactions, audit, reporting and cross-store consistency compose.
6. State MongoDB server and Mongoose/driver versions, indexes, shard/replica assumptions, migration and backup/restore strategy, access controls and Testcontainers test approach.
7. Be reviewed and explicitly accepted before implementation.

Once accepted, the project ADR supersedes ADR-0001 for that project or the specified domain/features in a polyglot design. It does not change the company default for other projects.

### Polyglot database rule

A project may use PostgreSQL for relational/authentication core data and MongoDB for a clearly bounded document workload, but only through the same election ADR. The ADR must map every feature and source of truth to one engine, define stable IDs and ownership, describe outbox/CDC or other sync consistency where necessary, and identify failure/reconciliation procedures. Avoid distributed transactions across engines; do not imply atomic cross-store writes.

## Rejected alternatives for the transactional core

MongoDB is not the default for the transactional auth core described in ADR-0001. The relational constraints, joins and simple atomic session/audit writes fit PostgreSQL better. This is a workload decision, not a claim that MongoDB cannot run transactions.

## Consequences

- MongoDB is documented and available to project teams through a reviewed ADR election.
- No MongoDB dependency, driver, server configuration, starter code or CI workflow is added to the canonical backend starter.
- PostgreSQL ADR-0001 remains the default.
- The alternative guide is maintained now, rather than deferred until a project asks for it.

## Official references

- [MongoDB 8.0 release notes](https://www.mongodb.com/docs/manual/release-notes/8.0/).
- [MongoDB software lifecycle schedules](https://www.mongodb.com/legal/support-policy/lifecycles).
- [MongoDB Node.js driver](https://www.mongodb.com/docs/drivers/node/current/).
- [MongoDB Node.js driver transactions](https://www.mongodb.com/docs/drivers/node/current/crud/transactions/).
- [Mongoose 9 transactions](https://mongoosejs.com/docs/transactions.html).
- [Mongoose production indexes](https://mongoosejs.com/docs/production/indexes.html).
- [Testcontainers for Node.js](https://node.testcontainers.org/).

## Changelog

- 2027-01-01: Accepted MongoDB 8.x as a documented project-election alternative to PostgreSQL, not a competing default.
- 2027-01-01: Defined the five positive criteria, three non-fit transactional-core criteria and mandatory reviewed project-ADR election mechanism.
- 2027-01-01: Confirmed that the canonical starter ships only the PostgreSQL path; MongoDB remains documentation-only until a project ADR is accepted.
