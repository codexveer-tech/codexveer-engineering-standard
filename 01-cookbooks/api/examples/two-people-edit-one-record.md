# Learning example: two people edit the same task

**For learning only.** Nothing here is a rule, and the starter does not include it. Adopting it in a project is that project's decision.

**In plain words:** Asha and Ravi open the same task. Asha saves. Ravi saves a minute later from the old copy. Without a check, Asha's change disappears and nobody notices. With a version number, Ravi is told, shown the newer copy and asked again.

```mermaid
sequenceDiagram
  participant A as Asha
  participant S as API
  participant R as Ravi
  A->>S: read task (version 1)
  R->>S: read task (version 1)
  A->>S: save, version 1
  S-->>A: 200, version 2
  R->>S: save, version 1
  S-->>R: 409, here is version 2
  R->>S: save, version 2
  S-->>R: 200, version 3
```

The code below was applied to a copy of the [Node + Fastify starter](../../../starters/node-fastify/README.md) and passed its tests on PostgreSQL 18. Paths are inside `starters/node-fastify/`.

## 1. Give the record a version

In `src/db/schema/tasks.schema.ts`, import `integer` and add:

```ts
version: integer('version').notNull().default(1),
```

Run `pnpm db:generate`. Add `version: number` to the `Task` type, set it to `1` where a task is created, copy `row.version` in `toTask`, and add `rename` to the repository port.

## 2. Check and write in one statement

`src/features/tasks/infrastructure/drizzle-task-repository.ts` (also import `and` and `sql`):

```ts
  async rename(id: string, title: string, version: number): Promise<Task | undefined> {
    // One statement checks and writes, so two requests cannot both succeed.
    const rows = await this.db
      .update(tasks)
      .set({ title, version: sql`${tasks.version} + 1` })
      .where(and(eq(tasks.id, id), eq(tasks.version, version)))
      .returning();
    return rows[0] ? toTask(rows[0]) : undefined;
  }
```

Reading the version first and writing afterwards would let both requests pass the check.

## 3. Tell the difference between "gone" and "changed"

`src/features/tasks/application/task-service.ts`:

```ts
  /** `current` is set when someone else saved first. */
  async rename(id: string, title: string, version: number): Promise<{ task: Task } | { current: Task }> {
    const task = await this.repository.rename(id, title.trim(), version);
    // Nothing was written: either the task is gone (get throws 404) or the version moved on.
    return task ? { task } : { current: await this.get(id) };
  }
```

## 4. Answer with the newer copy

`src/features/tasks/http/task-routes.ts`. Add `version: Type.Integer()` to the response schema, then:

```ts
const RenameTaskBodySchema = Type.Object(
  {
    title: Type.String({ minLength: 2, maxLength: 120 }),
    version: Type.Integer({ minimum: 1 }),
  },
  { additionalProperties: false },
);
```

```ts
    app.patch(
      '/tasks/:id',
      {
        schema: {
          security,
          params: TaskParamsSchema,
          body: RenameTaskBodySchema,
          response: { 200: TaskResponseSchema, ...errorResponses(400, 401, 403, 404, 409) },
        },
      },
      async (request, reply) => {
        const result = await service.rename(request.params.id, request.body.title, request.body.version);
        if ('task' in result) return result.task;
        return reply.code(409).send({
          message: 'Someone else changed this task. Review their version and save again.',
          code: 'TASK_VERSION_CONFLICT',
          details: { current: result.current },
        });
      },
    );
```

The reply keeps the usual `ApiError` shape; the newer copy goes in `details`.

## 5. Prove it

Add to `src/app.test.ts`:

```ts
  it('refuses a save made from an old copy', async () => {
    const app = await makeApp();
    const { session, csrf } = await cookieLogin(app);
    const headers = { cookie: cookieHeader(session, csrf), 'x-csrf-token': csrf };
    const created = await app.inject({ method: 'POST', url: '/api/v1/tasks', headers, payload: { title: 'Draft' } });
    const { id, version } = created.json();
    const save = (title: string) =>
      app.inject({ method: 'PATCH', url: `/api/v1/tasks/${id}`, headers, payload: { title, version } });

    const [first, second] = await Promise.all([save('Asha writes'), save('Ravi writes')]);

    expect([first.statusCode, second.statusCode].sort()).toEqual([200, 409]);
    const winner = first.statusCode === 200 ? first : second;
    const loser = first.statusCode === 200 ? second : first;
    expect(loser.json().code).toBe('TASK_VERSION_CONFLICT');
    expect(loser.json().details.current).toEqual(winner.json());
    expect(winner.json().version).toBe(2);
  });
```

The contract test must call the new operation too: add `'patch'` to its `Method` type, send `method.toUpperCase()` instead of treating everything but `get` as `POST`, call `PATCH /api/v1/tasks/{id}` once for 200 and once for 409, and run `pnpm openapi:generate`.

## What the screen should do

Keep what the user typed, show the newer copy beside it and let them choose. Never resend with the new version without asking: that is the overwrite again.
