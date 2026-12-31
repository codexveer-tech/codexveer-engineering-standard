import Fastify, { type FastifyServerOptions } from 'fastify';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import { InMemoryTaskRepository } from '../features/tasks/infrastructure/in-memory-task-repository.js';
import { TaskService } from '../features/tasks/application/task-service.js';
import { taskRoutes } from '../features/tasks/http/task-routes.js';
import { healthRoutes } from '../features/health/health-routes.js';
import { AppError } from '../shared/errors/app-error.js';

type BuildAppOptions = {
  logger?: FastifyServerOptions['logger'];
  rateLimitMax?: number;
};

function isValidationError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'validation' in error &&
    Array.isArray((error as { validation?: unknown }).validation)
  );
}

export async function buildApp(options: BuildAppOptions = {}) {
  const app = Fastify({
    logger: options.logger ?? false,
    bodyLimit: 1_048_576,
    requestTimeout: 15_000,
  });

  await app.register(helmet);
  await app.register(rateLimit, {
    max: options.rateLimitMax ?? 100,
    timeWindow: '1 minute',
  });

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof AppError) {
      return reply.code(error.statusCode).send({
        error: {
          code: error.code,
          message: error.message,
          requestId: request.id,
        },
      });
    }

    if (isValidationError(error)) {
      return reply.code(400).send({
        error: {
          code: 'REQUEST_VALIDATION_FAILED',
          message: 'The request did not match the required schema.',
          requestId: request.id,
        },
      });
    }

    request.log.error({ err: error }, 'Unhandled request error');
    return reply.code(500).send({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred.',
        requestId: request.id,
      },
    });
  });

  app.setNotFoundHandler((request, reply) =>
    reply.code(404).send({
      error: {
        code: 'ROUTE_NOT_FOUND',
        message: 'The requested route was not found.',
        requestId: request.id,
      },
    }),
  );

  const repository = new InMemoryTaskRepository();
  const taskService = new TaskService(repository);

  await app.register(healthRoutes);
  await app.register(taskRoutes(taskService));

  return app;
}
