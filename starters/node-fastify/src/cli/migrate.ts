import { runMigrations } from '../db/migrate.js';

// The release step's role may change the schema; the running app's role may not.
const databaseUrl = process.env.MIGRATION_DATABASE_URL?.trim() || process.env.DATABASE_URL?.trim();
if (!databaseUrl) throw new Error('Set MIGRATION_DATABASE_URL (or DATABASE_URL) before migrating.');

await runMigrations(databaseUrl);
console.log('Migrations applied.');
