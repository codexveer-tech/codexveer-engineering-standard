import { Pool } from 'pg';
import { createDatabase } from '../db/client.js';
import { createFirstUser } from '../features/auth/application/create-first-user.js';
import { DrizzleUserRepository } from '../features/auth/infrastructure/drizzle-user-repository.js';

const {
  DATABASE_URL,
  FIRST_USER_EMAIL = '',
  FIRST_USER_PASSWORD = '',
  FIRST_USER_NAME = '',
} = process.env;
if (!DATABASE_URL) throw new Error('Set DATABASE_URL before creating a user.');

const pool = new Pool({ connectionString: DATABASE_URL, max: 1 });
try {
  const result = await createFirstUser(new DrizzleUserRepository(createDatabase(pool)), {
    email: FIRST_USER_EMAIL,
    password: FIRST_USER_PASSWORD,
    name: FIRST_USER_NAME,
  });
  console.log(
    result === 'created' ? 'Administrator created.' : 'That email already exists; nothing changed.',
  );
} finally {
  await pool.end();
}
