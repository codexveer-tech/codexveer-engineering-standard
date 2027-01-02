import { sql } from 'drizzle-orm';
import {
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';

export const userRole = pgEnum('user_role', ['admin', 'user', 'manager']);

export const users = pgTable(
  'users',
  {
    id: uuid('id').primaryKey().default(sql.raw('uuidv7()')),
    email: varchar('email', { length: 254 }).notNull(),
    name: varchar('name', { length: 160 }).notNull(),
    role: userRole('role').notNull().default('user'),
    passwordHash: text('password_hash').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex('users_email_unique').on(table.email)],
);

export const sessions = pgTable(
  'sessions',
  {
    // SHA-256 digest of an opaque random session identifier. This is intentionally not a UUID.
    id: varchar('id', { length: 64 }).primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    mode: varchar('mode', { length: 8 }).notNull(),
    credentialHash: varchar('credential_hash', { length: 64 }).notNull(),
    refreshTokenHash: varchar('refresh_token_hash', { length: 64 }),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    refreshExpiresAt: timestamp('refresh_expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('sessions_credential_hash_unique').on(table.credentialHash),
    uniqueIndex('sessions_refresh_hash_unique').on(table.refreshTokenHash),
    index('sessions_user_id_idx').on(table.userId),
    index('sessions_expiry_idx').on(table.expiresAt),
    check('sessions_mode_check', sql`${table.mode} IN ('cookie', 'bearer')`),
  ],
);

/** Digests of bearer refresh tokens already exchanged. Seeing one again means it was copied (ADR-0012). */
export const usedRefreshTokens = pgTable(
  'used_refresh_tokens',
  {
    tokenHash: varchar('token_hash', { length: 64 }).primaryKey(),
    sessionId: varchar('session_id', { length: 64 })
      .notNull()
      .references(() => sessions.id, { onDelete: 'cascade' }),
  },
  (table) => [index('used_refresh_tokens_session_idx').on(table.sessionId)],
);

/** Sign-in attempts per account, shared by all instances. Keyed by a digest, so no address is stored. */
export const loginAttempts = pgTable('login_attempts', {
  emailHash: varchar('email_hash', { length: 64 }).primaryKey(),
  attempts: integer('attempts').notNull(),
  windowStartedAt: timestamp('window_started_at', { withTimezone: true }).notNull(),
});

export const auditLogs = pgTable(
  'audit_logs',
  {
    id: uuid('id').primaryKey().default(sql.raw('uuidv7()')),
    event: varchar('event', { length: 120 }).notNull(),
    actorUserId: uuid('actor_user_id').references(() => users.id, { onDelete: 'set null' }),
    sessionIdHash: varchar('session_id_hash', { length: 64 }),
    metadata: jsonb('metadata')
      .$type<Record<string, unknown>>()
      .notNull()
      .default(sql.raw("'{}'::jsonb")),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('audit_logs_event_created_idx').on(table.event, table.createdAt),
    index('audit_logs_actor_created_idx').on(table.actorUserId, table.createdAt),
  ],
);
