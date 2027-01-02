import type { AuthMode } from '../../../types/auth.js';
export type { AuthMode } from '../../../types/auth.js';

export type UserRole = 'admin' | 'user' | 'manager';
export type PublicUser = { id: string; email: string; name: string; role: UserRole };
export type StoredUser = PublicUser & { passwordHash: string };
export type AuthSession = {
  id: string;
  userId: string;
  mode: AuthMode;
  credentialHash: string;
  refreshTokenHash: string | null;
  expiresAt: number;
  refreshExpiresAt: number;
  createdAt: number;
};
export type AuthAuditEvent = {
  event: string;
  actorUserId: string | null;
  sessionIdHash: string | null;
  metadata?: Record<string, unknown>;
};
export interface UserRepository {
  findByEmail(email: string): Promise<StoredUser | undefined>;
  findById(id: string): Promise<StoredUser | undefined>;
  createIfAbsent(user: StoredUser): Promise<void>;
}
export interface SessionRepository {
  save(session: AuthSession, auditEvent: AuthAuditEvent): Promise<void>;
  /** For events with no session change, such as a failed sign-in. */
  record(auditEvent: AuthAuditEvent): Promise<void>;
  /** Replaces the refresh token only if it is still `usedHash`; false means another request got there first. */
  rotateRefresh(
    session: AuthSession,
    usedHash: string,
    auditEvent: AuthAuditEvent,
  ): Promise<boolean>;
  /** Atomically adds one attempt, starting a new window if the old one has passed. */
  countLoginAttempt(
    emailHash: string,
    now: number,
    windowMs: number,
  ): Promise<{ attempts: number; windowStartedAt: number }>;
  clearLoginAttempts(emailHash: string): Promise<void>;
  countAuditEvents(event: string, since: number): Promise<number>;
  findByUsedRefreshTokenHash(hash: string): Promise<AuthSession | undefined>;
  findByCredentialHash(hash: string): Promise<AuthSession | undefined>;
  findByRefreshTokenHash(hash: string): Promise<AuthSession | undefined>;
  deleteById(id: string, auditEvent: AuthAuditEvent): Promise<void>;
}
export const SESSION_COOKIE_NAME = 'cv_session';
export const CSRF_COOKIE_NAME = 'csrf_token';
export const ACCESS_TOKEN_TTL_MS = 15 * 60 * 1000;
export const SESSION_TTL_MS = 14 * 24 * 60 * 60 * 1000;
/** No session outlives this, however often it is refreshed. */
export const LOGIN_MAX_ATTEMPTS = 10;
export const LOGIN_WINDOW_MS = 15 * 60 * 1000;
export const SESSION_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
