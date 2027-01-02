import { readFileSync } from 'node:fs';
import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { Pool } from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from './app/build-app.js';
import { readConfig } from './config/config.js';
import { createDatabase } from './db/client.js';
import { runMigrations } from './db/migrate.js';
import { createFirstUser } from './features/auth/application/create-first-user.js';
import { DrizzleSessionRepository } from './features/auth/infrastructure/drizzle-session-repository.js';
import { DrizzleUserRepository } from './features/auth/infrastructure/drizzle-user-repository.js';

let container: Awaited<ReturnType<PostgreSqlContainer['start']>> | undefined;
let owner: Pool;
let runtime: Pool;
let runtimeUrl = '';

const asRole = (url: string, role: string) => {
  const next = new URL(url);
  next.username = role;
  next.password = 'role-test-password';
  return next.toString();
};

describe('deployment support', () => {
  beforeAll(async () => {
    container = await new PostgreSqlContainer('postgres:18.7-alpine')
      .withDatabase('codexveer_deploy')
      .withUsername('codexveer')
      .withPassword('codexveer_test_password')
      .start();
    const url = container.getConnectionUri();
    owner = new Pool({ connectionString: url, max: 2 });
    await owner.query(readFileSync('./db/roles.sql', 'utf8'));
    await owner.query("ALTER ROLE app_migrator PASSWORD 'role-test-password'");
    await owner.query("ALTER ROLE app_runtime PASSWORD 'role-test-password'");
    await runMigrations(asRole(url, 'app_migrator'));
    runtimeUrl = asRole(url, 'app_runtime');
    runtime = new Pool({ connectionString: runtimeUrl, max: 2 });
  }, 120_000);

  afterAll(async () => {
    await runtime?.end();
    await owner?.end();
    await container?.stop();
  });

  it('lets the runtime role use rows but not change the schema', async () => {
    await expect(runtime.query('SELECT count(*) FROM users')).resolves.toBeDefined();
    await expect(runtime.query('CREATE TABLE intruder (id int)')).rejects.toMatchObject({
      code: '42501',
    });
    await expect(runtime.query('DROP TABLE users')).rejects.toMatchObject({ code: '42501' });
  });

  it('lets the runtime role add and read audit rows but never change or remove them', async () => {
    await expect(
      runtime.query("INSERT INTO audit_logs (event) VALUES ('probe')"),
    ).resolves.toBeDefined();
    await expect(runtime.query('SELECT count(*) FROM audit_logs')).resolves.toBeDefined();
    await expect(runtime.query("UPDATE audit_logs SET event = 'changed'")).rejects.toMatchObject({
      code: '42501',
    });
    await expect(runtime.query('DELETE FROM audit_logs')).rejects.toMatchObject({ code: '42501' });
  });

  it('creates the first administrator once', async () => {
    const users = new DrizzleUserRepository(createDatabase(runtime));
    const input = { email: 'First@Example.test', password: 'a-long-first-password', name: '' };
    await expect(createFirstUser(users, input)).resolves.toBe('created');
    await expect(createFirstUser(users, input)).resolves.toBe('exists');
    await expect(users.findByEmail('first@example.test')).resolves.toMatchObject({
      role: 'admin',
      name: 'Administrator',
    });
    await expect(createFirstUser(users, { ...input, password: 'short' })).rejects.toThrow(
      /at least 12/,
    );
    await expect(createFirstUser(users, { ...input, password: 'ChangeMe123!' })).rejects.toThrow(
      /demo password/,
    );
    await expect(createFirstUser(users, { ...input, email: 'nobody' })).rejects.toThrow(
      /valid email/,
    );
  });

  it('deletes only sessions that can no longer be used or refreshed', async () => {
    const { rows } = await owner.query<{ id: string }>(
      "INSERT INTO users (email, name, password_hash) VALUES ('s@example.test', 'S', 'x') RETURNING id",
    );
    const add = (id: string, expires: string, refresh: string) =>
      owner.query(
        `INSERT INTO sessions (id, user_id, mode, credential_hash, expires_at, refresh_expires_at)
       VALUES ($1, $2, 'bearer', $1, now() + $3::interval, now() + $4::interval)`,
        [id, rows[0]?.id, expires, refresh],
      );
    await add('dead', '-2 days', '-1 day');
    await add('refreshable', '-1 day', '1 day');
    await add('live', '1 day', '1 day');

    await expect(
      new DrizzleSessionRepository(createDatabase(runtime)).deleteExpired(new Date()),
    ).resolves.toBe(1);
    const left = await owner.query<{ id: string }>('SELECT id FROM sessions ORDER BY id');
    expect(left.rows.map((row) => row.id)).toEqual(['live', 'refreshable']);
  });

  async function limitRemaining(trustProxy: string, addresses: string[]) {
    const app = await buildApp({
      config: readConfig({
        DATABASE_URL: runtimeUrl,
        TRUST_PROXY: trustProxy,
        SEED_DEMO_USER: 'false',
        CSRF_SECRET: 'test-csrf-secret-that-is-more-than-32-characters',
      }),
      rateLimitMax: 10,
    });
    try {
      const remaining: unknown[] = [];
      for (const address of addresses) {
        const response = await app.inject({
          method: 'GET',
          url: '/health/live',
          headers: { 'x-forwarded-for': address },
        });
        remaining.push(response.headers['x-ratelimit-remaining']);
      }
      return remaining.map(Number);
    } finally {
      await app.close();
    }
  }

  it('limits each forwarded client separately only when the proxy is trusted', async () => {
    const addresses = ['203.0.113.1', '203.0.113.2'];
    await expect(limitRemaining('', addresses)).resolves.toEqual([9, 8]);
    await expect(limitRemaining('loopback', addresses)).resolves.toEqual([9, 9]);
    await expect(limitRemaining('127.0.0.1', addresses)).resolves.toEqual([9, 9]);
    await expect(limitRemaining('10.0.0.0/8', addresses)).resolves.toEqual([9, 8]);
  });

  it('tells proxies and browsers not to store API responses', async () => {
    const app = await buildApp({
      config: readConfig({
        DATABASE_URL: runtimeUrl,
        SEED_DEMO_USER: 'false',
        CSRF_SECRET: 'test-csrf-secret-that-is-more-than-32-characters',
      }),
    });
    try {
      for (const url of ['/api/v1/auth/me', '/api/v1/auth/csrf', '/health/live', '/missing']) {
        const response = await app.inject({ method: 'GET', url });
        expect(response.headers['cache-control']).toBe('no-store');
      }
    } finally {
      await app.close();
    }
  });

  it('rejects trusting everyone or an unreadable proxy list', () => {
    for (const value of ['true', '1', 'proxy.example.test', '10.0.0.0/0', '10.0.0.0/40']) {
      expect(() => readConfig({ TRUST_PROXY: value })).toThrow(/TRUST_PROXY/);
    }
    expect(readConfig({ TRUST_PROXY: '10.0.0.0/8, ::1' }).trustProxy).toEqual([
      '10.0.0.0/8',
      '::1',
    ]);
  });
});
