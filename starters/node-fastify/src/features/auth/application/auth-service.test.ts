import { describe, expect, it, vi } from 'vitest';
import * as hasher from '../infrastructure/password-hasher.js';
import { AuthService } from './auth-service.js';
import type { AuthSession, SessionRepository, UserRepository } from '../domain/auth-types.js';

vi.mock('../infrastructure/password-hasher.js', async (load) => {
  const real = await load<typeof import('../infrastructure/password-hasher.js')>();
  return { ...real, verifyPassword: vi.fn(real.verifyPassword) };
});

const noUsers: UserRepository = {
  findByEmail: async () => undefined,
  findById: async () => undefined,
  createIfAbsent: async () => {},
};

describe('AuthService.login', () => {
  it('does the same password work for an unknown email, so timing does not reveal accounts', async () => {
    const record = vi.fn(async () => {});
    const service = new AuthService(noUsers, {
      record,
      countLoginAttempt: async () => ({ attempts: 1, windowStartedAt: 0 }),
    } as unknown as SessionRepository);
    await expect(
      service.login('nobody@example.test', 'some-password', 'cookie'),
    ).rejects.toMatchObject({ code: 'INVALID_CREDENTIALS' });
    expect(hasher.verifyPassword).toHaveBeenCalledWith(
      'some-password',
      expect.stringMatching(/^argon2id\$/),
    );
    expect(record).toHaveBeenCalledWith({
      event: 'auth.login.failed',
      actorUserId: null,
      sessionIdHash: null,
      metadata: { mode: 'cookie' },
    });
  });
});

describe('AuthService.refreshCookie', () => {
  const day = 24 * 60 * 60 * 1000;
  const session = (): AuthSession => ({
    id: 's',
    userId: 'u',
    mode: 'cookie',
    credentialHash: 'c',
    refreshTokenHash: null,
    createdAt: 0,
    expiresAt: 34 * day,
    refreshExpiresAt: 34 * day,
  });
  const serviceAt = (current: AuthSession, now: number) =>
    new AuthService(
      noUsers,
      {
        findByCredentialHash: async () => current,
        save: async () => {},
      } as unknown as SessionRepository,
      () => now,
    );

  it('never extends a session past 30 days from sign-in', async () => {
    const current = session();
    await serviceAt(current, 20 * day).refreshCookie('token');
    expect(current.expiresAt).toBe(30 * day);
    expect(current.refreshExpiresAt).toBe(30 * day);
  });

  it('refuses to refresh a session that has reached that age', async () => {
    await expect(serviceAt(session(), 30 * day).refreshCookie('token')).rejects.toMatchObject({
      code: 'SESSION_EXPIRED',
    });
  });
});
