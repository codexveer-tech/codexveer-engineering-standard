# Deployment Principles

A short summary of [ADR-0010](../../03-architecture-decisions/0010-deployment-architecture.md). The ADR wins if they differ.

| Principle | What it means | What it prevents |
|---|---|---|
| Portable | Static files, a container and a connection string | Being stuck with one provider |
| One address | The app forwards `/api/*` to the backend | Sign-in failing because the cookie cannot be read |
| Build once | The same image, tagged by commit, moves forward | "It worked in staging" |
| Migrate first | Schema changes run before the new code, with their own role | An app that can drop its own tables |
| Reversible | Expand, migrate, contract | A rollback that breaks the database |
| Secrets outside | Environment variables only | Keys in Git, images or browser bundles |
| Proven recovery | A restore has been practised | A backup that cannot be restored |
| Free first | Pay when a need justifies it | Cost without benefit |
