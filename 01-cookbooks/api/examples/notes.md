# Worked example: notes with paging and safe retries

Add a small feature to the [Node + Fastify starter](../../../starters/node-fastify/README.md) that follows the [REST + OpenAPI guide](../Production-Ready%20REST%20%2B%20OpenAPI%20%2B%20TypeScript%20API%20Guide.md): `POST /api/v1/notes` and `GET /api/v1/notes`.

**In plain words:** a person saves notes and reads them a page at a time. If the network drops and the app sends "save" again, there is still only one note.

The starter does not include this feature. The code below was applied to the starter and passed its checks on PostgreSQL 18. All paths are inside `starters/node-fastify/`.

## The contract

| Request | Success | Errors |
|---|---|---|
| `POST /api/v1/notes` with `Idempotency-Key` and `{ "text": "..." }` | `201` the note | `400`, `401`, `403`, `409`, `422` |
| `GET /api/v1/notes?cursor=&limit=` | `200` `{ items, nextCursor }` | `400`, `401` |

Every error has the same shape, so a client handles them in one place:

```json
{ "code": "IDEMPOTENCY_KEY_REUSED", "message": "This Idempotency-Key was used for a different request." }
```

| Status | `code` | The client should |
|---|---|---|
| 400 | `REQUEST_VALIDATION_FAILED`, `CURSOR_INVALID` | Fix the request; do not retry it |
| 401 | `AUTHENTICATION_REQUIRED` | Sign in again |
| 403 | `CSRF_VALIDATION_FAILED` | Get a CSRF token (cookie mode) |
| 409 | `REQUEST_IN_PROGRESS` | Wait, then retry with the **same** key |
| 422 | `IDEMPOTENCY_KEY_REUSED` | Use a new key for a new action |

## How a retry stays safe

```mermaid
sequenceDiagram
  participant C as Client
  participant A as API
  participant D as PostgreSQL
  C->>A: POST /notes, key K
  A->>D: claim K
  A->>D: one transaction: save note, store response under K
  A--xC: 201 is lost on the way
  C->>A: same request, key K
  A->>D: claim K, already there
  A-->>C: the stored 201, no second note
```

The client creates the key (`crypto.randomUUID()`) once per action, and reuses it only when retrying that action.

## 1. Tables

Create `src/db/schema/notes.schema.ts`:

```ts
import { index, integer, jsonb, pgTable, primaryKey, text, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';
import { users } from './auth.schema.js';

export const notes = pgTable('notes', {
  id: uuid('id').primaryKey(),
  ownerId: uuid('owner_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  text: varchar('text', { length: 500 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  // One page of one person's notes, in id order.
  index('notes_owner_id_idx').on(table.ownerId, table.id),
]);

/** One row per Idempotency-Key. No status yet means the first request is still running. */
export const idempotencyKeys = pgTable('idempotency_keys', {
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  route: varchar('route', { length: 100 }).notNull(),
  key: varchar('key', { length: 128 }).notNull(),
  payloadHash: text('payload_hash').notNull(),
  status: integer('status'),
  body: jsonb('body'),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
}, (table) => [
  primaryKey({ columns: [table.userId, table.route, table.key] }),
]);
```

Add `export * from './notes.schema.js';` to `src/db/schema/index.ts`, then run `pnpm db:generate`, read the SQL, and run `pnpm db:migrate`.

## 2. Domain

Create `src/features/notes/domain/note-repository.ts`:

```ts
export type Note = { id: string; text: string; createdAt: string };

/** Who sent which key, to which route, with what. */
export type Attempt = { userId: string; route: string; key: string; payloadHash: string };
export type Earlier = { payloadHash: string; status: number | null; body: unknown };

export interface NoteRepository {
  /** Notes of one owner with an id after `after`, in id order. */
  list(ownerId: string, after: string | undefined, limit: number): Promise<Note[]>;
  /** Reserves the key. Returns nothing when reserved, or what is already stored. */
  claim(attempt: Attempt): Promise<Earlier | undefined>;
  /** Saves the note and the response for its key, or neither. */
  create(attempt: Attempt, note: Note): Promise<void>;
  release(attempt: Attempt): Promise<void>;
}
```

## 3. Infrastructure

Create `src/features/notes/infrastructure/drizzle-note-repository.ts`:

```ts
import { and, asc, eq, gt, lt } from 'drizzle-orm';
import type { Database } from '../../../db/client.js';
import { idempotencyKeys, notes } from '../../../db/schema/notes.schema.js';
import type { Attempt, Earlier, Note, NoteRepository } from '../domain/note-repository.js';

const CLAIM_MS = 60_000; // Longer than the request timeout: after this the first attempt is dead.
const KEEP_MS = 24 * 60 * 60 * 1000; // How long a response can be replayed.

const sameKey = ({ userId, route, key }: Attempt) =>
  and(eq(idempotencyKeys.userId, userId), eq(idempotencyKeys.route, route), eq(idempotencyKeys.key, key));

export class DrizzleNoteRepository implements NoteRepository {
  constructor(private readonly db: Database) {}

  async list(ownerId: string, after: string | undefined, limit: number): Promise<Note[]> {
    const rows = await this.db.select().from(notes)
      .where(and(eq(notes.ownerId, ownerId), after ? gt(notes.id, after) : undefined))
      .orderBy(asc(notes.id)).limit(limit);
    return rows.map((row) => ({ id: row.id, text: row.text, createdAt: row.createdAt.toISOString() }));
  }

  async claim(attempt: Attempt): Promise<Earlier | undefined> {
    await this.db.delete(idempotencyKeys).where(and(sameKey(attempt), lt(idempotencyKeys.expiresAt, new Date())));
    // The primary key decides which of two simultaneous requests goes first.
    const claimed = await this.db.insert(idempotencyKeys)
      .values({ ...attempt, expiresAt: new Date(Date.now() + CLAIM_MS) })
      .onConflictDoNothing().returning({ key: idempotencyKeys.key });
    if (claimed.length > 0) return undefined;
    const [row] = await this.db.select().from(idempotencyKeys).where(sameKey(attempt));
    // Released in between: report it as still running, so the client retries.
    return row ?? { payloadHash: attempt.payloadHash, status: null, body: null };
  }

  async create(attempt: Attempt, note: Note): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx.insert(notes).values({ id: note.id, ownerId: attempt.userId, text: note.text, createdAt: new Date(note.createdAt) });
      await tx.update(idempotencyKeys).set({ status: 201, body: note, expiresAt: new Date(Date.now() + KEEP_MS) }).where(sameKey(attempt));
    });
  }

  async release(attempt: Attempt): Promise<void> {
    await this.db.delete(idempotencyKeys).where(sameKey(attempt));
  }
}
```

## 4. Application: the rules

Create `src/features/notes/application/note-service.ts`:

```ts
import { createHash } from 'node:crypto';
import { AppError } from '../../../shared/errors/app-error.js';
import { createUuidV7 } from '../../../lib/uuidv7.js';
import type { Note, NoteRepository } from '../domain/note-repository.js';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

// Clients treat the cursor as opaque, so what is inside can change later.
const encodeCursor = (id: string) => Buffer.from(id).toString('base64url');
function decodeCursor(cursor: string): string {
  const id = Buffer.from(cursor, 'base64url').toString();
  if (!UUID.test(id)) throw new AppError(400, 'CURSOR_INVALID', 'The page cursor is not valid.');
  return id;
}

export class NoteService {
  constructor(private readonly repository: NoteRepository) {}

  async list(ownerId: string, cursor: string | undefined, limit: number) {
    // One extra row tells us whether another page exists.
    const rows = await this.repository.list(ownerId, cursor ? decodeCursor(cursor) : undefined, limit + 1);
    const items = rows.slice(0, limit);
    const last = items.at(-1);
    return { items, nextCursor: rows.length > limit && last ? encodeCursor(last.id) : null };
  }

  /** Creates at most one note per key, and repeats the first answer on a retry. */
  async create(userId: string, key: string, text: string): Promise<Note> {
    const attempt = { userId, route: 'POST /notes', key, payloadHash: createHash('sha256').update(JSON.stringify({ text })).digest('hex') };
    const earlier = await this.repository.claim(attempt);
    if (earlier) {
      if (earlier.payloadHash !== attempt.payloadHash) {
        throw new AppError(422, 'IDEMPOTENCY_KEY_REUSED', 'This Idempotency-Key was used for a different request.');
      }
      if (earlier.status === null) throw new AppError(409, 'REQUEST_IN_PROGRESS', 'The first request with this key is still running. Try again shortly.');
      return earlier.body as Note;
    }
    const note = { id: createUuidV7(), text, createdAt: new Date().toISOString() };
    try {
      await this.repository.create(attempt, note);
    } catch (error) {
      await this.repository.release(attempt); // Nothing was saved, so the key can be used again.
      throw error;
    }
    return note;
  }
}
```

## 5. HTTP: the routes

Create `src/features/notes/http/note-routes.ts`:

```ts
import type { FastifyPluginAsync, FastifyRequest } from 'fastify';
import { Type, type TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import { AppError } from '../../../shared/errors/app-error.js';
import { errorResponses } from '../../../shared/errors/error-schema.js';
import type { NoteService } from '../application/note-service.js';

const NoteSchema = Type.Object({ id: Type.String(), text: Type.String(), createdAt: Type.String() });
const PageSchema = Type.Object({ items: Type.Array(NoteSchema), nextCursor: Type.Union([Type.String(), Type.Null()]) });
const PageQuerySchema = Type.Object({
  cursor: Type.Optional(Type.String({ maxLength: 100 })),
  limit: Type.Integer({ minimum: 1, maximum: 100, default: 20 }),
}, { additionalProperties: false });
const CreateNoteSchema = Type.Object({ text: Type.String({ minLength: 1, maxLength: 500 }) }, { additionalProperties: false });
const KeyHeaderSchema = Type.Object({ 'idempotency-key': Type.String({ minLength: 8, maxLength: 128 }) });

type Options = { userId: (request: FastifyRequest) => Promise<string | undefined>; security: { [name: string]: string[] }[] };

export function noteRoutes(service: NoteService, { userId, security }: Options): FastifyPluginAsync {
  return async function registerNoteRoutes(fastify) {
    const app = fastify.withTypeProvider<TypeBoxTypeProvider>();
    // The owner always comes from the session, never from the request.
    const owners = new WeakMap<FastifyRequest, string>();
    const owner = (request: FastifyRequest) => {
      const id = owners.get(request);
      if (!id) throw new AppError(401, 'AUTHENTICATION_REQUIRED', 'Authentication is required.');
      return id;
    };
    app.addHook('preParsing', async (request, reply) => {
      const id = await userId(request);
      if (!id) return reply.code(401).send({ message: 'Authentication is required.', code: 'AUTHENTICATION_REQUIRED' });
      owners.set(request, id);
    });

    app.get(
      '/notes',
      { schema: { security, querystring: PageQuerySchema, response: { 200: PageSchema, ...errorResponses(400, 401) } } },
      async (request) => service.list(owner(request), request.query.cursor, request.query.limit),
    );

    app.post(
      '/notes',
      { schema: { security, headers: KeyHeaderSchema, body: CreateNoteSchema, response: { 201: NoteSchema, ...errorResponses(400, 401, 403, 409, 422) } } },
      async (request, reply) => {
        const note = await service.create(owner(request), request.headers['idempotency-key'], request.body.text);
        return reply.code(201).send(note);
      },
    );
  };
}
```

## 6. Wire it up

In `src/app/build-app.ts`, import the three classes and register the routes after the task routes:

```ts
await app.register(noteRoutes(new NoteService(new DrizzleNoteRepository(db)), {
  security: signedIn,
  userId: async (request) => (await authService.authenticate(currentCredential(request, config.authMode), config.authMode))?.id,
}), { prefix: API_PREFIX });
```

## 7. Test it

Create `src/notes.test.ts`. Like the other database tests it needs Docker.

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
let authorization = '';

const send = (key: string, text: string) => app!.inject({ method: 'POST', url: '/api/v1/notes', headers: { authorization, 'idempotency-key': key }, payload: { text } });
const page = (query: string) => app!.inject({ url: `/api/v1/notes${query}`, headers: { authorization } });

describe('notes', () => {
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
    const login = await app.inject({ method: 'POST', url: '/api/v1/auth/login', payload: { email: 'demo@codexveer.dev', password: 'ChangeMe123!' } });
    authorization = `Bearer ${(login.json() as { accessToken: string }).accessToken}`;
  }, 120_000);

  afterAll(async () => {
    await app?.close();
    await container?.stop();
  });

  it('creates once per key', async () => {
    const first = await send('key-0000001', 'Pay the invoice');
    const retry = await send('key-0000001', 'Pay the invoice');
    expect(first.statusCode).toBe(201);
    expect(retry.statusCode).toBe(201);
    expect(retry.json()).toEqual(first.json());

    const changed = await send('key-0000001', 'Something else');
    expect(changed.statusCode).toBe(422);
    expect(changed.json()).toMatchObject({ code: 'IDEMPOTENCY_KEY_REUSED' });

    // Sent at the same moment: one creates; the others get that answer or "still running".
    const together = await Promise.all(Array.from({ length: 5 }, () => send('key-0000002', 'Only once')));
    expect(together.every((response) => [201, 409].includes(response.statusCode))).toBe(true);
    expect((await page('')).json().items).toHaveLength(2);
  });

  it('returns every note once, page by page', async () => {
    for (let n = 0; n < 5; n += 1) await send(`page-key-${n}`, `Note ${n}`);
    const seen: string[] = [];
    let cursor = '';
    do {
      const body = (await page(`?limit=3${cursor}`)).json() as { items: { id: string }[]; nextCursor: string | null };
      seen.push(...body.items.map((item) => item.id));
      cursor = body.nextCursor ? `&cursor=${body.nextCursor}` : '';
    } while (cursor);
    expect(seen).toHaveLength(7);
    expect(new Set(seen).size).toBe(7);
  });

  it('answers mistakes with one error shape', async () => {
    const noKey = await app!.inject({ method: 'POST', url: '/api/v1/notes', headers: { authorization }, payload: { text: 'x' } });
    expect(noKey.statusCode).toBe(400);
    expect(noKey.json()).toMatchObject({ code: 'REQUEST_VALIDATION_FAILED' });
    expect((await page('?limit=1000')).statusCode).toBe(400);
    expect((await page('?cursor=nonsense')).json()).toMatchObject({ code: 'CURSOR_INVALID' });
    expect((await app!.inject({ url: '/api/v1/notes' })).statusCode).toBe(401);
  });
});
```

## 8. Publish the contract

The contract test fails until every new operation is covered. In `src/api.contract.test.ts`, before the logout call, add:

```ts
await call('post', '/api/v1/notes', 201, { headers: { ...headers, 'idempotency-key': 'contract-key' }, payload: { text: 'Contract note' } });
await call('get', '/api/v1/notes', 200, { headers });
```

```bash
pnpm exec vitest run api.contract -u --coverage.enabled=false
git diff src/api/openapi.json
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

## What this example leaves to you

- **Retention:** a stored response is replayed for 24 hours. Expired rows are removed only when the same key returns, so add a scheduled cleanup.
- **Notes added while someone is paging:** ids are ordered by creation time, not by the moment of commit, so a note saved at a page boundary can be missed until the list is reloaded.
- **Front end:** it must send the header and read `{ items, nextCursor }`, validating both with Zod.
