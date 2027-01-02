import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import * as schema from './db/schema/index.js';
import { buildApp } from './app/build-app.js';
import { readConfig } from './config/config.js';
import { createUuidV7 } from './lib/uuidv7.js';

type TestApp = Awaited<ReturnType<typeof buildApp>>;
const demo = { email: 'demo@codexveer.dev', password: 'ChangeMe123!' };
let postgresContainer: Awaited<ReturnType<PostgreSqlContainer['start']>> | undefined;
let testPool: Pool | undefined;
let testDatabaseUrl = '';

function responseCookies(response: { headers: Record<string, unknown> }): string[] {
  const value = response.headers['set-cookie'];
  if (typeof value === 'string') return [value];
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : [];
}

function cookieValue(cookies: string[], name: string): string {
  const value = cookies.find((cookie) => cookie.startsWith(`${name}=`));
  if (!value) throw new Error(`Missing cookie ${name}`);
  return decodeURIComponent(value.slice(name.length + 1).split(';')[0] ?? '');
}

const cookieHeader = (session: string, csrf: string) =>
  `cv_session=${encodeURIComponent(session)}; csrf_token=${encodeURIComponent(csrf)}`;

async function cookieLogin(app: TestApp) {
  const csrfResponse = await app.inject({ method: 'GET', url: '/api/v1/auth/csrf' });
  const initialCsrf = cookieValue(responseCookies(csrfResponse), 'csrf_token');
  const login = await app.inject({
    method: 'POST',
    url: '/api/v1/auth/login',
    payload: demo,
    headers: {
      cookie: `csrf_token=${encodeURIComponent(initialCsrf)}`,
      'x-csrf-token': initialCsrf,
    },
  });
  return {
    login,
    session: cookieValue(responseCookies(login), 'cv_session'),
    csrf: cookieValue(responseCookies(login), 'csrf_token'),
  };
}

describe('PostgreSQL-backed Fastify application', () => {
  const apps: TestApp[] = [];

  beforeAll(async () => {
    postgresContainer = await new PostgreSqlContainer('postgres:18.7-alpine')
      .withDatabase('codexveer_test')
      .withUsername('codexveer')
      .withPassword('codexveer_test_password')
      .start();
    testDatabaseUrl = postgresContainer.getConnectionUri();
    testPool = new Pool({ connectionString: testDatabaseUrl, max: 4 });
    await migrate(drizzle(testPool, { schema }), { migrationsFolder: './src/db/migrations' });
  }, 120_000);

  beforeEach(async () => {
    if (!testPool) throw new Error('PostgreSQL Testcontainer did not start.');
    await testPool.query(
      'TRUNCATE TABLE audit_logs, login_attempts, sessions, tasks, users CASCADE',
    );
  });

  afterEach(async () => {
    await Promise.all(apps.splice(0).map((app) => app.close()));
  });

  afterAll(async () => {
    await testPool?.end();
    await postgresContainer?.stop();
  });

  async function makeApp(mode: 'cookie' | 'bearer' = 'cookie', rateLimitMax = 500) {
    const config = readConfig({
      AUTH_MODE: mode,
      CSRF_SECRET: 'test-csrf-secret-that-is-more-than-32-characters',
      CORS_ORIGINS: 'http://localhost:5173',
      DATABASE_URL: testDatabaseUrl,
      DB_POOL_MAX: '4',
    });
    const app = await buildApp({ config, rateLimitMax });
    apps.push(app);
    return app;
  }

  async function closeApp(app: TestApp) {
    const index = apps.indexOf(app);
    if (index >= 0) apps.splice(index, 1);
    await app.close();
  }

  it('creates UUIDv7 identifiers with the correct version and variant bits', () => {
    const id = createUuidV7();
    expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });

  it('reports liveness/readiness and publishes the PostgreSQL-backed auth contract', async () => {
    const app = await makeApp();
    const live = await app.inject({ method: 'GET', url: '/health/live' });
    const ready = await app.inject({ method: 'GET', url: '/health/ready' });
    const spec = await app.inject({ method: 'GET', url: '/openapi.json' });
    expect(live.statusCode).toBe(200);
    expect(live.json()).toEqual({ status: 'ok' });
    expect(ready.statusCode).toBe(200);
    expect(ready.json()).toEqual({ status: 'ready' });
    expect(spec.statusCode).toBe(200);
    expect(spec.json().paths['/api/v1/auth/login'].post).toBeDefined();
  });

  it('persists tasks across Fastify app instances and uses UUIDv7 task keys', async () => {
    const app = await makeApp();
    const { session, csrf } = await cookieLogin(app);
    const headers = { cookie: cookieHeader(session, csrf), 'x-csrf-token': csrf };
    expect((await app.inject({ method: 'GET', url: '/api/v1/tasks' })).statusCode).toBe(401);
    const created = await app.inject({
      method: 'POST',
      url: '/api/v1/tasks',
      payload: { title: '  Persist this task  ' },
      headers,
    });
    expect(created.statusCode).toBe(201);
    const task = created.json() as { id: string; title: string; completed: boolean };
    expect(task).toMatchObject({ title: 'Persist this task', completed: false });
    expect(task.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );

    await closeApp(app);
    const nextApp = await makeApp();
    const listed = await nextApp.inject({ method: 'GET', url: '/api/v1/tasks', headers });
    expect(listed.statusCode).toBe(200);
    expect(listed.json()).toEqual([task]);
  });

  it('rejects invalid task bodies and returns direct ApiError responses', async () => {
    const app = await makeApp();
    const { session, csrf } = await cookieLogin(app);
    const invalid = await app.inject({
      method: 'POST',
      url: '/api/v1/tasks',
      payload: { title: 'x', unexpected: true },
      headers: { cookie: cookieHeader(session, csrf), 'x-csrf-token': csrf },
    });
    expect(invalid.statusCode).toBe(400);
    expect(invalid.json()).toMatchObject({ code: 'REQUEST_VALIDATION_FAILED' });
    expect(invalid.json().error).toBeUndefined();

    const missing = await app.inject({ method: 'GET', url: '/unknown' });
    expect(missing.statusCode).toBe(404);
    expect(missing.json()).toMatchObject({ code: 'ROUTE_NOT_FOUND' });
    expect(missing.json().error).toBeUndefined();
  });

  it('runs cookie login, /me, CSRF enforcement, rotation and logout with transactional audit records', async () => {
    const app = await makeApp('cookie');
    const result = await cookieLogin(app);
    expect(result.login.statusCode).toBe(200);
    expect(result.login.json().user).toMatchObject({
      email: demo.email,
      name: 'Codexveer Demo Admin',
      role: 'admin',
    });
    expect(result.login.json().user.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
    expect(
      responseCookies(result.login).find((value) => value.startsWith('cv_session=')),
    ).toContain('HttpOnly');

    const me = await app.inject({
      method: 'GET',
      url: '/api/v1/auth/me',
      headers: { cookie: cookieHeader(result.session, result.csrf) },
    });
    expect(me.statusCode).toBe(200);
    expect(me.json().user.email).toBe(demo.email);

    const denied = await app.inject({
      method: 'POST',
      url: '/api/v1/dashboard/echo',
      payload: { message: 'unchanged body' },
      headers: { cookie: `cv_session=${result.session}` },
    });
    expect(denied.statusCode).toBe(403);
    expect(denied.json().code).toBe('CSRF_VALIDATION_FAILED');

    const echo = await app.inject({
      method: 'POST',
      url: '/api/v1/dashboard/echo',
      payload: { message: 'unchanged body' },
      headers: { cookie: cookieHeader(result.session, result.csrf), 'x-csrf-token': result.csrf },
    });
    expect(echo.statusCode).toBe(200);
    expect(echo.json().body).toEqual({ message: 'unchanged body' });

    const refresh = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/refresh',
      headers: { cookie: cookieHeader(result.session, result.csrf), 'x-csrf-token': result.csrf },
    });
    expect(refresh.statusCode).toBe(204);
    expect(refresh.body).toBe('');
    const nextSession = cookieValue(responseCookies(refresh), 'cv_session');
    const nextCsrf = cookieValue(responseCookies(refresh), 'csrf_token');
    expect(nextSession).not.toBe(result.session);
    expect(nextCsrf).not.toBe(result.csrf);

    const oldSession = await app.inject({
      method: 'GET',
      url: '/api/v1/auth/me',
      headers: { cookie: cookieHeader(result.session, result.csrf) },
    });
    expect(oldSession.statusCode).toBe(401);

    const logout = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/logout',
      headers: { cookie: cookieHeader(nextSession, nextCsrf), 'x-csrf-token': nextCsrf },
    });
    expect(logout.statusCode).toBe(204);
    expect(logout.body).toBe('');
    const after = await app.inject({
      method: 'GET',
      url: '/api/v1/auth/me',
      headers: { cookie: cookieHeader(nextSession, nextCsrf) },
    });
    expect(after.statusCode).toBe(401);

    const audit = await testPool?.query<{ event: string; session_id_hash: string }>(
      'SELECT event, session_id_hash FROM audit_logs ORDER BY created_at ASC',
    );
    expect(audit?.rows.map((row) => row.event)).toEqual([
      'auth.session.created',
      'auth.session.refreshed',
      'auth.session.revoked',
    ]);
    expect(audit?.rows.every((row) => /^[a-f0-9]{64}$/.test(row.session_id_hash))).toBe(true);
  });

  it('rejects invalid login credentials without revealing account existence', async () => {
    const app = await makeApp();
    const csrf = cookieValue(
      responseCookies(await app.inject({ method: 'GET', url: '/api/v1/auth/csrf' })),
      'csrf_token',
    );
    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      payload: { email: demo.email, password: 'not-correct' },
      headers: { cookie: `csrf_token=${csrf}`, 'x-csrf-token': csrf },
    });
    expect(response.statusCode).toBe(401);
    expect(response.json().code).toBe('INVALID_CREDENTIALS');
  });

  it('runs bearer login, /me, refresh and the exact original JSON-body replay', async () => {
    const app = await makeApp('bearer');
    const login = await app.inject({ method: 'POST', url: '/api/v1/auth/login', payload: demo });
    expect(login.statusCode).toBe(200);
    const credentials = login.json() as {
      accessToken: string;
      refreshToken: string;
      user: { email: string };
    };
    expect(credentials.user.email).toBe(demo.email);
    expect(credentials.accessToken).toBeTypeOf('string');
    expect(credentials.refreshToken).toBeTypeOf('string');

    const body = { message: 'the original JSON body must survive replay', nested: { count: 3 } };
    const unauthenticated = await app.inject({
      method: 'POST',
      url: '/api/v1/dashboard/echo',
      payload: body,
      headers: { authorization: 'Bearer expired-token' },
    });
    expect(unauthenticated.statusCode).toBe(401);

    const refresh = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/refresh',
      payload: { refreshToken: credentials.refreshToken },
    });
    expect(refresh.statusCode).toBe(200);
    expect(Object.keys(refresh.json()).sort()).toEqual(['accessToken', 'refreshToken']);
    const nextToken = refresh.json().accessToken as string;
    const replay = await app.inject({
      method: 'POST',
      url: '/api/v1/dashboard/echo',
      payload: body,
      headers: { authorization: `Bearer ${nextToken}` },
    });
    expect(replay.statusCode).toBe(200);
    expect(replay.json().body).toEqual(body);

    const me = await app.inject({
      method: 'GET',
      url: '/api/v1/auth/me',
      headers: { authorization: `Bearer ${nextToken}` },
    });
    expect(me.statusCode).toBe(200);
    const logout = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/logout',
      headers: { authorization: `Bearer ${nextToken}` },
    });
    expect(logout.statusCode).toBe(204);
    expect(logout.body).toBe('');
  });

  it('ends the session when a used refresh token comes back', async () => {
    const app = await makeApp('bearer');
    const first = (
      await app.inject({ method: 'POST', url: '/api/v1/auth/login', payload: demo })
    ).json() as { refreshToken: string };
    const refresh = (refreshToken: string) =>
      app.inject({ method: 'POST', url: '/api/v1/auth/refresh', payload: { refreshToken } });
    const rotated = (await refresh(first.refreshToken)).json() as {
      accessToken: string;
      refreshToken: string;
    };
    expect(rotated.refreshToken).not.toBe(first.refreshToken);

    expect((await refresh(first.refreshToken)).statusCode).toBe(401);
    expect((await refresh(rotated.refreshToken)).statusCode).toBe(401);
    const me = await app.inject({
      method: 'GET',
      url: '/api/v1/auth/me',
      headers: { authorization: `Bearer ${rotated.accessToken}` },
    });
    expect(me.statusCode).toBe(401);
    const audit = await testPool!.query(
      "SELECT count(*)::int AS n FROM audit_logs WHERE event = 'auth.session.reuse_detected'",
    );
    expect(audit.rows[0].n).toBe(1);
  });

  it('lets only one of two simultaneous refreshes with the same token through, then ends the session', async () => {
    const app = await makeApp('bearer');
    const { refreshToken } = (
      await app.inject({ method: 'POST', url: '/api/v1/auth/login', payload: demo })
    ).json() as { refreshToken: string };
    const send = () =>
      app.inject({ method: 'POST', url: '/api/v1/auth/refresh', payload: { refreshToken } });
    const results = await Promise.all([send(), send()]);
    expect(results.map((result) => result.statusCode).sort()).toEqual([200, 401]);
    const winner = results.find((result) => result.statusCode === 200)?.json() as {
      refreshToken: string;
    };
    const after = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/refresh',
      payload: { refreshToken: winner.refreshToken },
    });
    expect(after.statusCode).toBe(401);
  });

  it('limits sign-in attempts per account, even from different addresses', async () => {
    const app = await makeApp('cookie');
    const csrf = cookieValue(
      responseCookies(await app.inject({ method: 'GET', url: '/api/v1/auth/csrf' })),
      'csrf_token',
    );
    let address = 0;
    const attempt = (email: string, password: string) =>
      app.inject({
        method: 'POST',
        url: '/api/v1/auth/login',
        payload: { email, password },
        headers: { cookie: `csrf_token=${csrf}`, 'x-csrf-token': csrf },
        remoteAddress: `10.0.0.${(address += 1)}`,
      });
    for (const email of [demo.email, 'nobody@example.test']) {
      for (let i = 0; i < 10; i += 1)
        expect((await attempt(email, 'wrong-password')).statusCode).toBe(401);
      const blocked = await attempt(email, demo.password);
      expect(blocked.statusCode).toBe(429);
      expect(blocked.json()).toMatchObject({ code: 'LOGIN_THROTTLED' });
      expect(Number(blocked.headers['retry-after'])).toBeGreaterThan(0);
    }
    await testPool!.query(
      "UPDATE login_attempts SET window_started_at = now() - interval '16 minutes'",
    );
    expect((await attempt(demo.email, demo.password)).statusCode).toBe(200);
  });

  it('lets only an administrator read the security summary', async () => {
    const app = await makeApp('bearer');
    const token = (
      await app.inject({ method: 'POST', url: '/api/v1/auth/login', payload: demo })
    ).json() as { accessToken: string };
    const read = () =>
      app.inject({
        method: 'GET',
        url: '/api/v1/admin/security-summary',
        headers: { authorization: `Bearer ${token.accessToken}` },
      });
    expect(
      (await app.inject({ method: 'GET', url: '/api/v1/admin/security-summary' })).statusCode,
    ).toBe(401);
    expect((await read()).json()).toEqual({ failedSignIns: 0, throttledAccounts: 0 });
    await testPool!.query("UPDATE users SET role = 'user'");
    const refused = await read();
    expect(refused.statusCode).toBe(403);
    expect(refused.json()).toMatchObject({ code: 'FORBIDDEN' });
    await testPool!.query("UPDATE users SET role = 'admin'");
  });

  it('refuses unknown body fields instead of dropping them', async () => {
    const app = await makeApp('bearer');
    const login = await app.inject({ method: 'POST', url: '/api/v1/auth/login', payload: demo });
    const headers = {
      authorization: `Bearer ${(login.json() as { accessToken: string }).accessToken}`,
    };

    for (const request of [
      { url: '/api/v1/auth/login', payload: { ...demo, role: 'admin' } },
      { url: '/api/v1/tasks', headers, payload: { title: 'Valid title', completed: true } },
    ]) {
      const response = await app.inject({ method: 'POST', ...request });
      expect(response.statusCode, request.url).toBe(400);
      expect(response.json()).toMatchObject({ code: 'REQUEST_VALIDATION_FAILED' });
    }
  });

  it('counts requests without a valid session against the rate limit', async () => {
    const app = await makeApp('bearer', 2);
    const statuses: number[] = [];
    for (let attempt = 0; attempt < 3; attempt += 1) {
      statuses.push(
        (await app.inject({ url: '/api/v1/tasks', headers: { authorization: 'Bearer nonsense' } }))
          .statusCode,
      );
    }
    expect(statuses).toEqual([401, 401, 429]);
  });

  it('allows credentialed CORS only for the explicit origin allowlist', async () => {
    const app = await makeApp();
    const allowed = await app.inject({
      method: 'OPTIONS',
      url: '/api/v1/auth/login',
      headers: { origin: 'http://localhost:5173', 'access-control-request-method': 'POST' },
    });
    const denied = await app.inject({
      method: 'OPTIONS',
      url: '/api/v1/auth/login',
      headers: { origin: 'https://attacker.example', 'access-control-request-method': 'POST' },
    });
    expect(allowed.statusCode).toBe(204);
    expect(allowed.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(allowed.headers['access-control-allow-credentials']).toBe('true');
    expect(denied.statusCode).toBe(403);
    expect(denied.headers['access-control-allow-origin']).toBeUndefined();
    expect(allowed.headers['access-control-allow-headers']).toContain('Idempotency-Key');
    expect(allowed.headers['access-control-expose-headers']).toContain('Retry-After');
  });
});
