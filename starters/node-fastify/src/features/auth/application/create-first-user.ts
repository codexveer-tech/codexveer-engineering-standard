import { createUuidV7 } from '../../../lib/uuidv7.js';
import type { UserRepository } from '../domain/auth-types.js';
import { hashPassword } from '../infrastructure/password-hasher.js';

type FirstUser = { email: string; password: string; name: string };

/** Creates one administrator, once. An existing account is left unchanged. */
export async function createFirstUser(
  users: UserRepository,
  input: FirstUser,
): Promise<'created' | 'exists'> {
  const email = input.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    throw new Error('FIRST_USER_EMAIL must be a valid email address.');
  if (input.password.length < 12 || input.password === 'ChangeMe123!') {
    throw new Error(
      'FIRST_USER_PASSWORD must be at least 12 characters and not the demo password.',
    );
  }
  if (await users.findByEmail(email)) return 'exists';
  await users.createIfAbsent({
    id: createUuidV7(),
    email,
    name: input.name.trim() || 'Administrator',
    role: 'admin',
    passwordHash: await hashPassword(input.password),
  });
  return 'created';
}
