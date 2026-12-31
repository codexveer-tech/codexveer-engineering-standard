import { eq } from 'drizzle-orm';
import type { Database } from '../../../db/client.js';
import { auditLogs, sessions } from '../../../db/schema/auth.schema.js';
import type { AuthAuditEvent, AuthSession, SessionRepository } from '../domain/auth-types.js';

type SessionRow = typeof sessions.$inferSelect;

function toSession(row: SessionRow): AuthSession {
  return {
    id: row.id,
    userId: row.userId,
    mode: row.mode as AuthSession['mode'],
    credentialHash: row.credentialHash,
    refreshTokenHash: row.refreshTokenHash,
    expiresAt: row.expiresAt.getTime(),
    refreshExpiresAt: row.refreshExpiresAt.getTime(),
  };
}

function auditRow(event: AuthAuditEvent) {
  return {
    event: event.event,
    actorUserId: event.actorUserId,
    sessionIdHash: event.sessionIdHash,
    metadata: event.metadata ?? {},
  };
}

export class DrizzleSessionRepository implements SessionRepository {
  constructor(private readonly db: Database) {}

  async save(session: AuthSession, auditEvent: AuthAuditEvent): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx.insert(sessions).values({
        id: session.id,
        userId: session.userId,
        mode: session.mode,
        credentialHash: session.credentialHash,
        refreshTokenHash: session.refreshTokenHash,
        expiresAt: new Date(session.expiresAt),
        refreshExpiresAt: new Date(session.refreshExpiresAt),
      }).onConflictDoUpdate({
        target: sessions.id,
        set: {
          credentialHash: session.credentialHash,
          refreshTokenHash: session.refreshTokenHash,
          expiresAt: new Date(session.expiresAt),
          refreshExpiresAt: new Date(session.refreshExpiresAt),
        },
      });
      await tx.insert(auditLogs).values(auditRow(auditEvent));
    });
  }

  async findByCredentialHash(hash: string): Promise<AuthSession | undefined> {
    const rows = await this.db.select().from(sessions).where(eq(sessions.credentialHash, hash)).limit(1);
    return rows[0] ? toSession(rows[0]) : undefined;
  }

  async findByRefreshTokenHash(hash: string): Promise<AuthSession | undefined> {
    const rows = await this.db.select().from(sessions).where(eq(sessions.refreshTokenHash, hash)).limit(1);
    return rows[0] ? toSession(rows[0]) : undefined;
  }

  async deleteById(id: string, auditEvent: AuthAuditEvent): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx.delete(sessions).where(eq(sessions.id, id));
      await tx.insert(auditLogs).values(auditRow(auditEvent));
    });
  }
}
