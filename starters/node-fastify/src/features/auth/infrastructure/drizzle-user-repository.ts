import { eq } from 'drizzle-orm';
import type { Database } from '../../../db/client.js';
import { users } from '../../../db/schema/auth.schema.js';
import type { StoredUser, UserRepository } from '../domain/auth-types.js';

export class DrizzleUserRepository implements UserRepository {
  constructor(private readonly db: Database) {}

  async findByEmail(email: string): Promise<StoredUser | undefined> {
    const rows = await this.db
      .select()
      .from(users)
      .where(eq(users.email, email.trim().toLowerCase()))
      .limit(1);
    const user = rows[0];
    return user
      ? {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          passwordHash: user.passwordHash,
        }
      : undefined;
  }

  async findById(id: string): Promise<StoredUser | undefined> {
    const rows = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    const user = rows[0];
    return user
      ? {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          passwordHash: user.passwordHash,
        }
      : undefined;
  }

  async createIfAbsent(user: StoredUser): Promise<void> {
    await this.db
      .insert(users)
      .values({
        id: user.id,
        email: user.email.trim().toLowerCase(),
        name: user.name,
        role: user.role,
        passwordHash: user.passwordHash,
      })
      .onConflictDoNothing({ target: users.email });
  }
}
