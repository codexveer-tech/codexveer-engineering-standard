import type { FastifyPluginAsync } from 'fastify';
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

export function taskRoutes(service: TaskService): FastifyPluginAsync {
  return async function registerTaskRoutes(fastify) {
    const app = fastify.withTypeProvider<TypeBoxTypeProvider>();

    app.get(
      '/tasks',
      { schema: { response: { 200: Type.Array(TaskResponseSchema), ...errorResponses() } } },
      async () => service.list(),
    );

    app.get(
      '/tasks/:id',
      {
        schema: {
          params: TaskParamsSchema,
          response: { 200: TaskResponseSchema, ...errorResponses(400, 404) },
        },
      },
      async (request) => service.get(request.params.id),
    );

    app.post(
      '/tasks',
      {
        schema: {
          body: CreateTaskBodySchema,
          response: { 201: TaskResponseSchema, ...errorResponses(400, 403) },
        },
      },
      async (request, reply) => {
        const task = await service.create(request.body.title);
        return reply.code(201).send(task);
      },
    );
  };
}
