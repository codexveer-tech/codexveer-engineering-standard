import { Type } from '@fastify/type-provider-typebox';
import type { FastifyPluginAsync } from 'fastify';
import { errorResponses } from '../../shared/errors/error-schema.js';

const Status = Type.Object({ status: Type.String() });

export const healthRoutes: FastifyPluginAsync = async (app) => {
  app.get(
    '/health/live',
    { schema: { response: { 200: Status, ...errorResponses() } } },
    async () => ({ status: 'ok' }),
  );
  app.get(
    '/health/ready',
    { schema: { response: { 200: Status, 503: Status, ...errorResponses() } } },
    async (_request, reply) => {
      try {
        await app.pg.query('SELECT 1');
        return { status: 'ready' };
      } catch {
        return reply.code(503).send({ status: 'not_ready' });
      }
    },
  );
};
