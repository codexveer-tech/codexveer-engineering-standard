import type { FastifyInstance } from 'fastify';

const HOUR_MS = 60 * 60 * 1000;

type ExpiredSessionStore = { deleteExpired(now: Date): Promise<number> };

/** Deletes expired sessions at start-up and then hourly, until the app closes. */
export function startSessionCleanup(
  app: FastifyInstance,
  store: ExpiredSessionStore,
  intervalMs = HOUR_MS,
): void {
  let running: Promise<void> = Promise.resolve();
  const run = () => {
    running = store.deleteExpired(new Date()).then(
      (count) => {
        if (count > 0) app.log.info({ count }, 'Deleted expired sessions');
      },
      (error: unknown) => {
        app.log.warn({ err: error }, 'Expired-session cleanup failed');
      },
    );
  };
  const timer = setInterval(run, intervalMs);
  timer.unref();
  app.addHook('onReady', async () => {
    run();
  });
  app.addHook('preClose', async () => {
    clearInterval(timer);
    await running;
  });
}
