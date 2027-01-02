import type { FastifyPluginAsync, FastifyRequest } from 'fastify';
import { Type, type TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import { errorResponses } from '../../../shared/errors/error-schema.js';
import type { TaskService } from '../application/task-service.js';

const TaskResponseSchema = Type.Object({
  id: Type.String(),
  title: Type.String(),
  completed: Type.Boolean(),
  createdAt: Type.String(),
});

const CreateTaskBodySchema = Type.Object(
  {
    title: Type.String({ minLength: 2, maxLength: 120 }),
  },
  { additionalProperties: false },
);

const TaskParamsSchema = Type.Object({
  id: Type.String({ minLength: 1, maxLength: 64 }),
});

type TaskRouteOptions = {
  isSignedIn: (request: FastifyRequest) => Promise<boolean>;
  security: { [name: string]: string[] }[];
};

export function taskRoutes(
  service: TaskService,
  { isSignedIn, security }: TaskRouteOptions,
): FastifyPluginAsync {
  return async function registerTaskRoutes(fastify) {
    const app = fastify.withTypeProvider<TypeBoxTypeProvider>();

    // Every route in this plugin needs a session. Checked before the body is read, and
    // after the rate limit (an onRequest hook), so rejected requests are counted too.
    app.addHook('preParsing', async (request, reply) => {
      if (!(await isSignedIn(request))) {
        return reply
          .code(401)
          .send({ message: 'Authentication is required.', code: 'AUTHENTICATION_REQUIRED' });
      }
    });

    app.get(
      '/tasks',
      {
        schema: {
          security,
          response: { 200: Type.Array(TaskResponseSchema), ...errorResponses(401) },
        },
      },
      async () => service.list(),
    );

    app.get(
      '/tasks/:id',
      {
        schema: {
          security,
          params: TaskParamsSchema,
          response: { 200: TaskResponseSchema, ...errorResponses(400, 401, 404) },
        },
      },
      async (request) => service.get(request.params.id),
    );

    app.post(
      '/tasks',
      {
        schema: {
          security,
          body: CreateTaskBodySchema,
          response: { 201: TaskResponseSchema, ...errorResponses(400, 401, 403) },
        },
      },
      async (request, reply) => {
        const task = await service.create(request.body.title);
        return reply.code(201).send(task);
      },
    );
  };
}
