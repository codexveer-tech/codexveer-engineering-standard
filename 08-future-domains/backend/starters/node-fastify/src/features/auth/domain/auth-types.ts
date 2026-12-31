import type { AuthMode } from '../../../types/auth.js';
export type { AuthMode } from '../../../types/auth.js';

export type UserRole = 'admin' | 'user' | 'manager';
export type PublicUser = { id: string; email: string; name: string; role: UserRole };
export type StoredUser = PublicUser & { passwordHash: string };
export type AuthSession = {
  id: string; userId: string; mode: AuthMode; credentialHash: string;
  refreshTokenHash: string | null; expiresAt: number; refreshExpiresAt: number;
};
export interface UserRepository {
  findByEmail(email: string): Promise<StoredUser | undefined>;
  findById(id: string): Promise<StoredUser | undefined>;
}
export interface SessionRepository {
  save(session: AuthSession): Promise<void>;
  findByCredentialHash(hash: string): Promise<AuthSession | undefined>;
  findByRefreshTokenHash(hash: string): Promise<AuthSession | undefined>;
  deleteById(id: string): Promise<void>;
}
export const SESSION_COOKIE_NAME = 'cv_session';
export const CSRF_COOKIE_NAME = 'csrf_token';
export const ACCESS_TOKEN_TTL_MS = 15 * 60 * 1000;
export const SESSION_TTL_MS = 14 * 24 * 60 * 60 * 1000;
