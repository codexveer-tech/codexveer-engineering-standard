import { afterEach, describe, expect, it } from 'vitest';
import { buildApp } from './app/build-app.js';
import { readConfig } from './config/config.js';

type TestApp = Awaited<ReturnType<typeof buildApp>>;
const demo = { email: 'demo@codexveer.dev', password: 'ChangeMe123!' };
function responseCookies(response: { headers: Record<string, unknown> }): string[] {
  const value = response.headers['set-cookie'];
  if (typeof value === 'string') return [value];
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}
function cookieValue(cookies: string[], name: string): string {
  const value = cookies.find((cookie) => cookie.startsWith(`${name}=`));
  if (!value) throw new Error(`Missing cookie ${name}`);
  return decodeURIComponent(value.slice(name.length + 1).split(';')[0] ?? '');
}
const cookieHeader = (session: string, csrf: string) => `cv_session=${encodeURIComponent(session)}; csrf_token=${encodeURIComponent(csrf)}`;

async function cookieLogin(app: TestApp) {
  const csrfResponse = await app.inject({ method: 'GET', url: '/auth/csrf' });
  const initialCsrf = cookieValue(responseCookies(csrfResponse), 'csrf_token');
  const login = await app.inject({
    method: 'POST', url: '/auth/login', payload: demo,
    headers: { cookie: `csrf_token=${encodeURIComponent(initialCsrf)}`, 'x-csrf-token': initialCsrf },
  });
  return { login, session: cookieValue(responseCookies(login), 'cv_session'), csrf: cookieValue(responseCookies(login), 'csrf_token') };
}

describe('Backend HTTP application', () => {
  const apps: TestApp[] = [];
  afterEach(async () => { await Promise.all(apps.splice(0).map((app) => app.close())); });

  async function makeApp(mode: 'cookie' | 'bearer' = 'cookie') {
    const config = readConfig({
      AUTH_MODE: mode,
      CSRF_SECRET: 'test-csrf-secret-that-is-more-than-32-characters',
      CORS_ORIGINS: 'http://localhost:5173',
    });
    const app = await buildApp({ config, rateLimitMax: 500 });
    apps.push(app);
    return app;
  }

  it('reports liveness/readiness and publishes OpenAPI', async () => {
    const app = await makeApp();
    const live = await app.inject({ method: 'GET', url: '/health/live' });
    const ready = await app.inject({ method: 'GET', url: '/health/ready' });
    const spec = await app.inject({ method: 'GET', url: '/openapi.json' });
    expect(live.statusCode).toBe(200);
    expect(live.json()).toEqual({ status: 'ok' });
    expect(ready.statusCode).toBe(200);
    expect(ready.json()).toEqual({ status: 'ready' });
    expect(spec.statusCode).toBe(200);
    expect(spec.json().paths['/auth/login'].post).toBeDefined();
  });

  it('creates/lists tasks and rejects invalid task bodies at the HTTP boundary', async () => {
    const app = await makeApp();
    const csrf = cookieValue(responseCookies(await app.inject({ method: 'GET', url: '/auth/csrf' })), 'csrf_token');
    const created = await app.inject({
      method: 'POST', url: '/api/v1/tasks', payload: { title: '  Learn backend boundaries  ' },
      headers: { cookie: `csrf_token=${csrf}`, 'x-csrf-token': csrf },
    });
    expect(created.statusCode).toBe(201);
    expect(created.json()).toMatchObject({ title: 'Learn backend boundaries', completed: false });
    const listed = await app.inject({ method: 'GET', url: '/api/v1/tasks' });
    expect(listed.statusCode).toBe(200);
    expect(listed.json()).toHaveLength(1);

    const invalid = await app.inject({
      method: 'POST', url: '/api/v1/tasks', payload: { title: 'x', unexpected: true },
      headers: { cookie: `csrf_token=${csrf}`, 'x-csrf-token': csrf },
    });
    expect(invalid.statusCode).toBe(400);
    expect(invalid.json()).toMatchObject({ code: 'REQUEST_VALIDATION_FAILED' });
    expect(invalid.json().error).toBeUndefined();
  });

  it('uses direct ApiError bodies for unknown routes', async () => {
    const app = await makeApp();
    const response = await app.inject({ method: 'GET', url: '/unknown' });
    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: 'ROUTE_NOT_FOUND' });
    expect(response.json().error).toBeUndefined();
  });

  it('runs cookie login, /me, CSRF, refresh rotation and logout', async () => {
    const app = await makeApp('cookie');
    const result = await cookieLogin(app);
    expect(result.login.statusCode).toBe(200);
    expect(result.login.json()).toEqual({ user: { id: 'demo-admin', email: demo.email, name: 'Codexveer Demo Admin', role: 'admin' } });
    expect(responseCookies(result.login).find((value) => value.startsWith('cv_session='))).toContain('HttpOnly');

    const me = await app.inject({ method: 'GET', url: '/auth/me', headers: { cookie: cookieHeader(result.session, result.csrf) } });
    expect(me.statusCode).toBe(200);
    expect(me.json().user.email).toBe(demo.email);

    const denied = await app.inject({
      method: 'POST', url: '/dashboard/echo', payload: { message: 'unchanged body' },
      headers: { cookie: `cv_session=${result.session}` },
    });
    expect(denied.statusCode).toBe(403);
    expect(denied.json().code).toBe('CSRF_VALIDATION_FAILED');

    const echo = await app.inject({
      method: 'POST', url: '/dashboard/echo', payload: { message: 'unchanged body' },
      headers: { cookie: cookieHeader(result.session, result.csrf), 'x-csrf-token': result.csrf },
    });
    expect(echo.statusCode).toBe(200);
    expect(echo.json().body).toEqual({ message: 'unchanged body' });

    const refresh = await app.inject({
      method: 'POST', url: '/auth/refresh',
      headers: { cookie: cookieHeader(result.session, result.csrf), 'x-csrf-token': result.csrf },
    });
    expect(refresh.statusCode).toBe(204);
    expect(refresh.body).toBe('');
    const nextSession = cookieValue(responseCookies(refresh), 'cv_session');
    const nextCsrf = cookieValue(responseCookies(refresh), 'csrf_token');
    expect(nextSession).not.toBe(result.session);
    expect(nextCsrf).not.toBe(result.csrf);

    const oldSession = await app.inject({ method: 'GET', url: '/auth/me', headers: { cookie: cookieHeader(result.session, result.csrf) } });
    expect(oldSession.statusCode).toBe(401);

    const logout = await app.inject({
      method: 'POST', url: '/auth/logout',
      headers: { cookie: cookieHeader(nextSession, nextCsrf), 'x-csrf-token': nextCsrf },
    });
    expect(logout.statusCode).toBe(204);
    expect(logout.body).toBe('');
    const after = await app.inject({ method: 'GET', url: '/auth/me', headers: { cookie: cookieHeader(nextSession, nextCsrf) } });
    expect(after.statusCode).toBe(401);
  });

  it('rejects invalid login credentials with a generic response', async () => {
    const app = await makeApp();
    const csrf = cookieValue(responseCookies(await app.inject({ method: 'GET', url: '/auth/csrf' })), 'csrf_token');
    const response = await app.inject({
      method: 'POST', url: '/auth/login', payload: { email: demo.email, password: 'not-correct' },
      headers: { cookie: `csrf_token=${csrf}`, 'x-csrf-token': csrf },
    });
    expect(response.statusCode).toBe(401);
    expect(response.json().code).toBe('INVALID_CREDENTIALS');
  });

  it('runs bearer login, /me, refresh and exact JSON body replay', async () => {
    const app = await makeApp('bearer');
    const login = await app.inject({ method: 'POST', url: '/auth/login', payload: demo });
    expect(login.statusCode).toBe(200);
    const bearerCredentials = login.json() as { accessToken: string; refreshToken: string; user: { email: string } };
    const { refreshToken } = bearerCredentials;
    expect(bearerCredentials.user.email).toBe(demo.email);
    expect(bearerCredentials.accessToken).toBeTypeOf('string');
    expect(refreshToken).toBeTypeOf('string');

    const body = { message: 'the original JSON body must survive replay', nested: { count: 3 } };
    const unauthenticated = await app.inject({ method: 'POST', url: '/dashboard/echo', payload: body, headers: { authorization: 'Bearer expired-token' } });
    expect(unauthenticated.statusCode).toBe(401);

    const refresh = await app.inject({ method: 'POST', url: '/auth/refresh', payload: { refreshToken } });
    expect(refresh.statusCode).toBe(200);
    expect(Object.keys(refresh.json())).toEqual(['accessToken']);
    const nextToken = refresh.json().accessToken as string;
    const replay = await app.inject({ method: 'POST', url: '/dashboard/echo', payload: body, headers: { authorization: `Bearer ${nextToken}` } });
    expect(replay.statusCode).toBe(200);
    expect(replay.json().body).toEqual(body);

    const me = await app.inject({ method: 'GET', url: '/auth/me', headers: { authorization: `Bearer ${nextToken}` } });
    expect(me.statusCode).toBe(200);
    const logout = await app.inject({ method: 'POST', url: '/auth/logout', headers: { authorization: `Bearer ${nextToken}` } });
    expect(logout.statusCode).toBe(204);
    expect(logout.body).toBe('');
  });

  it('allows only explicit credentialed CORS origins', async () => {
    const app = await makeApp();
    const allowed = await app.inject({ method: 'OPTIONS', url: '/auth/login', headers: { origin: 'http://localhost:5173', 'access-control-request-method': 'POST' } });
    const denied = await app.inject({ method: 'OPTIONS', url: '/auth/login', headers: { origin: 'https://attacker.example', 'access-control-request-method': 'POST' } });
    expect(allowed.statusCode).toBe(204);
    expect(allowed.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(allowed.headers['access-control-allow-credentials']).toBe('true');
    expect(denied.statusCode).toBe(403);
    expect(denied.headers['access-control-allow-origin']).toBeUndefined();
  });
});
