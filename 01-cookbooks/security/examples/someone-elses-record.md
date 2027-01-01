# Worked example: someone else's record

A threat, the unsafe code, the fix and the test that proves it, on the [Node + Fastify starter](../../../starters/node-fastify/README.md).

**In plain words:** being signed in is not permission to see everything. Each time a record is requested, the server must check that it belongs to the person asking.

The starter does not include this feature. The code below was applied to a copy of the starter: the test failed against the unsafe query and passed after the fix, on PostgreSQL 18. All paths are inside `starters/node-fastify/`.

## The threat

A signed-in person asks for `GET /api/v1/documents/<id of another person's document>`. Ids travel in links, logs and screenshots, so assume they are known. This is called broken object-level authorization, and it heads the OWASP API Security Top 10.

```mermaid
sequenceDiagram
  participant M as Mallory, signed in
  participant A as API
  participant D as Database
  M->>A: GET /documents/alices-id
  A->>A: session is valid
  alt unsafe: look up by id only
    A->>D: where id = ?
    A-->>M: 200, Alice's document
  else fixed: look up by id and owner
    A->>D: where id = ? and owner_id = ?
    A-->>M: 404
  end
```

## The unsafe code

It authenticates, validates the id and uses a parameterised query, and still leaks:

```ts
async find(id: string, _userId: string) {
  const [row] = await this.db.select().from(documents).where(eq(documents.id, id)); // UNSAFE: any owner
  return row;
}
```

## The fix

Put the owner **in the query**, so a record that is not yours is never loaded:

```ts
import { and, eq } from 'drizzle-orm';
import type { Database } from '../../../db/client.js';
import { documents } from '../../../db/schema/documents.schema.js';

export class DrizzleDocumentRepository {
  constructor(private readonly db: Database) {}

  async find(id: string, userId: string) {
    const [row] = await this.db.select().from(documents).where(and(eq(documents.id, id), eq(documents.ownerId, userId)));
    return row;
  }

  async save(document: typeof documents.$inferInsert) {
    await this.db.insert(documents).values(document);
  }
}
```

## The rest of the feature

The table, `src/db/schema/documents.schema.ts`:

```ts
import { pgTable, uuid, varchar } from 'drizzle-orm/pg-core';
import { users } from './auth.schema.js';

export const documents = pgTable('documents', {
  id: uuid('id').primaryKey(),
  ownerId: uuid('owner_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 200 }).notNull(),
});
```

Add `export * from './documents.schema.js';` to `src/db/schema/index.ts`, then `pnpm db:generate` and `pnpm db:migrate`.

The use case, `src/features/documents/application/document-service.ts`:

```ts
import { AppError } from '../../../shared/errors/app-error.js';
import { createUuidV7 } from '../../../lib/uuidv7.js';
import type { DrizzleDocumentRepository } from '../infrastructure/drizzle-document-repository.js';

export class DocumentService {
  constructor(private readonly repository: Pick<DrizzleDocumentRepository, 'find' | 'save'>) {}

  async get(id: string, userId: string) {
    const document = await this.repository.find(id, userId);
    // "Not yours" and "does not exist" look the same, so ids cannot be probed.
    if (!document) throw new AppError(404, 'DOCUMENT_NOT_FOUND', 'The requested document was not found.');
    return { id: document.id, title: document.title };
  }

  async create(userId: string, title: string) {
    const document = { id: createUuidV7(), ownerId: userId, title };
    await this.repository.save(document);
    return { id: document.id, title };
  }
}
```

The routes, `src/features/documents/http/document-routes.ts`:

```ts
import type { FastifyPluginAsync, FastifyRequest } from 'fastify';
import { Type, type TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import { AppError } from '../../../shared/errors/app-error.js';
import { errorResponses } from '../../../shared/errors/error-schema.js';
import type { DocumentService } from '../application/document-service.js';

const DocumentSchema = Type.Object({ id: Type.String(), title: Type.String() });
const ParamsSchema = Type.Object({ id: Type.String({ format: 'uuid' }) });
// No ownerId here: an extra field is dropped before the handler sees it.
const CreateSchema = Type.Object({ title: Type.String({ minLength: 1, maxLength: 200 }) }, { additionalProperties: false });

type Options = { userId: (request: FastifyRequest) => Promise<string | undefined>; security: { [name: string]: string[] }[] };

export function documentRoutes(service: DocumentService, { userId, security }: Options): FastifyPluginAsync {
  return async function registerDocumentRoutes(fastify) {
    const app = fastify.withTypeProvider<TypeBoxTypeProvider>();
    const signedInUser = async (request: FastifyRequest) => {
      const id = await userId(request);
      if (!id) throw new AppError(401, 'AUTHENTICATION_REQUIRED', 'Authentication is required.');
      return id;
    };

    app.get(
      '/documents/:id',
      { schema: { security, params: ParamsSchema, response: { 200: DocumentSchema, ...errorResponses(400, 401, 404) } } },
      async (request) => service.get(request.params.id, await signedInUser(request)),
    );

    app.post(
      '/documents',
      { schema: { security, body: CreateSchema, response: { 201: DocumentSchema, ...errorResponses(400, 401, 403) } } },
      async (request, reply) => reply.code(201).send(await service.create(await signedInUser(request), request.body.title)),
    );
  };
}
```

In `src/app/build-app.ts`, register them after the task routes:

```ts
await app.register(documentRoutes(new DocumentService(new DrizzleDocumentRepository(db)), {
  security: signedIn,
  userId: async (request) => (await authService.authenticate(currentCredential(request, config.authMode), config.authMode))?.id,
}), { prefix: API_PREFIX });
```

## The test

Test with **two** people. A test with one user passes against the unsafe code. `src/documents.test.ts`:

```ts
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { buildApp } from './app/build-app.js';
import { readConfig } from './config/config.js';
import { createDatabase } from './db/client.js';
import { createFirstUser } from './features/auth/application/create-first-user.js';
import { DrizzleUserRepository } from './features/auth/infrastructure/drizzle-user-repository.js';

let container: Awaited<ReturnType<PostgreSqlContainer['start']>> | undefined;
let app: Awaited<ReturnType<typeof buildApp>> | undefined;
const password = 'another-person-password';

async function signIn(email: string, secret: string) {
  const login = await app!.inject({ method: 'POST', url: '/api/v1/auth/login', payload: { email, password: secret } });
  return { authorization: `Bearer ${(login.json() as { accessToken: string }).accessToken}` };
}

describe('documents belong to their owner', () => {
  beforeAll(async () => {
    container = await new PostgreSqlContainer('postgres:18.7-alpine')
      .withDatabase('codexveer_example')
      .withUsername('codexveer')
      .withPassword('codexveer_test_password')
      .start();
    const pool = new Pool({ connectionString: container.getConnectionUri() });
    await migrate(drizzle(pool), { migrationsFolder: './src/db/migrations' });
    await createFirstUser(new DrizzleUserRepository(createDatabase(pool)), { email: 'other@example.test', password, name: 'Other' });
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

  it('hides a document from everyone but its owner', async () => {
    const owner = await signIn('demo@codexveer.dev', 'ChangeMe123!');
    const other = await signIn('other@example.test', password);
    const created = await app!.inject({ method: 'POST', url: '/api/v1/documents', headers: owner, payload: { title: 'Salary plan' } });
    const url = `/api/v1/documents/${(created.json() as { id: string }).id}`;

    expect((await app!.inject({ url, headers: owner })).statusCode).toBe(200);
    // The attack: a real, signed-in person who knows the id.
    const stolen = await app!.inject({ url, headers: other });
    expect(stolen.statusCode).toBe(404);
    expect(stolen.body).not.toContain('Salary plan');
  });

  it('takes the owner from the session, not from the request', async () => {
    const owner = await signIn('demo@codexveer.dev', 'ChangeMe123!');
    const other = await signIn('other@example.test', password);
    const response = await app!.inject({ method: 'POST', url: '/api/v1/documents', headers: other, payload: { title: 'Mine', ownerId: '01900000-0000-7000-8000-000000000000' } });
    // Fastify drops the extra field; the sender is still the owner.
    expect(response.statusCode).toBe(201);
    const url = `/api/v1/documents/${(response.json() as { id: string }).id}`;
    expect((await app!.inject({ url, headers: other })).statusCode).toBe(200);
    expect((await app!.inject({ url, headers: owner })).statusCode).toBe(404);
  });
});
```

The contract test also needs the two new operations, then `pnpm exec vitest run api.contract -u --coverage.enabled=false`; see [publishing the change](../../backend/node-fastify/examples/complete-a-task.md#7-publish-the-change-to-the-api).

## Why each choice

| Choice | Reason |
|---|---|
| `404`, not `403` | A `403` confirms that the id exists |
| Owner taken from the session | Anything sent by the client can be changed |
| A response schema | `ownerId` and future internal columns are not sent out |
| Check in the query | No path can load the record and forget to compare |

An extra field such as `ownerId` in the body is not rejected by the starter: Fastify removes it before the handler runs. The request succeeds and the sender remains the owner.

## Apply the same question everywhere

For every route that takes an id, and every list, ask: **whose records can this return?** Updates and deletes need the same owner condition. Shared or team records need a membership check instead.
