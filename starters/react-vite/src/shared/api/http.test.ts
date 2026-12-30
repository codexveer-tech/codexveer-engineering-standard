import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { z } from 'zod';
import { getJson, ApiRequestError } from './http';

const server = setupServer(
  http.get('https://example.test/health', () => HttpResponse.json({ status: 'ok' })),
  http.get('https://example.test/failure', () => HttpResponse.json({ message: 'nope' }, { status: 503 })),
);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('getJson', () => {
  it('validates a successful response at runtime', async () => {
    const schema = z.object({ status: z.literal('ok') });
    await expect(getJson('https://example.test/health', schema)).resolves.toEqual({ status: 'ok' });
  });

  it('rejects a response that does not match the runtime schema', async () => {
    const schema = z.object({ status: z.literal('healthy') });
    await expect(getJson('https://example.test/health', schema)).rejects.toThrow();
  });

  it('maps non-success responses into a typed transport error', async () => {
    await expect(getJson('https://example.test/failure', z.object({ message: z.string() })))
      .rejects.toBeInstanceOf(ApiRequestError);
  });
});
