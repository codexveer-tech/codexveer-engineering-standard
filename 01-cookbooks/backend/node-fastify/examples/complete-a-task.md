# Worked example: complete a task

Add one feature to the [Node + Fastify starter](../../../../starters/node-fastify/README.md), from the database to the test. The result is `POST /api/v1/tasks/{id}/complete`.

**In plain words:** a person marks a task as done. Only signed-in users can do it, clicking twice does no harm, and the first completion time is kept.

The starter does not include this feature. Type it in yourself; every step below was run against the starter and passed its checks.

## Decide the behaviour first

| Question | Answer |
|---|---|
| Who may do it? | A signed-in user, as for the other task routes |
| What if it is already complete? | Return it unchanged, so a retry is safe |
| What if it does not exist? | `404` with `TASK_NOT_FOUND` |
| What is returned? | The task, in the same shape as today |

The example tasks have no owner, so any signed-in user may complete any task. In a real product, also check that this user may change this record.

## The path of the request

```mermaid
sequenceDiagram
  participant C as Client
  participant H as http: route
  participant S as application: service
  participant R as infrastructure: repository
  participant D as PostgreSQL
  C->>H: POST /api/v1/tasks/{id}/complete
  H->>H: session, id shape, CSRF
  H->>S: complete(id)
  S->>R: markCompleted(id, now)
  R->>D: UPDATE ... WHERE id = ? AND completed = false
  S->>R: findById(id)
  R-->>S: task or nothing
  S-->>C: 200 task, or 404
```

Build it from the inside out. All paths are inside `starters/node-fastify/`.

## 1. Database: record when it was completed

In `src/db/schema/tasks.schema.ts`, add the column above `createdAt`:

```ts
completedAt: timestamp('completed_at', { withTimezone: true }),
```

Generate the migration, read it, and commit it:

```bash
pnpm db:generate
```

It should contain one statement. A new column without `NOT NULL` is safe to add while the old version is still running.

```sql
ALTER TABLE "tasks" ADD COLUMN "completed_at" timestamp with time zone;
```

Apply it to your local database with `pnpm db:migrate`.

## 2. Domain: say what storage must do

In `src/features/tasks/domain/task-repository.ts`, add to the interface:

```ts
/** Marks an open task complete. A completed or missing task is left as it is. */
markCompleted(id: string, at: Date): Promise<void>;
```

## 3. Infrastructure: one conditional update

In `src/features/tasks/infrastructure/drizzle-task-repository.ts`, import `and` from `drizzle-orm` and add:

```ts
// One conditional update: two requests at once cannot overwrite the first completion time.
async markCompleted(id: string, at: Date): Promise<void> {
  await this.db.update(tasks).set({ completed: true, completedAt: at })
    .where(and(eq(tasks.id, id), eq(tasks.completed, false)));
}
```

Reading the task, changing it and saving it would let two requests overwrite each other. The condition inside the `UPDATE` cannot.

## 4. Application: the use case

In `src/features/tasks/application/task-service.ts`:

```ts
async complete(id: string): Promise<Task> {
  await this.repository.markCompleted(id, new Date());
  return this.get(id);
}
```

`get` already raises `TASK_NOT_FOUND`, so a missing task needs no extra code.

## 5. HTTP: the route

In `src/features/tasks/http/task-routes.ts`, inside the plugin:

```ts
// Safe to repeat: completing a completed task changes nothing and still returns it.
app.post(
  '/tasks/:id/complete',
  {
    schema: {
      security,
      params: TaskParamsSchema,
      response: { 200: TaskResponseSchema, ...errorResponses(400, 401, 403, 404) },
    },
  },
  async (request) => service.complete(request.params.id),
);
```

You write no session or CSRF code: the plugin's hook checks the session, and the application checks CSRF on every `POST` in cookie mode.

## 6. Test it

Create `src/complete-task.test.ts`. Like the other database tests it needs Docker.

```ts
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { buildApp } from './app/build-app.js';
import { readConfig } from './config/config.js';

let container: Awaited<ReturnType<PostgreSqlContainer['start']>> | undefined;
let app: Awaited<ReturnType<typeof buildApp>> | undefined;

describe('completing a task', () => {
  beforeAll(async () => {
    container = await new PostgreSqlContainer('postgres:18.7-alpine')
      .withDatabase('codexveer_example')
      .withUsername('codexveer')
      .withPassword('codexveer_test_password')
      .start();
    const pool = new Pool({ connectionString: container.getConnectionUri() });
    await migrate(drizzle(pool), { migrationsFolder: './src/db/migrations' });
    await pool.end();
    app = await buildApp({
      config: readConfig({
        AUTH_MODE: 'bearer',
        CSRF_SECRET: 'test-csrf-secret-that-is-more-than-32-characters',
        CORS_ORIGINS: 'http://localhost:5173',
        DATABASE_URL: container.getConnectionUri(),
      }),
    });
  }, 120_000);

  afterAll(async () => {
    await app?.close();
    await container?.stop();
  });

  it('completes once, can be repeated, and refuses unknown tasks and strangers', async () => {
    if (!app) throw new Error('The app did not start.');
    const login = await app.inject({ method: 'POST', url: '/api/v1/auth/login', payload: { email: 'demo@codexveer.dev', password: 'ChangeMe123!' } });
    const headers = { authorization: `Bearer ${(login.json() as { accessToken: string }).accessToken}` };
    const created = await app.inject({ method: 'POST', url: '/api/v1/tasks', headers, payload: { title: 'Write the example' } });
    const url = `/api/v1/tasks/${(created.json() as { id: string }).id}/complete`;

    expect((await app.inject({ method: 'POST', url })).statusCode).toBe(401);
    for (const attempt of [1, 2]) {
      const response = await app.inject({ method: 'POST', url, headers });
      expect(response.statusCode, `attempt ${attempt}`).toBe(200);
      expect(response.json()).toMatchObject({ completed: true });
    }
    const missing = await app.inject({ method: 'POST', url: '/api/v1/tasks/01900000-0000-7000-8000-000000000000/complete', headers });
    expect(missing.statusCode).toBe(404);
    expect(missing.json()).toMatchObject({ code: 'TASK_NOT_FOUND' });
  });
});
```

## 7. Publish the change to the API

Run `pnpm test` now and the contract test fails. That is the point: a new route is not finished until it is tested against the specification and published.

In `src/api.contract.test.ts`, in "returns documented responses for every operation", add this before the logout call:

```ts
await call('post', '/api/v1/tasks/{id}/complete', 200, { headers, url: `/api/v1/tasks/${task.id}/complete` });
```

Then update the committed specification and **read the difference** before committing it:

```bash
pnpm exec vitest run api.contract -u --coverage.enabled=false
git diff src/api/openapi.json
```

## 8. Check everything

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

## Common mistakes

| Mistake | What goes wrong |
|---|---|
| Querying the database in the route | The rule cannot be reused or tested on its own |
| Read, change, save | Two requests at once lose data |
| No response schema | Internal fields can leak into the response |
| Editing an old migration | Databases that already ran it never get the change |
| Updating `openapi.json` by hand | The file and the code drift apart |

## Related

- [Architecture guide](../Production-Ready%20Node.js%20%2B%20Fastify%20%2B%20TypeScript%20Architecture%20Guide.md)
- [Database guide](../../../database/Production-Ready%20PostgreSQL%20%2B%20Drizzle%20Guide.md)
- [API ADR-0008](../../../../03-architecture-decisions/0008-api-contract-openapi.md)
