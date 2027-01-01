# Worked example: comments on a task

Add a second table to the [Node + Fastify starter](../../../starters/node-fastify/README.md): a relationship, an index, a transaction and a safe schema change.

**In plain words:** people can write comments under a task. The task shows how many there are, and that number never disagrees with the comments themselves.

The starter does not include this feature. Type it in yourself; the code below was run against the starter on PostgreSQL 18 and passed its checks. It stops at the repository. For the route and use case, follow the [back-end worked example](../../backend/node-fastify/examples/complete-a-task.md).

All paths are inside `starters/node-fastify/`.

## Design first

| Question | Answer | Enforced by |
|---|---|---|
| Can a comment exist without a task? | No | `NOT NULL` foreign key |
| Task deleted? | Its comments go too | `ON DELETE CASCADE` |
| Author deleted? | The comment stays, without a name | `ON DELETE SET NULL` |
| Empty comment? | Refused | `CHECK` constraint |
| How are comments read? | By task, oldest first, a limited number | Index on `(task_id, created_at)` |

Rules that must always hold belong in the database. Application checks give friendlier messages, but only the database sees every writer.

```mermaid
erDiagram
  tasks ||--o{ task_comments : has
  users |o--o{ task_comments : writes
  tasks {
    uuid id PK
    varchar title
    integer comment_count
  }
  task_comments {
    uuid id PK
    uuid task_id FK
    uuid author_id FK "empty if the user is deleted"
    varchar body
    timestamptz created_at
  }
  users {
    uuid id PK
  }
```

## 1. Schema

In `src/db/schema/tasks.schema.ts`, import `check` and `integer` from `drizzle-orm/pg-core` and `users` from `./auth.schema.js`. Add to the `tasks` columns:

```ts
commentCount: integer('comment_count').notNull().default(0),
```

Then add the new table:

```ts
export const taskComments = pgTable('task_comments', {
  id: uuid('id').primaryKey().default(sql.raw('uuidv7()')),
  // A comment cannot exist without its task, and goes when the task goes.
  taskId: uuid('task_id').notNull().references(() => tasks.id, { onDelete: 'cascade' }),
  // The comment stays if its author's account is deleted.
  authorId: uuid('author_id').references(() => users.id, { onDelete: 'set null' }),
  body: varchar('body', { length: 2000 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  // Matches the one query: the comments of a task, oldest first.
  index('task_comments_task_created_idx').on(table.taskId, table.createdAt),
  check('task_comments_body_check', sql`length(trim(${table.body})) > 0`),
]);
```

## 2. Migration

```bash
pnpm db:generate
```

Read the SQL before committing it:

```sql
CREATE TABLE "task_comments" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"task_id" uuid NOT NULL,
	"author_id" uuid,
	"body" varchar(2000) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "task_comments_body_check" CHECK (length(trim("task_comments"."body")) > 0)
);
--> statement-breakpoint
ALTER TABLE "tasks" ADD COLUMN "comment_count" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "task_comments" ADD CONSTRAINT "task_comments_task_id_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_comments" ADD CONSTRAINT "task_comments_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "task_comments_task_created_idx" ON "task_comments" USING btree ("task_id","created_at");
```

Why this is safe while the application is running: the new table is empty, and PostgreSQL adds a column with a constant default without rewriting the table. Both still take a short lock, so run it when traffic is low.

Apply it locally with `pnpm db:migrate`.

## 3. Repository and transaction

Create `src/features/tasks/infrastructure/drizzle-comment-repository.ts`:

```ts
import { asc, eq, sql } from 'drizzle-orm';
import type { Database } from '../../../db/client.js';
import { taskComments, tasks } from '../../../db/schema/tasks.schema.js';

export class DrizzleCommentRepository {
  constructor(private readonly db: Database) {}

  /** Adds the comment and counts it, or does neither. Returns false when there is no such task. */
  async add(taskId: string, authorId: string, body: string): Promise<boolean> {
    return this.db.transaction(async (tx) => {
      // The database adds 1 itself, so two comments at once are both counted.
      const counted = await tx.update(tasks).set({ commentCount: sql`${tasks.commentCount} + 1` })
        .where(eq(tasks.id, taskId)).returning({ id: tasks.id });
      if (counted.length === 0) return false;
      await tx.insert(taskComments).values({ taskId, authorId, body });
      return true;
    });
  }

  list(taskId: string, limit = 50) {
    return this.db.select().from(taskComments).where(eq(taskComments.taskId, taskId))
      .orderBy(asc(taskComments.createdAt), asc(taskComments.id)).limit(limit);
  }
}
```

Two choices matter here:

- **One transaction.** If the insert is refused, the count is undone with it.
- **`comment_count + 1` in SQL.** Reading the number, adding one in JavaScript and saving it loses comments when two arrive together.

A stored count is worth it only when lists show it often. Otherwise, count the rows when you need them.

## 4. Test it

Create `src/task-comments.test.ts`. Like the other database tests it needs Docker.

```ts
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { Pool } from 'pg';
import { eq } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { createDatabase } from './db/client.js';
import { tasks, users } from './db/schema/index.js';
import { DrizzleCommentRepository } from './features/tasks/infrastructure/drizzle-comment-repository.js';

let container: Awaited<ReturnType<PostgreSqlContainer['start']>> | undefined;
let pool: Pool | undefined;

describe('task comments', () => {
  beforeAll(async () => {
    container = await new PostgreSqlContainer('postgres:18.7-alpine')
      .withDatabase('codexveer_example')
      .withUsername('codexveer')
      .withPassword('codexveer_test_password')
      .start();
    pool = new Pool({ connectionString: container.getConnectionUri() });
    await migrate(createDatabase(pool), { migrationsFolder: './src/db/migrations' });
  }, 120_000);

  afterAll(async () => {
    await pool?.end();
    await container?.stop();
  });

  it('keeps comments and their count in step', async () => {
    if (!pool) throw new Error('The database did not start.');
    const db = createDatabase(pool);
    const comments = new DrizzleCommentRepository(db);
    const [author] = await db.insert(users).values({ email: 'a@example.test', name: 'A', passwordHash: 'x' }).returning();
    const [task] = await db.insert(tasks).values({ title: 'Write the example' }).returning();
    if (!author || !task) throw new Error('Setup failed.');
    const count = async () => (await db.select().from(tasks).where(eq(tasks.id, task.id)))[0]?.commentCount;

    await Promise.all(Array.from({ length: 10 }, (_, n) => comments.add(task.id, author.id, `Comment ${n}`)));
    expect(await count()).toBe(10);
    expect(await comments.list(task.id)).toHaveLength(10);

    // The count is raised first, then the insert is refused: both must be undone.
    await expect(comments.add(task.id, author.id, '   ')).rejects.toThrow();
    expect(await count()).toBe(10);

    expect(await comments.add('01900000-0000-7000-8000-000000000000', author.id, 'Nobody')).toBe(false);

    await db.delete(users).where(eq(users.id, author.id));
    expect((await comments.list(task.id))[0]?.authorId).toBeNull();

    await db.delete(tasks).where(eq(tasks.id, task.id));
    expect(await comments.list(task.id)).toHaveLength(0);
  });

  it('finds the comments of a task through the index', async () => {
    if (!pool) throw new Error('The database did not start.');
    await pool.query(`
      WITH t AS (INSERT INTO tasks (title) SELECT 'Task ' || n FROM generate_series(1, 500) n RETURNING id)
      INSERT INTO task_comments (task_id, body) SELECT t.id, 'Comment' FROM t, generate_series(1, 100)`);
    await pool.query('ANALYZE task_comments');
    const id = (await pool.query<{ task_id: string }>('SELECT task_id FROM task_comments LIMIT 1')).rows[0]?.task_id;
    const plan = await pool.query<{ 'QUERY PLAN': string }>(
      'EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM task_comments WHERE task_id = $1 ORDER BY created_at, id LIMIT 50', [id]);
    const text = plan.rows.map((row) => row['QUERY PLAN']).join('\n');
    process.stdout.write(`${text}\n`);
    expect(text).toContain('task_comments_task_created_idx');
  });
});
```

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

## 5. Check that the index is used

The second test prints the query plan. On 50,000 generated comments it included:

```text
Bitmap Index Scan on task_comments_task_created_idx
  Index Cond: (task_id = ...)
```

Without the index PostgreSQL would read every comment to find one task's hundred. Check plans on realistic volumes: on a tiny table, reading everything is cheaper and the index is ignored.

## Changing a table that is already in use

Suppose `author_id` must later become required. One step would fail on existing empty rows and break the old version still running. Do it in stages, each its own release:

1. Deploy code that always writes an author.
2. Fill the empty rows in small batches, or decide to delete them.
3. Only then add `NOT NULL`, and change `ON DELETE SET NULL` to match, since the two now conflict.

## Common mistakes

| Mistake | What goes wrong |
|---|---|
| No foreign key | Comments point at tasks that no longer exist |
| No index on the foreign key | Lists and task deletion slow down as the table grows |
| Read, add one, save | Lost updates |
| No limit on the list | One busy task returns thousands of rows |
| `db:push` on a shared database | No reviewed history, and possible data loss |

## Related

- [PostgreSQL + Drizzle guide](../Production-Ready%20PostgreSQL%20%2B%20Drizzle%20Guide.md)
- [Database ADR-0006](../../../03-architecture-decisions/0006-database-default-postgresql.md)
