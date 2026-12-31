import { buildApp } from './app/build-app.js';
import { readConfig } from './config/config.js';

async function start() {
  const config = readConfig();
  const app = await buildApp({
    logger: {
      level: config.logLevel,
      redact: [
        'req.headers.authorization',
        'req.headers.cookie',
        'req.headers.set-cookie',
      ],
    },
  });

  await app.listen({ host: config.host, port: config.port });
  app.log.info({ host: config.host, port: config.port }, 'Backend service is listening');

  const shutdown = async (signal: string) => {
    app.log.info({ signal }, 'Shutdown requested');
    await app.close();
  };

  process.once('SIGINT', () => void shutdown('SIGINT'));
  process.once('SIGTERM', () => void shutdown('SIGTERM'));
}

start().catch((error: unknown) => {
  console.error('Service failed to start:', error);
  process.exitCode = 1;
});
