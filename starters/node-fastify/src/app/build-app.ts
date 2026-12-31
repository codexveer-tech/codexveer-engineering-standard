import Fastify, { type FastifyServerOptions } from 'fastify';
import postgres from '@fastify/postgres';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import {
  AccessResponseSchema, authRoutes, ErrorSchema, LoginResponseSchema, LoginSchema,
  RefreshSchema, UserResponseSchema, UserSchema,
} from '../features/auth/http/auth-routes.js';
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

type BuildAppOptions = { logger?: FastifyServerOptions['logger']; rateLimitMax?: number; config?: AppConfig };

function isValidationError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'validation' in error && Array.isArray((error as { validation?: unknown }).validation);
}

function postgresErrorCode(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null || !('code' in error)) return undefined;
  const code = (error as { code?: unknown }).code;
  return typeof code === 'string' ? code : undefined;
}

const apiError = (code: string, message: string) => ({ code, message });

export async function buildApp(options: BuildAppOptions = {}) {
  const config = options.config ?? readConfig();
  const app = Fastify({ logger: options.logger ?? false, bodyLimit: 1_048_576, requestTimeout: 15_000 });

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
      reply.header('access-control-allow-headers', 'Content-Type, Authorization, X-CSRF-Token');
      reply.header('access-control-max-age', '600');
      reply.header('vary', 'Origin');
    }
    if (request.method === 'OPTIONS') {
      if (!origin || !allowed) return reply.code(403).send(apiError('CORS_ORIGIN_DENIED', 'The request origin is not allowed.'));
      return reply.code(204).send();
    }
  });

  app.addHook('preHandler', async (request, reply) => {
    if (config.authMode !== 'cookie' || !['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method)) return;
    const cookie = readCookie(request.headers.cookie, CSRF_COOKIE_NAME);
    const header = request.headers['x-csrf-token'];
    if (!validCsrf(cookie, typeof header === 'string' ? header : undefined, config.csrfSecret)) {
      return reply.code(403).send(apiError('CSRF_VALIDATION_FAILED', 'A valid CSRF token is required.'));
    }
  });

  app.addHook('onSend', async (request, reply, payload) => {
    reply.header('x-request-id', request.id);
    return payload;
  });

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof AppError) return reply.code(error.statusCode).send(apiError(error.code, error.message));
    if (isValidationError(error)) return reply.code(400).send(apiError('REQUEST_VALIDATION_FAILED', 'The request did not match the required schema.'));
    const sqlState = postgresErrorCode(error);
    if (sqlState === '23505') return reply.code(409).send(apiError('DATABASE_CONFLICT', 'A resource with these details already exists.'));
    if (sqlState === '23503') return reply.code(400).send(apiError('DATABASE_REFERENCE_INVALID', 'A referenced resource is invalid.'));
    if (sqlState === '23502' || sqlState === '23514') return reply.code(400).send(apiError('DATABASE_CONSTRAINT_VIOLATION', 'The submitted data violates a data constraint.'));
    request.log.error({ err: error, requestId: request.id }, 'Unhandled request error');
    return reply.code(500).send(apiError('INTERNAL_SERVER_ERROR', 'An unexpected error occurred.'));
  });
  app.setNotFoundHandler((_request, reply) => reply.code(404).send(apiError('ROUTE_NOT_FOUND', 'The requested route was not found.')));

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

  const authService = new AuthService(userRepository, new DrizzleSessionRepository(db));
  const taskService = new TaskService(new DrizzleTaskRepository(db));

  await app.register(healthRoutes);
  await app.register(authRoutes, {
    service: authService, mode: config.authMode, csrfSecret: config.csrfSecret, cookieSecure: config.cookieSecure,
  });
  await app.register(taskRoutes(taskService));

  // The starter exposes a minimal schema-backed contract. Production services should use @fastify/swagger.
  app.get('/openapi.json', async () => ({
    openapi: '3.1.0',
    info: { title: 'Codexveer Node + Fastify Starter API', version: '0.3.0' },
    paths: {
      '/auth/csrf': { get: { summary: 'Issue the cookie-mode CSRF token', responses: { '204': { description: 'CSRF cookie issued' } } } },
      '/auth/login': { post: { summary: 'Create an authenticated session', requestBody: { required: true, content: { 'application/json': { schema: LoginSchema } } }, responses: { '200': { description: 'Flat cookie or bearer login response', content: { 'application/json': { schema: LoginResponseSchema } } }, '401': { description: 'Invalid credentials', content: { 'application/json': { schema: ErrorSchema } } } } } },
      '/auth/me': { get: { summary: 'Return the authenticated user', security: [{ cookieSession: [] }, { bearerAuth: [] }], responses: { '200': { description: 'Authenticated user', content: { 'application/json': { schema: UserResponseSchema } } }, '401': { description: 'Authentication required' } } } },
      '/auth/refresh': { post: { summary: 'Rotate cookie or bearer credentials', requestBody: { required: false, content: { 'application/json': { schema: RefreshSchema } } }, responses: { '200': { description: 'Bearer mode returns a flat accessToken response', content: { 'application/json': { schema: AccessResponseSchema } } }, '204': { description: 'Cookie mode rotates cookies' }, '401': { description: 'Refresh credential invalid' } } } },
      '/auth/logout': { post: { summary: 'Revoke the active session', security: [{ cookieSession: [] }, { bearerAuth: [] }], responses: { '204': { description: 'Session revoked; no response body' }, '401': { description: 'Authentication required' } } } },
      '/dashboard': { get: { summary: 'Protected dashboard demo', security: [{ cookieSession: [] }, { bearerAuth: [] }], responses: { '200': { description: 'Authenticated dashboard' }, '401': { description: 'Authentication required' } } } },
    },
    components: {
      securitySchemes: {
        cookieSession: { type: 'apiKey', in: 'cookie', name: 'cv_session' },
        bearerAuth: { type: 'http', scheme: 'bearer' },
      },
      schemas: { User: UserSchema, LoginRequest: LoginSchema, RefreshRequest: RefreshSchema, ApiError: ErrorSchema },
    },
  }));

  return app;
}
