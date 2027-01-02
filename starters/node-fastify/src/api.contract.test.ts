import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { Ajv2020 } from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { buildApp } from './app/build-app.js';
import { readConfig } from './config/config.js';

type App = Awaited<ReturnType<typeof buildApp>>;
type Method = 'get' | 'post';
type Spec = {
  paths: Record<
    string,
    Record<
      string,
      { responses: Record<string, { content?: { 'application/json'?: { schema: object } } }> }
    >
  >;
};
type Request = { url?: string; payload?: object; headers?: Record<string, string> };

let container: Awaited<ReturnType<PostgreSqlContainer['start']>> | undefined;
let databaseUrl = '';
const apps: App[] = [];
const ajv = new Ajv2020({ strict: false });
addFormats.default(ajv);

async function makeApp(mode: 'cookie' | 'bearer', rateLimitMax = 500) {
  const config = readConfig({
    AUTH_MODE: mode,
    CSRF_SECRET: 'test-csrf-secret-that-is-more-than-32-characters',
    CORS_ORIGINS: 'http://localhost:5173',
    DATABASE_URL: databaseUrl,
  });
  const app = await buildApp({ config, rateLimitMax });
  await app.ready();
  apps.push(app);
  return app;
}

/** Sends a request and checks the real response against the published schema for its status. */
function contract(app: App, seen: Set<string>) {
  const spec = app.swagger() as unknown as Spec;
  return async (method: Method, path: string, status: number, request: Request = {}) => {
    const response = await app.inject({
      method: method === 'get' ? 'GET' : 'POST',
      url: path,
      ...request,
    });
    expect(response.statusCode, `${method} ${path}`).toBe(status);
    const documented = spec.paths[path]?.[method]?.responses[String(status)];
    expect(documented, `${method} ${path} ${status} is not in the spec`).toBeDefined();
    const schema = documented?.content?.['application/json']?.schema;
    if (status === 204) expect(response.body).toBe('');
    else {
      expect(schema, `${method} ${path} ${status} has no schema`).toBeDefined();
      expect(ajv.validate(schema as object, response.json()), ajv.errorsText()).toBe(true);
    }
    seen.add(`${method} ${path}`);
    return response;
  };
}

const operations = (spec: Spec) =>
  Object.entries(spec.paths).flatMap(([path, item]) =>
    Object.keys(item).map((method) => `${method} ${path}`),
  );
const demo = { email: 'demo@codexveer.dev', password: 'ChangeMe123!' };

describe('OpenAPI contract', () => {
  beforeAll(async () => {
    container = await new PostgreSqlContainer('postgres:18.7-alpine')
      .withDatabase('codexveer_contract')
      .withUsername('codexveer')
      .withPassword('codexveer_test_password')
      .start();
    databaseUrl = container.getConnectionUri();
    const pool = new Pool({ connectionString: databaseUrl, max: 2 });
    await migrate(drizzle(pool), { migrationsFolder: './src/db/migrations' });
    await pool.end();
  }, 120_000);

  afterAll(async () => {
    await Promise.all(apps.splice(0).map((app) => app.close()));
    await container?.stop();
  });

  it('matches the committed src/api/openapi.json in both auth modes', async () => {
    const cookie = (await makeApp('cookie')).swagger();
    expect((await makeApp('bearer')).swagger()).toEqual(cookie);
    await expect(`${JSON.stringify(cookie, null, 2)}\n`).toMatchFileSnapshot('./api/openapi.json');
  });

  it('returns documented responses for every operation', async () => {
    const app = await makeApp('bearer');
    const seen = new Set<string>();
    const call = contract(app, seen);

    await call('get', '/health/live', 200);
    await call('get', '/health/ready', 200);
    await call('get', '/api/v1/auth/csrf', 204);
    await call('post', '/api/v1/auth/login', 400, { payload: {} });
    await call('post', '/api/v1/auth/login', 401, { payload: { ...demo, password: 'wrong' } });
    const tokens = (await call('post', '/api/v1/auth/login', 200, { payload: demo })).json() as {
      accessToken: string;
      refreshToken: string;
    };
    const refreshed = (
      await call('post', '/api/v1/auth/refresh', 200, {
        payload: { refreshToken: tokens.refreshToken },
      })
    ).json() as { accessToken: string };
    const headers = { authorization: `Bearer ${refreshed.accessToken}` };

    await call('get', '/api/v1/auth/me', 401);
    await call('get', '/api/v1/auth/me', 200, { headers });
    await call('get', '/api/v1/dashboard', 200, { headers });
    await call('post', '/api/v1/dashboard/echo', 200, { headers, payload: { hello: 'world' } });

    await call('get', '/api/v1/admin/security-summary', 401);
    await call('get', '/api/v1/admin/security-summary', 200, { headers });
    await call('get', '/api/v1/tasks', 401);
    await call('post', '/api/v1/tasks', 401, { payload: { title: 'Signed out' } });
    await call('get', '/api/v1/tasks/{id}', 401, {
      url: '/api/v1/tasks/01900000-0000-7000-8000-000000000000',
    });
    const task = (
      await call('post', '/api/v1/tasks', 201, { headers, payload: { title: 'Contract task' } })
    ).json() as { id: string };
    await call('get', '/api/v1/tasks', 200, { headers });
    // The spec names the path as a template; the request uses a real id.
    await call('get', '/api/v1/tasks/{id}', 200, { headers, url: `/api/v1/tasks/${task.id}` });
    await call('get', '/api/v1/tasks/{id}', 404, {
      headers,
      url: '/api/v1/tasks/01900000-0000-7000-8000-000000000000',
    });
    await call('get', '/api/v1/tasks/{id}', 400, { headers, url: '/api/v1/tasks/not-a-uuid' });
    await call('post', '/api/v1/auth/login', 400, {
      payload: '{bad' as unknown as object,
      headers: { 'content-type': 'application/json' },
    });
    await call('post', '/api/v1/auth/logout', 204, { headers });

    expect([...seen].sort()).toEqual(operations(app.swagger() as unknown as Spec).sort());
  });

  it('returns documented cookie-mode responses', async () => {
    const app = await makeApp('cookie');
    const call = contract(app, new Set());
    await call('post', '/api/v1/tasks', 401, { payload: { title: 'Signed out' } });
    const csrf =
      String((await call('get', '/api/v1/auth/csrf', 204)).headers['set-cookie']).match(
        /csrf_token=([^;]+)/,
      )?.[1] ?? '';
    const headers = { cookie: `csrf_token=${csrf}`, 'x-csrf-token': decodeURIComponent(csrf) };
    const login = await call('post', '/api/v1/auth/login', 200, { headers, payload: demo });
    // Signed in but without the CSRF header: the change is still refused.
    const cookie = [login.headers['set-cookie']]
      .flat()
      .map((value) => String(value).split(';')[0])
      .join('; ');
    await call('post', '/api/v1/tasks', 403, {
      headers: { cookie },
      payload: { title: 'No token' },
    });
  });

  it('answers 429 with Retry-After and an ApiError body when limited', async () => {
    const app = await makeApp('cookie', 1);
    const call = contract(app, new Set());
    await call('get', '/health/live', 200);
    const limited = await call('get', '/health/live', 429);
    expect(limited.json()).toMatchObject({ code: 'RATE_LIMIT_EXCEEDED' });
    expect(limited.headers['retry-after']).toBeDefined();
    expect(limited.headers['x-ratelimit-limit']).toBe('1');
  });
});
