import { describe, expect, it } from 'vitest';
import { readConfig } from './config.js';

describe('readConfig', () => {
  it('provides safe local development defaults', () => {
    expect(readConfig({})).toEqual({
      host: '127.0.0.1',
      port: 3000,
      logLevel: 'info',
    });
  });

  it('reads valid explicit values', () => {
    expect(readConfig({ HOST: '0.0.0.0', PORT: '8080', LOG_LEVEL: 'warn' })).toEqual({
      host: '0.0.0.0',
      port: 8080,
      logLevel: 'warn',
    });
  });

  it('fails fast for an invalid port', () => {
    expect(() => readConfig({ PORT: '70000' })).toThrow(/PORT must be an integer/);
  });

  it('fails fast for an invalid log level', () => {
    expect(() => readConfig({ LOG_LEVEL: 'verbose' })).toThrow(/LOG_LEVEL must be/);
  });
});
