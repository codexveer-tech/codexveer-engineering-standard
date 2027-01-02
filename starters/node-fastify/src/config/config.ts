import { randomBytes } from 'node:crypto';
import { isIP } from 'node:net';
import type { AuthMode } from '../types/auth.js';

export type AppConfig = {
  host: string;
  port: number;
  logLevel: 'fatal' | 'error' | 'warn' | 'info' | 'debug' | 'trace' | 'silent';
  authMode: AuthMode;
  demoEmail: string;
  demoPassword: string;
  seedDemoUser: boolean;
  corsOrigins: string[];
  cookieSecure: boolean;
  csrfSecret: string;
  trustProxy: false | string[];
  databaseUrl: string;
  databasePoolMax: number;
  databaseIdleTimeoutMs: number;
  databaseConnectionTimeoutMs: number;
};

const levels = new Set<AppConfig['logLevel']>([
  'fatal',
  'error',
  'warn',
  'info',
  'debug',
  'trace',
  'silent',
]);
const defaultPassword = 'ChangeMe123!';
const localDatabaseUrl = 'postgresql://codexveer:change-me@127.0.0.1:5432/codexveer';

function booleanValue(value: string | undefined, fallback: boolean, name: string): boolean {
  if (value === undefined || value.trim() === '') return fallback;
  if (value === 'true') return true;
  if (value === 'false') return false;
  throw new Error(`${name} must be either true or false.`);
}

function boundedInteger(
  value: string | undefined,
  fallback: number,
  min: number,
  max: number,
  name: string,
): number {
  const parsed = Number(value ?? fallback);
  if (!Number.isInteger(parsed) || parsed < min || parsed > max) {
    throw new Error(`${name} must be an integer between ${min} and ${max}.`);
  }
  return parsed;
}

const namedRanges = new Set(['loopback', 'linklocal', 'uniquelocal']);

/** Which proxy addresses may set X-Forwarded-For. There is deliberately no "everyone". */
function proxyTrust(value: string | undefined): false | string[] {
  const text = value?.trim();
  if (!text || text === 'false') return false;
  const addresses = text
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  const valid = addresses.every((item) => {
    if (namedRanges.has(item)) return true;
    const [address = '', bits, ...rest] = item.split('/');
    const family = isIP(address);
    if (!family || rest.length) return false;
    return (
      bits === undefined ||
      (/^\d+$/.test(bits) && Number(bits) >= 1 && Number(bits) <= (family === 4 ? 32 : 128))
    );
  });
  if (!valid)
    throw new Error(
      'TRUST_PROXY must list proxy addresses, CIDR ranges, loopback, linklocal or uniquelocal.',
    );
  return addresses;
}

export function readConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const port = boundedInteger(env.PORT, 4000, 1, 65535, 'PORT');
  const logLevel = env.LOG_LEVEL ?? 'info';
  if (!levels.has(logLevel as AppConfig['logLevel']))
    throw new Error('LOG_LEVEL must be a supported Pino log level.');
  const authMode = env.AUTH_MODE ?? 'cookie';
  if (authMode !== 'cookie' && authMode !== 'bearer')
    throw new Error('AUTH_MODE must be cookie or bearer.');

  const demoEmail = (env.AUTH_DEMO_EMAIL ?? 'demo@codexveer.dev').trim().toLowerCase();
  const demoPassword = env.AUTH_DEMO_PASSWORD ?? defaultPassword;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(demoEmail))
    throw new Error('AUTH_DEMO_EMAIL must be a valid email address.');
  if (demoPassword.length < 12)
    throw new Error('AUTH_DEMO_PASSWORD must contain at least 12 characters.');
  if (env.NODE_ENV === 'production' && demoPassword === defaultPassword)
    throw new Error('Set AUTH_DEMO_PASSWORD before running in production.');
  const seedDemoUser = booleanValue(
    env.SEED_DEMO_USER,
    env.NODE_ENV !== 'production',
    'SEED_DEMO_USER',
  );
  if (env.NODE_ENV === 'production' && seedDemoUser)
    throw new Error('SEED_DEMO_USER must be false in production.');

  const cookieSecure = booleanValue(
    env.COOKIE_SECURE,
    env.NODE_ENV === 'production',
    'COOKIE_SECURE',
  );
  const corsOrigins = (
    env.CORS_ORIGINS ??
    'http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173,http://127.0.0.1:5173,http://localhost:3001'
  )
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  if (corsOrigins.includes('*'))
    throw new Error(
      'CORS_ORIGINS must be an explicit origin allowlist; wildcard is not supported.',
    );
  for (const origin of corsOrigins) {
    let url: URL;
    try {
      url = new URL(origin);
    } catch {
      throw new Error(`CORS origin is invalid: ${origin}`);
    }
    if (url.origin !== origin) throw new Error(`CORS origin must not contain a path: ${origin}`);
  }

  const configuredCsrfSecret = env.CSRF_SECRET?.trim();
  if (env.NODE_ENV === 'production' && !configuredCsrfSecret)
    throw new Error('Set CSRF_SECRET before running in production.');
  const csrfSecret = configuredCsrfSecret || randomBytes(32).toString('hex');
  if (env.NODE_ENV === 'production' && csrfSecret.length < 32)
    throw new Error('CSRF_SECRET must contain at least 32 characters in production.');

  const databaseUrl =
    env.DATABASE_URL?.trim() || (env.NODE_ENV === 'production' ? '' : localDatabaseUrl);
  if (!databaseUrl) throw new Error('DATABASE_URL is required for PostgreSQL persistence.');
  let parsedDatabaseUrl: URL;
  try {
    parsedDatabaseUrl = new URL(databaseUrl);
  } catch {
    throw new Error('DATABASE_URL must be a valid PostgreSQL connection URL.');
  }
  if (!['postgres:', 'postgresql:'].includes(parsedDatabaseUrl.protocol))
    throw new Error('DATABASE_URL must use postgres:// or postgresql://.');

  return {
    host: env.HOST?.trim() || '127.0.0.1',
    port,
    logLevel: logLevel as AppConfig['logLevel'],
    authMode,
    demoEmail,
    demoPassword,
    seedDemoUser,
    corsOrigins,
    cookieSecure,
    csrfSecret,
    trustProxy: proxyTrust(env.TRUST_PROXY),
    databaseUrl,
    databasePoolMax: boundedInteger(env.DB_POOL_MAX, 10, 1, 100, 'DB_POOL_MAX'),
    databaseIdleTimeoutMs: boundedInteger(
      env.DB_IDLE_TIMEOUT_MS,
      10_000,
      1_000,
      120_000,
      'DB_IDLE_TIMEOUT_MS',
    ),
    databaseConnectionTimeoutMs: boundedInteger(
      env.DB_CONNECTION_TIMEOUT_MS,
      5_000,
      500,
      60_000,
      'DB_CONNECTION_TIMEOUT_MS',
    ),
  };
}
