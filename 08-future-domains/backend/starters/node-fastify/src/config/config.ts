export type AppConfig = {
  host: string;
  port: number;
  logLevel: 'fatal' | 'error' | 'warn' | 'info' | 'debug' | 'trace' | 'silent';
};

const logLevels = new Set<AppConfig['logLevel']>([
  'fatal',
  'error',
  'warn',
  'info',
  'debug',
  'trace',
  'silent',
]);

export function readConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const portValue = env.PORT ?? '3000';
  const port = Number(portValue);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.');
  }

  const logLevelValue = env.LOG_LEVEL ?? 'info';
  if (!logLevels.has(logLevelValue as AppConfig['logLevel'])) {
    throw new Error('LOG_LEVEL must be a supported Pino log level.');
  }

  return {
    host: env.HOST?.trim() || '127.0.0.1',
    port,
    logLevel: logLevelValue as AppConfig['logLevel'],
  };
}
