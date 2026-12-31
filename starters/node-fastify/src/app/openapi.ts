import swagger from '@fastify/swagger';
import type { FastifyInstance, FastifySchema } from 'fastify';

declare module 'fastify' {
  interface FastifyContextConfig {
    /** Documented schema when the runtime schema depends on AUTH_MODE. Keeps the committed spec mode-independent. */
    openapi?: FastifySchema;
  }
}

/** Register before any route so that each one is collected. */
export async function registerOpenApi(app: FastifyInstance): Promise<void> {
  await app.register(swagger, {
    openapi: {
      openapi: '3.1.0',
      info: { title: 'Codexveer Node + Fastify Starter API', version: '0.4.0' },
      components: {
        securitySchemes: {
          cookieSession: { type: 'apiKey', in: 'cookie', name: 'cv_session' },
          bearerAuth: { type: 'http', scheme: 'bearer' },
        },
      },
    },
    transform: ({ schema, url, route }) => ({ schema: route.config?.openapi ?? schema ?? {}, url }),
  });
}
