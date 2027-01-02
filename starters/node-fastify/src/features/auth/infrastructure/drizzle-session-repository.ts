import { and, count, eq, gte, lt, sql } from 'drizzle-orm';
import type { Database } from '../../../db/client.js';
import {
  auditLogs,
  loginAttempts,
  sessions,
  usedRefreshTokens,
} from '../../../db/schema/auth.schema.js';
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
    createdAt: row.createdAt.getTime(),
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
      await tx
        .insert(sessions)
        .values({
          id: session.id,
          userId: session.userId,
          mode: session.mode,
          credentialHash: session.credentialHash,
          refreshTokenHash: session.refreshTokenHash,
          expiresAt: new Date(session.expiresAt),
          refreshExpiresAt: new Date(session.refreshExpiresAt),
          createdAt: new Date(session.createdAt),
        })
        .onConflictDoUpdate({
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

  async countLoginAttempt(
    emailHash: string,
    now: number,
    windowMs: number,
  ): Promise<{ attempts: number; windowStartedAt: number }> {
    const started = new Date(now);
    const passed = sql`${loginAttempts.windowStartedAt} <= ${new Date(now - windowMs).toISOString()}::timestamptz`;
    const [row] = await this.db
      .insert(loginAttempts)
      .values({ emailHash, attempts: 1, windowStartedAt: started })
      .onConflictDoUpdate({
        target: loginAttempts.emailHash,
        set: {
          attempts: sql`CASE WHEN ${passed} THEN 1 ELSE ${loginAttempts.attempts} + 1 END`,
          windowStartedAt: sql`CASE WHEN ${passed} THEN ${started.toISOString()}::timestamptz ELSE ${loginAttempts.windowStartedAt} END`,
        },
      })
      .returning();
    return { attempts: row!.attempts, windowStartedAt: row!.windowStartedAt.getTime() };
  }

  async clearLoginAttempts(emailHash: string): Promise<void> {
    await this.db.delete(loginAttempts).where(eq(loginAttempts.emailHash, emailHash));
  }

  async countAuditEvents(event: string, since: number): Promise<number> {
    const [row] = await this.db
      .select({ total: count() })
      .from(auditLogs)
      .where(and(eq(auditLogs.event, event), gte(auditLogs.createdAt, new Date(since))));
    return row?.total ?? 0;
  }

  async record(auditEvent: AuthAuditEvent): Promise<void> {
    await this.db.insert(auditLogs).values(auditRow(auditEvent));
  }

  async rotateRefresh(
    session: AuthSession,
    usedHash: string,
    auditEvent: AuthAuditEvent,
  ): Promise<boolean> {
    return this.db.transaction(async (tx) => {
      const updated = await tx
        .update(sessions)
        .set({
          credentialHash: session.credentialHash,
          refreshTokenHash: session.refreshTokenHash,
          expiresAt: new Date(session.expiresAt),
        })
        .where(and(eq(sessions.id, session.id), eq(sessions.refreshTokenHash, usedHash)))
        .returning({ id: sessions.id });
      if (!updated.length) return false;
      await tx.insert(usedRefreshTokens).values({ tokenHash: usedHash, sessionId: session.id });
      await tx.insert(auditLogs).values(auditRow(auditEvent));
      return true;
    });
  }

  async findByUsedRefreshTokenHash(hash: string): Promise<AuthSession | undefined> {
    const rows = await this.db
      .select({ session: sessions })
      .from(usedRefreshTokens)
      .innerJoin(sessions, eq(sessions.id, usedRefreshTokens.sessionId))
      .where(eq(usedRefreshTokens.tokenHash, hash))
      .limit(1);
    return rows[0] ? toSession(rows[0].session) : undefined;
  }

  async findByCredentialHash(hash: string): Promise<AuthSession | undefined> {
    const rows = await this.db
      .select()
      .from(sessions)
      .where(eq(sessions.credentialHash, hash))
      .limit(1);
    return rows[0] ? toSession(rows[0]) : undefined;
  }

  async findByRefreshTokenHash(hash: string): Promise<AuthSession | undefined> {
    const rows = await this.db
      .select()
      .from(sessions)
      .where(eq(sessions.refreshTokenHash, hash))
      .limit(1);
    return rows[0] ? toSession(rows[0]) : undefined;
  }

  /** Removes sessions that can no longer be used or refreshed. Safe to run from several instances. */
  async deleteExpired(now: Date): Promise<number> {
    // Attempt windows older than a day can no longer block anyone.
    await this.db
      .delete(loginAttempts)
      .where(lt(loginAttempts.windowStartedAt, new Date(now.getTime() - 86_400_000)));
    const result = await this.db
      .delete(sessions)
      .where(and(lt(sessions.expiresAt, now), lt(sessions.refreshExpiresAt, now)));
    return result.rowCount ?? 0;
  }

  async deleteById(id: string, auditEvent: AuthAuditEvent): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx.delete(sessions).where(eq(sessions.id, id));
      await tx.insert(auditLogs).values(auditRow(auditEvent));
    });
  }
}
