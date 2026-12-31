import { afterEach, describe, expect, it } from 'vitest';
import { buildApp } from './app/build-app.js';

describe('Backend HTTP application', () => {
  const apps: Awaited<ReturnType<typeof buildApp>>[] = [];

  afterEach(async () => {
    await Promise.all(apps.splice(0).map((app) => app.close()));
  });

  async function makeApp() {
    const app = await buildApp({ rateLimitMax: 500 });
    apps.push(app);
    return app;
  }

  it('reports liveness and readiness', async () => {
    const app = await makeApp();

    const live = await app.inject({ method: 'GET', url: '/health/live' });
    const ready = await app.inject({ method: 'GET', url: '/health/ready' });

    expect(live.statusCode).toBe(200);
    expect(live.json()).toEqual({ status: 'ok' });
    expect(ready.statusCode).toBe(200);
    expect(ready.json()).toEqual({ status: 'ready' });
  });

  it('creates and then lists a task', async () => {
    const app = await makeApp();

    const created = await app.inject({
      method: 'POST',
      url: '/api/v1/tasks',
      payload: { title: '  Learn backend boundaries  ' },
    });

    expect(created.statusCode).toBe(201);
    expect(created.json()).toMatchObject({
      title: 'Learn backend boundaries',
      completed: false,
    });

    const listed = await app.inject({ method: 'GET', url: '/api/v1/tasks' });
    expect(listed.statusCode).toBe(200);
    expect(listed.json()).toHaveLength(1);
  });

  it('rejects invalid task payloads at the request boundary', async () => {
    const app = await makeApp();

    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/tasks',
      payload: { title: 'x', unexpected: true },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json().error.code).toBe('REQUEST_VALIDATION_FAILED');
  });

  it('returns a safe not-found error for unknown tasks', async () => {
    const app = await makeApp();

    const response = await app.inject({ method: 'GET', url: '/api/v1/tasks/not-present' });

    expect(response.statusCode).toBe(404);
    expect(response.json().error.code).toBe('TASK_NOT_FOUND');
    expect(response.json().error.message).toBe('The requested task was not found.');
  });

  it('returns a stable error for unknown routes', async () => {
    const app = await makeApp();

    const response = await app.inject({ method: 'GET', url: '/unknown' });

    expect(response.statusCode).toBe(404);
    expect(response.json().error.code).toBe('ROUTE_NOT_FOUND');
  });
});
