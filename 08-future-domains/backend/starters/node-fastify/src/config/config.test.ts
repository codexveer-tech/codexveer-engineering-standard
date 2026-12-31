import { describe, expect, it } from 'vitest';
import { readConfig } from './config.js';

describe('readConfig', () => {
  it('provides safe local defaults and generates a development CSRF secret when blank', () => {
    const config = readConfig({});
    const blankSecret = readConfig({ CSRF_SECRET: '' });
    expect(config).toMatchObject({ host: '127.0.0.1', port: 3000, logLevel: 'info', authMode: 'cookie', demoEmail: 'demo@codexveer.dev', cookieSecure: false });
    expect(config.corsOrigins).toContain('http://localhost:5173');
    expect(blankSecret.csrfSecret).toHaveLength(64);
  });
  it('reads explicit values', () => {
    const config = readConfig({ HOST: '0.0.0.0', PORT: '8080', LOG_LEVEL: 'warn', AUTH_MODE: 'bearer', AUTH_DEMO_EMAIL: 'admin@example.test', AUTH_DEMO_PASSWORD: 'A-New-Strong-Demo-Password', CORS_ORIGINS: 'https://app.example.test', COOKIE_SECURE: 'true', CSRF_SECRET: 'test-secret-that-is-long-enough-for-this-test' });
    expect(config).toMatchObject({ host: '0.0.0.0', port: 8080, logLevel: 'warn', authMode: 'bearer', demoEmail: 'admin@example.test', cookieSecure: true, corsOrigins: ['https://app.example.test'] });
  });
  it('rejects invalid port, log level and auth mode', () => {
    expect(() => readConfig({ PORT: '70000' })).toThrow(/PORT must be/);
    expect(() => readConfig({ LOG_LEVEL: 'verbose' })).toThrow(/LOG_LEVEL must be/);
    expect(() => readConfig({ AUTH_MODE: 'hybrid' })).toThrow(/AUTH_MODE must be/);
  });
  it('rejects wildcard and malformed CORS origins', () => {
    expect(() => readConfig({ CORS_ORIGINS: '*' })).toThrow(/explicit origin allowlist/);
    expect(() => readConfig({ CORS_ORIGINS: 'https://example.test/path' })).toThrow(/must not contain a path/);
  });
  it('requires explicit production secrets', () => {
    expect(() => readConfig({ NODE_ENV: 'production' })).toThrow(/Set AUTH_DEMO_PASSWORD/);
    expect(() => readConfig({ NODE_ENV: 'production', AUTH_DEMO_PASSWORD: 'production-demo-password' })).toThrow(/Set CSRF_SECRET/);
    expect(() => readConfig({ NODE_ENV: 'production', AUTH_DEMO_PASSWORD: 'production-demo-password', CSRF_SECRET: 'short' })).toThrow(/at least 32 characters/);
    expect(() => readConfig({ NODE_ENV: 'production', AUTH_DEMO_PASSWORD: 'production-demo-password', CSRF_SECRET: 'a-stable-random-production-secret-with-32-characters' })).not.toThrow();
  });
});
