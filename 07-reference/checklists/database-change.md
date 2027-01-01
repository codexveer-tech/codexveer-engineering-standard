# Database Change Checklist

Use with [ADR-0006](../../03-architecture-decisions/0006-database-default-postgresql.md) and the [PostgreSQL guide](../../01-cookbooks/database/Production-Ready%20PostgreSQL%20%2B%20Drizzle%20Guide.md).

- [ ] The change is a new migration file; no applied migration is edited.
- [ ] The old version of the app still works while it runs (add first, remove later).
- [ ] Queries that filter or join have the indexes they need.
- [ ] Constraints are in the database, not only in code.
- [ ] Tried on a copy, with a backup and a way back.
- [ ] The runtime role has only the access it needs.
