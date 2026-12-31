
import type { SessionRepository, UserRepository } from '../domain/auth-types.js';
import type { AuthSession, StoredUser } from '../domain/auth-types.js';

export class InMemoryUserRepository implements UserRepository {
  constructor(private readonly users: StoredUser[]) {}
  async findByEmail(email: string): Promise<StoredUser | undefined> {
    return this.users.find((user) => user.email.toLowerCase() === email.toLowerCase());
  }
  async findById(id: string): Promise<StoredUser | undefined> {
    return this.users.find((user) => user.id === id);
  }
}

export class InMemorySessionRepository implements SessionRepository {
  private readonly sessions = new Map<string, AuthSession>();
  async save(session: AuthSession): Promise<void> { this.sessions.set(session.id, { ...session }); }
  async findByCredentialHash(hash: string): Promise<AuthSession | undefined> {
    const value = [...this.sessions.values()].find((session) => session.credentialHash === hash);
    return value ? { ...value } : undefined;
  }
  async findByRefreshTokenHash(hash: string): Promise<AuthSession | undefined> {
    const value = [...this.sessions.values()].find((session) => session.refreshTokenHash === hash);
    return value ? { ...value } : undefined;
  }
  async deleteById(id: string): Promise<void> { this.sessions.delete(id); }
}
