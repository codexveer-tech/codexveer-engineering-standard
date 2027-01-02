import { Type } from '@fastify/type-provider-typebox';

export const ErrorSchema = Type.Object({
  message: Type.String(),
  code: Type.String(),
  details: Type.Optional(Type.Record(Type.String(), Type.Unknown())),
});

/** Response schemas for the error statuses a route can return. Every route can also be limited or fail. */
export function errorResponses<const Status extends number>(...statuses: Status[]) {
  return Object.fromEntries(
    [...statuses, 429, 500].map((status) => [status, ErrorSchema]),
  ) as Record<Status | 429 | 500, typeof ErrorSchema>;
}
