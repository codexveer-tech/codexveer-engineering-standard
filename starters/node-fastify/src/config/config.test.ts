import { describe, expect, it } from 'vitest';
import { readConfig } from './config.js';

describe('readConfig', () => {
  it('provides safe local defaults and generates a development CSRF secret when blank', () => {
    const config = readConfig({});
    const blankSecret = readConfig({ CSRF_SECRET: '' });
    expect(config).toMatchObject({
      host: '127.0.0.1',
      port: 4000,
      logLevel: 'info',
      authMode: 'cookie',
      demoEmail: 'demo@codexveer.dev',
      seedDemoUser: true,
      cookieSecure: false,
      databasePoolMax: 10,
      databaseUrl: 'postgresql://codexveer:change-me@127.0.0.1:5432/codexveer',
    });
    expect(config.corsOrigins).toContain('http://localhost:5173');
    expect(blankSecret.csrfSecret).toHaveLength(64);
  });

  it('reads explicit values', () => {
    const config = readConfig({
      HOST: '0.0.0.0',
      PORT: '8080',
      LOG_LEVEL: 'warn',
      AUTH_MODE: 'bearer',
      AUTH_DEMO_EMAIL: 'admin@example.test',
      AUTH_DEMO_PASSWORD: 'A-New-Strong-Demo-Password',
      SEED_DEMO_USER: 'false',
      CORS_ORIGINS: 'https://app.example.test',
      COOKIE_SECURE: 'true',
      CSRF_SECRET: 'test-secret-that-is-long-enough-for-this-test',
      DATABASE_URL: 'postgresql://app:secret@localhost:5432/app',
      DB_POOL_MAX: '15',
      DB_IDLE_TIMEOUT_MS: '20000',
      DB_CONNECTION_TIMEOUT_MS: '3000',
    });
    expect(config).toMatchObject({
      host: '0.0.0.0',
      port: 8080,
      logLevel: 'warn',
      authMode: 'bearer',
      demoEmail: 'admin@example.test',
      seedDemoUser: false,
      cookieSecure: true,
      corsOrigins: ['https://app.example.test'],
      databaseUrl: 'postgresql://app:secret@localhost:5432/app',
      databasePoolMax: 15,
      databaseIdleTimeoutMs: 20_000,
      databaseConnectionTimeoutMs: 3_000,
    });
  });

  it('rejects invalid port, log level, auth mode and database pool values', () => {
    expect(() => readConfig({ PORT: '70000' })).toThrow(/PORT must be/);
    expect(() => readConfig({ LOG_LEVEL: 'verbose' })).toThrow(/LOG_LEVEL must be/);
    expect(() => readConfig({ AUTH_MODE: 'hybrid' })).toThrow(/AUTH_MODE must be/);
    expect(() => readConfig({ DB_POOL_MAX: '0' })).toThrow(/DB_POOL_MAX must be/);
    expect(() => readConfig({ DB_IDLE_TIMEOUT_MS: '10' })).toThrow(/DB_IDLE_TIMEOUT_MS must be/);
    expect(() => readConfig({ SEED_DEMO_USER: 'yes' })).toThrow(/SEED_DEMO_USER must be/);
  });

  it('rejects wildcard, malformed CORS origins and non-PostgreSQL URLs', () => {
    expect(() => readConfig({ CORS_ORIGINS: '*' })).toThrow(/explicit origin allowlist/);
    expect(() => readConfig({ CORS_ORIGINS: 'https://example.test/path' })).toThrow(
      /must not contain a path/,
    );
    expect(() => readConfig({ DATABASE_URL: 'mongodb://localhost:27017/app' })).toThrow(
      /must use postgres/,
    );
    expect(() => readConfig({ DATABASE_URL: 'not-a-url' })).toThrow(
      /valid PostgreSQL connection URL/,
    );
  });

  it('requires explicit production secrets, a database URL and no demo-user seed', () => {
    expect(() => readConfig({ NODE_ENV: 'production' })).toThrow(/Set AUTH_DEMO_PASSWORD/);
    expect(() =>
      readConfig({ NODE_ENV: 'production', AUTH_DEMO_PASSWORD: 'production-demo-password' }),
    ).toThrow(/Set CSRF_SECRET/);
    expect(() =>
      readConfig({
        NODE_ENV: 'production',
        AUTH_DEMO_PASSWORD: 'production-demo-password',
        CSRF_SECRET: 'short',
      }),
    ).toThrow(/at least 32 characters/);
    expect(() =>
      readConfig({
        NODE_ENV: 'production',
        AUTH_DEMO_PASSWORD: 'production-demo-password',
        CSRF_SECRET: 'a-stable-random-production-secret-with-32-characters',
      }),
    ).toThrow(/DATABASE_URL/);
    const prod = readConfig({
      NODE_ENV: 'production',
      AUTH_DEMO_PASSWORD: 'production-demo-password',
      CSRF_SECRET: 'a-stable-random-production-secret-with-32-characters',
      DATABASE_URL: 'postgresql://app:secret@db.internal:5432/app',
    });
    expect(prod.seedDemoUser).toBe(false);
    expect(() =>
      readConfig({
        NODE_ENV: 'production',
        AUTH_DEMO_PASSWORD: 'production-demo-password',
        CSRF_SECRET: 'a-stable-random-production-secret-with-32-characters',
        DATABASE_URL: 'postgresql://app:secret@db.internal:5432/app',
        SEED_DEMO_USER: 'true',
      }),
    ).toThrow(/must be false in production/);
  });
});
