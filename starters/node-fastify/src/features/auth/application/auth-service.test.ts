import { describe, expect, it, vi } from 'vitest';
import * as hasher from '../infrastructure/password-hasher.js';
import { AuthService } from './auth-service.js';
import type { SessionRepository, UserRepository } from '../domain/auth-types.js';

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
    const service = new AuthService(noUsers, {} as SessionRepository);
    await expect(service.login('nobody@example.test', 'some-password', 'cookie'))
      .rejects.toMatchObject({ code: 'INVALID_CREDENTIALS' });
    expect(hasher.verifyPassword).toHaveBeenCalledWith('some-password', expect.stringMatching(/^argon2id\$/));
  });
});
