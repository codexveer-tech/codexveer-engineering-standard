import { randomBytes } from 'node:crypto';
import type { AuthMode } from '../types/auth.js';

export type AppConfig = {
  host: string; port: number;
  logLevel: 'fatal' | 'error' | 'warn' | 'info' | 'debug' | 'trace' | 'silent';
  authMode: AuthMode; demoEmail: string; demoPassword: string;
  corsOrigins: string[]; cookieSecure: boolean; csrfSecret: string;
};

const levels = new Set<AppConfig['logLevel']>(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']);
const defaultPassword = 'ChangeMe123!';

function booleanValue(value: string | undefined, fallback: boolean, name: string): boolean {
  if (value === undefined || value.trim() === '') return fallback;
  if (value === 'true') return true;
  if (value === 'false') return false;
  throw new Error(`${name} must be either true or false.`);
}

export function readConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const port = Number(env.PORT ?? '3000');
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be an integer between 1 and 65535.');
  const logLevel = env.LOG_LEVEL ?? 'info';
  if (!levels.has(logLevel as AppConfig['logLevel'])) throw new Error('LOG_LEVEL must be a supported Pino log level.');
  const authMode = env.AUTH_MODE ?? 'cookie';
  if (authMode !== 'cookie' && authMode !== 'bearer') throw new Error('AUTH_MODE must be cookie or bearer.');
  const demoEmail = (env.AUTH_DEMO_EMAIL ?? 'demo@codexveer.dev').trim().toLowerCase();
  const demoPassword = env.AUTH_DEMO_PASSWORD ?? defaultPassword;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(demoEmail)) throw new Error('AUTH_DEMO_EMAIL must be a valid email address.');
  if (demoPassword.length < 12) throw new Error('AUTH_DEMO_PASSWORD must contain at least 12 characters.');
  if (env.NODE_ENV === 'production' && demoPassword === defaultPassword) throw new Error('Set AUTH_DEMO_PASSWORD before running in production.');

  const cookieSecure = booleanValue(env.COOKIE_SECURE, env.NODE_ENV === 'production', 'COOKIE_SECURE');
  const corsOrigins = (env.CORS_ORIGINS ?? 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:3001').split(',').map((item) => item.trim()).filter(Boolean);
  if (corsOrigins.includes('*')) throw new Error('CORS_ORIGINS must be an explicit origin allowlist; wildcard is not supported.');
  for (const origin of corsOrigins) {
    let url: URL;
    try { url = new URL(origin); } catch { throw new Error(`CORS origin is invalid: ${origin}`); }
    if (url.origin !== origin) throw new Error(`CORS origin must not contain a path: ${origin}`);
  }

  const configuredCsrfSecret = env.CSRF_SECRET?.trim();
  if (env.NODE_ENV === 'production' && !configuredCsrfSecret) throw new Error('Set CSRF_SECRET before running in production.');
  const csrfSecret = configuredCsrfSecret || randomBytes(32).toString('hex');
  if (env.NODE_ENV === 'production' && csrfSecret.length < 32) throw new Error('CSRF_SECRET must contain at least 32 characters in production.');
  return {
    host: env.HOST?.trim() || '127.0.0.1', port, logLevel: logLevel as AppConfig['logLevel'],
    authMode, demoEmail, demoPassword, corsOrigins, cookieSecure, csrfSecret,
  };
}
