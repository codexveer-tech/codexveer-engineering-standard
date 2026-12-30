import { z } from 'zod';

export class ApiRequestError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

export async function getJson<TSchema extends z.ZodType>(
  url: string,
  schema: TSchema,
  signal?: AbortSignal,
): Promise<z.output<TSchema>> {
  const response = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) {
    throw new ApiRequestError('The server returned an unsuccessful response.', response.status);
  }

  const body: unknown = await response.json();
  return schema.parse(body);
}
