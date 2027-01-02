import Fastify, { type FastifyServerOptions } from 'fastify';
import postgres from '@fastify/postgres';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import { startSessionCleanup } from '../features/auth/application/session-cleanup.js';
import { authRoutes, currentCredential, signedIn } from '../features/auth/http/auth-routes.js';
import { DrizzleUserRepository } from '../features/auth/infrastructure/drizzle-user-repository.js';
import { DrizzleSessionRepository } from '../features/auth/infrastructure/drizzle-session-repository.js';
import { hashPassword } from '../features/auth/infrastructure/password-hasher.js';
import { AuthService } from '../features/auth/application/auth-service.js';
import { DrizzleTaskRepository } from '../features/tasks/infrastructure/drizzle-task-repository.js';
import { TaskService } from '../features/tasks/application/task-service.js';
import { taskRoutes } from '../features/tasks/http/task-routes.js';
import { healthRoutes } from '../features/health/health-routes.js';
import { AppError } from '../shared/errors/app-error.js';
import { readConfig, type AppConfig } from '../config/config.js';
import { CSRF_COOKIE_NAME } from '../features/auth/domain/auth-types.js';
import { readCookie, validCsrf } from '../lib/http-security.js';
import { createDatabase } from '../db/client.js';
import { createUuidV7 } from '../lib/uuidv7.js';
import { registerOpenApi } from './openapi.js';

type BuildAppOptions = {
  logger?: FastifyServerOptions['logger'];
  rateLimitMax?: number;
  config?: AppConfig;
};

function isValidationError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'validation' in error &&
    Array.isArray((error as { validation?: unknown }).validation)
  );
}

function isRateLimitError(error: unknown): boolean {
  return (
    typeof error === 'object' && error !== null && 'statusCode' in error && error.statusCode === 429
  );
}

function clientErrorStatus(error: unknown): number | undefined {
  if (typeof error !== 'object' || error === null || !('statusCode' in error)) return undefined;
  const status = error.statusCode;
  return typeof status === 'number' && status >= 400 && status < 500 ? status : undefined;
}

function postgresErrorCode(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null) return undefined;
  if ('code' in error && typeof error.code === 'string' && /^[0-9A-Z]{5}$/.test(error.code))
    return error.code;
  // Drizzle wraps the driver error and keeps it as the cause.
  return 'cause' in error ? postgresErrorCode(error.cause) : undefined;
}

/** Every application route is served under this prefix; clients put it in their base URL. */
export const API_PREFIX = '/api/v1';

const apiError = (code: string, message: string) => ({ code, message });

export async function buildApp(options: BuildAppOptions = {}) {
  const config = options.config ?? readConfig();
  const app = Fastify({
    logger: options.logger ?? false,
    bodyLimit: 1_048_576,
    requestTimeout: 15_000,
    trustProxy: config.trustProxy,
    // Fastify's default silently drops unknown fields. Refuse the request instead.
    ajv: { customOptions: { removeAdditional: false } },
  });

  await registerOpenApi(app);
  await app.register(helmet);
  await app.register(rateLimit, { max: options.rateLimitMax ?? 100, timeWindow: '1 minute' });
  await app.register(postgres, {
    connectionString: config.databaseUrl,
    max: config.databasePoolMax,
    idleTimeoutMillis: config.databaseIdleTimeoutMs,
    connectionTimeoutMillis: config.databaseConnectionTimeoutMs,
  });

  // The Fastify plugin owns the process-wide pg pool; Drizzle shares that pool across all repositories.
  const db = createDatabase(app.pg.pool);
  await app.pg.query('SELECT 1');

  app.addHook('onRequest', async (request, reply) => {
    const origin = request.headers.origin;
    const allowed = origin ? config.corsOrigins.includes(origin) : false;
    if (origin && allowed) {
      reply.header('access-control-allow-origin', origin);
      reply.header('access-control-allow-credentials', 'true');
      reply.header('access-control-allow-methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
      reply.header(
        'access-control-allow-headers',
        'Content-Type, Authorization, X-CSRF-Token, Idempotency-Key',
      );
      reply.header(
        'access-control-expose-headers',
        'Retry-After, X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset, X-Request-Id',
      );
      reply.header('access-control-max-age', '600');
      reply.header('vary', 'Origin');
    }
    if (request.method === 'OPTIONS') {
      if (!origin || !allowed)
        return reply
          .code(403)
          .send(apiError('CORS_ORIGIN_DENIED', 'The request origin is not allowed.'));
      return reply.code(204).send();
    }
  });

  app.addHook('preHandler', async (request, reply) => {
    if (
      config.authMode !== 'cookie' ||
      !['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method)
    )
      return;
    const cookie = readCookie(request.headers.cookie, CSRF_COOKIE_NAME);
    const header = request.headers['x-csrf-token'];
    if (!validCsrf(cookie, typeof header === 'string' ? header : undefined, config.csrfSecret)) {
      return reply
        .code(403)
        .send(apiError('CSRF_VALIDATION_FAILED', 'A valid CSRF token is required.'));
    }
  });

  app.addHook('onSend', async (request, reply, payload) => {
    reply.header('x-request-id', request.id);
    // A CDN or proxy in front must never keep one user's response and serve it to another.
    reply.header('cache-control', 'no-store');
    return payload;
  });

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof AppError) {
      if (error.retryAfterSeconds) reply.header('retry-after', error.retryAfterSeconds);
      return reply.code(error.statusCode).send(apiError(error.code, error.message));
    }
    if (isValidationError(error))
      return reply
        .code(400)
        .send(
          apiError('REQUEST_VALIDATION_FAILED', 'The request did not match the required schema.'),
        );
    // @fastify/rate-limit has already set the limit and Retry-After headers.
    if (isRateLimitError(error))
      return reply
        .code(429)
        .send(apiError('RATE_LIMIT_EXCEEDED', 'Too many requests. Try again later.'));
    const sqlState = postgresErrorCode(error);
    // Text that PostgreSQL cannot read as the column type, such as a task id that is not a UUID.
    if (sqlState === '22P02')
      return reply
        .code(400)
        .send(
          apiError('REQUEST_VALIDATION_FAILED', 'The request did not match the required schema.'),
        );
    if (sqlState === '23505')
      return reply
        .code(409)
        .send(apiError('DATABASE_CONFLICT', 'A resource with these details already exists.'));
    if (sqlState === '23503')
      return reply
        .code(400)
        .send(apiError('DATABASE_REFERENCE_INVALID', 'A referenced resource is invalid.'));
    if (sqlState === '23502' || sqlState === '23514')
      return reply
        .code(400)
        .send(
          apiError(
            'DATABASE_CONSTRAINT_VIOLATION',
            'The submitted data violates a data constraint.',
          ),
        );
    // Fastify's own rejections of a request: malformed JSON, unsupported media type, oversized body.
    const status = clientErrorStatus(error);
    if (status)
      return reply
        .code(status)
        .send(apiError('REQUEST_INVALID', 'The request could not be processed.'));
    request.log.error({ err: error, requestId: request.id }, 'Unhandled request error');
    return reply.code(500).send(apiError('INTERNAL_SERVER_ERROR', 'An unexpected error occurred.'));
  });
  app.setNotFoundHandler((_request, reply) =>
    reply.code(404).send(apiError('ROUTE_NOT_FOUND', 'The requested route was not found.')),
  );

  const userRepository = new DrizzleUserRepository(db);
  if (config.seedDemoUser) {
    const existingDemoUser = await userRepository.findByEmail(config.demoEmail);
    if (!existingDemoUser) {
      await userRepository.createIfAbsent({
        id: createUuidV7(),
        email: config.demoEmail,
        name: 'Codexveer Demo Admin',
        role: 'admin',
        passwordHash: await hashPassword(config.demoPassword),
      });
    }
  }

  const sessionRepository = new DrizzleSessionRepository(db);
  startSessionCleanup(app, sessionRepository);

  const authService = new AuthService(userRepository, sessionRepository);
  const taskService = new TaskService(new DrizzleTaskRepository(db));

  await app.register(healthRoutes);
  await app.register(authRoutes, {
    prefix: API_PREFIX,
    service: authService,
    mode: config.authMode,
    csrfSecret: config.csrfSecret,
    cookieSecure: config.cookieSecure,
  });
  await app.register(
    taskRoutes(taskService, {
      security: signedIn,
      isSignedIn: async (request) =>
        Boolean(
          await authService.authenticate(
            currentCredential(request, config.authMode),
            config.authMode,
          ),
        ),
    }),
    { prefix: API_PREFIX },
  );

  app.get('/openapi.json', { schema: { hide: true } }, async () => app.swagger());

  return app;
}
