import { createHash, randomBytes } from 'node:crypto';
import { AppError } from '../../../shared/errors/app-error.js';
import type { AuthAuditEvent, AuthMode, AuthSession, PublicUser, SessionRepository, UserRepository } from '../domain/auth-types.js';
import { ACCESS_TOKEN_TTL_MS, SESSION_MAX_AGE_MS, SESSION_TTL_MS } from '../domain/auth-types.js';
import { hashPassword, verifyPassword } from '../infrastructure/password-hasher.js';

const digest = (value: string) => createHash('sha256').update(value, 'utf8').digest('hex');
const opaque = () => randomBytes(32).toString('base64url');
const toPublicUser = (user: PublicUser): PublicUser => ({ id: user.id, email: user.email, name: user.name, role: user.role });

function audit(event: string, userId: string, sessionIdHash: string, metadata: Record<string, unknown> = {}): AuthAuditEvent {
  return { event, actorUserId: userId, sessionIdHash, metadata };
}

// Checked when no account matches, so that both cases cost one Argon2id verification.
let decoy: Promise<string> | undefined;
const decoyHash = () => (decoy ??= hashPassword(opaque()));

export class AuthService {
  constructor(private readonly users: UserRepository, private readonly sessions: SessionRepository, private readonly now: () => number = Date.now) {}

  async login(email: string, password: string, mode: AuthMode) {
    const account = await this.users.findByEmail(email.trim().toLowerCase());
    const matches = await verifyPassword(password, account?.passwordHash ?? await decoyHash());
    if (!account || !matches) {
      // No email or password is stored; the user is named only when the account exists.
      await this.sessions.record({ event: 'auth.login.failed', actorUserId: account?.id ?? null, sessionIdHash: null, metadata: { mode } });
      throw new AppError(401, 'INVALID_CREDENTIALS', 'The email address or password is incorrect.');
    }
    const credential = opaque();
    const refreshToken = mode === 'bearer' ? opaque() : null;
    const now = this.now();
    // The stable session primary key is itself a digest of a separate opaque random identifier.
    const sessionIdHash = digest(opaque());
    const session: AuthSession = {
      id: sessionIdHash,
      userId: account.id,
      mode,
      credentialHash: digest(credential),
      refreshTokenHash: refreshToken ? digest(refreshToken) : null,
      expiresAt: now + (mode === 'cookie' ? SESSION_TTL_MS : ACCESS_TOKEN_TTL_MS),
      refreshExpiresAt: now + SESSION_TTL_MS,
      createdAt: now,
    };
    await this.sessions.save(session, audit('auth.session.created', account.id, session.id, { mode }));
    return { user: toPublicUser(account), credential, refreshToken };
  }

  async authenticate(credential: string | undefined, mode: AuthMode): Promise<PublicUser | undefined> {
    if (!credential) return undefined;
    const session = await this.sessions.findByCredentialHash(digest(credential));
    if (!session || session.mode !== mode || session.expiresAt <= this.now()) return undefined;
    const user = await this.users.findById(session.userId);
    return user ? toPublicUser(user) : undefined;
  }

  async refreshCookie(current: string | undefined): Promise<{ credential: string }> {
    if (!current) throw new AppError(401, 'SESSION_REQUIRED', 'A valid session is required.');
    const session = await this.sessions.findByCredentialHash(digest(current));
    const now = this.now();
    const end = session ? session.createdAt + SESSION_MAX_AGE_MS : 0;
    if (!session || session.mode !== 'cookie' || session.refreshExpiresAt <= now || end <= now) {
      throw new AppError(401, 'SESSION_EXPIRED', 'The session has expired. Sign in again.');
    }
    const credential = opaque();
    session.credentialHash = digest(credential);
    session.expiresAt = Math.min(now + SESSION_TTL_MS, end);
    session.refreshExpiresAt = session.expiresAt;
    await this.sessions.save(session, audit('auth.session.refreshed', session.userId, session.id, { mode: 'cookie' }));
    return { credential };
  }

  async refreshBearer(refresh: string | undefined): Promise<{ accessToken: string; refreshToken: string }> {
    if (!refresh) throw new AppError(401, 'REFRESH_TOKEN_REQUIRED', 'A refresh token is required.');
    const invalid = new AppError(401, 'REFRESH_TOKEN_INVALID', 'The refresh token is invalid or expired.');
    const usedHash = digest(refresh);
    const session = await this.sessions.findByRefreshTokenHash(usedHash);
    const now = this.now();
    if (!session) {
      await this.revokeIfReused(usedHash);
      throw invalid;
    }
    if (session.mode !== 'bearer' || session.refreshExpiresAt <= now) throw invalid;
    const accessToken = opaque();
    const refreshToken = opaque();
    session.credentialHash = digest(accessToken);
    session.refreshTokenHash = digest(refreshToken);
    session.expiresAt = now + ACCESS_TOKEN_TTL_MS;
    // The end of the session stays fixed at sign-in plus 14 days.
    if (!(await this.sessions.rotateRefresh(session, usedHash, audit('auth.session.refreshed', session.userId, session.id, { mode: 'bearer' })))) {
      await this.revokeIfReused(usedHash);
      throw invalid;
    }
    return { accessToken, refreshToken };
  }

  /** A used token coming back means two holders, and we cannot tell which is genuine: end the session (ADR-0012). */
  private async revokeIfReused(usedHash: string): Promise<void> {
    const session = await this.sessions.findByUsedRefreshTokenHash(usedHash);
    if (session) {
      await this.sessions.deleteById(session.id, audit('auth.session.reuse_detected', session.userId, session.id, { mode: 'bearer' }));
    }
  }

  async logout(credential: string | undefined, mode: AuthMode): Promise<void> {
    if (!credential) return;
    const session = await this.sessions.findByCredentialHash(digest(credential));
    if (session?.mode === mode) {
      await this.sessions.deleteById(
        session.id,
        audit('auth.session.revoked', session.userId, session.id, { mode }),
      );
    }
  }
}
