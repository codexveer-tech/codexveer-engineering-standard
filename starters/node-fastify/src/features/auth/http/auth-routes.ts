import type { FastifyPluginAsync } from 'fastify';
import { Type, type TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import { AppError } from '../../../shared/errors/app-error.js';
import { errorResponses } from '../../../shared/errors/error-schema.js';
import type { AuthService } from '../application/auth-service.js';
import type { AuthMode, PublicUser } from '../domain/auth-types.js';
import { CSRF_COOKIE_NAME, SESSION_COOKIE_NAME, SESSION_TTL_MS } from '../domain/auth-types.js';
import {
  createCsrfToken,
  readCookie,
  serializeCookie,
  setCookies,
} from '../../../lib/http-security.js';

export const UserSchema = Type.Object({
  id: Type.String(),
  email: Type.String({ format: 'email' }),
  name: Type.String(),
  role: Type.Union([Type.Literal('admin'), Type.Literal('user'), Type.Literal('manager')]),
});
export const LoginSchema = Type.Object(
  {
    email: Type.String({ format: 'email', maxLength: 254 }),
    password: Type.String({ minLength: 1, maxLength: 256 }),
  },
  { additionalProperties: false },
);
export const RefreshSchema = Type.Object(
  { refreshToken: Type.String({ minLength: 32, maxLength: 256 }) },
  { additionalProperties: false },
);
export const UserResponseSchema = Type.Object({ user: UserSchema });
export const BearerLoginResponseSchema = Type.Object({
  user: UserSchema,
  accessToken: Type.String(),
  refreshToken: Type.String(),
});
export const LoginResponseSchema = Type.Union([UserResponseSchema, BearerLoginResponseSchema]);
export const TokenPairSchema = Type.Object({
  accessToken: Type.String(),
  refreshToken: Type.String(),
});

export const signedIn: { [name: string]: string[] }[] = [{ cookieSession: [] }, { bearerAuth: [] }];
const NoContent = Type.Null({ description: 'No response body' });

export type AuthRouteOptions = {
  service: AuthService;
  mode: AuthMode;
  csrfSecret: string;
  cookieSecure: boolean;
};

const cookieValue = (name: string, value: string, secure: boolean, httpOnly = false) =>
  serializeCookie(name, value, { maxAge: Math.floor(SESSION_TTL_MS / 1000), secure, httpOnly });
const sessionCookie = (value: string, secure: boolean) =>
  cookieValue(SESSION_COOKIE_NAME, value, secure, true);
const csrfCookie = (secret: string, secure: boolean) =>
  cookieValue(CSRF_COOKIE_NAME, createCsrfToken(secret), secure);

/** The role comes from the stored user, never from the request. */
export function requireRole(user: PublicUser, ...allowed: PublicUser['role'][]): void {
  if (!allowed.includes(user.role))
    throw new AppError(403, 'FORBIDDEN', 'You do not have permission to do this.');
}

export function currentCredential(
  request: { headers: { cookie?: string; authorization?: string } },
  mode: AuthMode,
): string | undefined {
  if (mode === 'cookie') return readCookie(request.headers.cookie, SESSION_COOKIE_NAME);
  const header = request.headers.authorization;
  return header?.startsWith('Bearer ') ? header.slice(7).trim() : undefined;
}

export const authRoutes: FastifyPluginAsync<AuthRouteOptions> = async (fastify, options) => {
  const app = fastify.withTypeProvider<TypeBoxTypeProvider>();

  app.get(
    '/auth/csrf',
    { schema: { response: { 204: NoContent, ...errorResponses() } } },
    async (_request, reply) => {
      if (options.mode === 'cookie')
        setCookies(reply, [csrfCookie(options.csrfSecret, options.cookieSecure)]);
      return reply.code(204).send(null);
    },
  );

  app.post(
    '/auth/login',
    {
      schema: {
        body: LoginSchema,
        response: {
          200: options.mode === 'cookie' ? UserResponseSchema : BearerLoginResponseSchema,
          ...errorResponses(400, 401, 403),
        },
      },
      config: {
        rateLimit: { max: 10, timeWindow: '1 minute' },
        openapi: {
          body: LoginSchema,
          response: { 200: LoginResponseSchema, ...errorResponses(400, 401, 403) },
        },
      },
    },
    async (request, reply) => {
      const result = await options.service.login(
        request.body.email,
        request.body.password,
        options.mode,
      );
      if (options.mode === 'cookie') {
        setCookies(reply, [
          sessionCookie(result.credential, options.cookieSecure),
          csrfCookie(options.csrfSecret, options.cookieSecure),
        ]);
        return reply.code(200).send({ user: result.user });
      }
      if (!result.refreshToken)
        throw new AppError(500, 'SESSION_CREATION_FAILED', 'The session could not be created.');
      return reply.code(200).send({
        user: result.user,
        accessToken: result.credential,
        refreshToken: result.refreshToken,
      } as never);
    },
  );

  app.get(
    '/auth/me',
    {
      schema: { security: signedIn, response: { 200: UserResponseSchema, ...errorResponses(401) } },
    },
    async (request, reply) => {
      const user = await options.service.authenticate(
        currentCredential(request, options.mode),
        options.mode,
      );
      if (!user)
        return reply
          .code(401)
          .send({ message: 'Authentication is required.', code: 'AUTHENTICATION_REQUIRED' });
      return { user };
    },
  );

  app.post(
    '/auth/refresh',
    {
      schema: {
        body: options.mode === 'bearer' ? RefreshSchema : Type.Any(),
        response: { 200: TokenPairSchema, 204: NoContent, ...errorResponses(400, 401, 403) },
      },
      config: {
        rateLimit: { max: 20, timeWindow: '1 minute' },
        openapi: {
          description:
            'Bearer mode sends refreshToken and receives 200. Cookie mode sends no body and receives 204.',
          body: Type.Object(
            { refreshToken: Type.Optional(RefreshSchema.properties.refreshToken) },
            { additionalProperties: false },
          ),
          response: { 200: TokenPairSchema, 204: NoContent, ...errorResponses(400, 401, 403) },
        },
      },
    },
    async (request, reply) => {
      if (options.mode === 'cookie') {
        const rotated = await options.service.refreshCookie(
          readCookie(request.headers.cookie, SESSION_COOKIE_NAME),
        );
        setCookies(reply, [
          sessionCookie(rotated.credential, options.cookieSecure),
          csrfCookie(options.csrfSecret, options.cookieSecure),
        ]);
        return reply.code(204).send(null);
      }
      const body = request.body as unknown;
      if (
        !body ||
        typeof body !== 'object' ||
        Array.isArray(body) ||
        typeof (body as { refreshToken?: unknown }).refreshToken !== 'string'
      ) {
        throw new AppError(400, 'REFRESH_TOKEN_REQUIRED', 'A refreshToken string is required.');
      }
      const refreshToken = (body as { refreshToken: string }).refreshToken;
      if (
        refreshToken.length < 32 ||
        refreshToken.length > 256 ||
        Object.keys(body).some((key) => key !== 'refreshToken')
      ) {
        throw new AppError(400, 'REFRESH_TOKEN_INVALID', 'The refresh token request is invalid.');
      }
      return reply.code(200).send(await options.service.refreshBearer(refreshToken));
    },
  );

  app.post(
    '/auth/logout',
    { schema: { security: signedIn, response: { 204: NoContent, ...errorResponses(401, 403) } } },
    async (request, reply) => {
      const credential = currentCredential(request, options.mode);
      if (!credential || !(await options.service.authenticate(credential, options.mode))) {
        return reply
          .code(401)
          .send({ message: 'Authentication is required.', code: 'AUTHENTICATION_REQUIRED' });
      }
      await options.service.logout(credential, options.mode);
      if (options.mode === 'cookie') {
        setCookies(reply, [
          serializeCookie(SESSION_COOKIE_NAME, '', {
            maxAge: 0,
            secure: options.cookieSecure,
            httpOnly: true,
          }),
          serializeCookie(CSRF_COOKIE_NAME, '', { maxAge: 0, secure: options.cookieSecure }),
        ]);
      }
      return reply.code(204).send(null);
    },
  );

  const dashboardResponse = Type.Object({ message: Type.String(), user: UserSchema });
  app.get(
    '/dashboard',
    {
      schema: { security: signedIn, response: { 200: dashboardResponse, ...errorResponses(401) } },
    },
    async (request, reply) => {
      const user = await options.service.authenticate(
        currentCredential(request, options.mode),
        options.mode,
      );
      if (!user)
        return reply
          .code(401)
          .send({ message: 'Authentication is required.', code: 'AUTHENTICATION_REQUIRED' });
      return { message: 'Authenticated dashboard demo.', user };
    },
  );

  // Role check example: signed in is not enough, the server also checks what the user may do.
  app.get(
    '/admin/security-summary',
    {
      schema: {
        security: signedIn,
        description: 'Administrators only. Counts for the last 24 hours.',
        response: {
          200: Type.Object({ failedSignIns: Type.Integer(), throttledAccounts: Type.Integer() }),
          ...errorResponses(401, 403),
        },
      },
    },
    async (request, reply) => {
      const user = await options.service.authenticate(
        currentCredential(request, options.mode),
        options.mode,
      );
      if (!user)
        return reply
          .code(401)
          .send({ message: 'Authentication is required.', code: 'AUTHENTICATION_REQUIRED' });
      requireRole(user, 'admin');
      return options.service.securitySummary();
    },
  );

  const echoBody = Type.Object({}, { additionalProperties: Type.Unknown() });
  app.post(
    '/dashboard/echo',
    {
      schema: {
        security: signedIn,
        body: echoBody,
        response: {
          200: Type.Object({ user: UserSchema, body: echoBody }),
          ...errorResponses(400, 401, 403),
        },
      },
    },
    async (request, reply) => {
      const user = await options.service.authenticate(
        currentCredential(request, options.mode),
        options.mode,
      );
      if (!user)
        return reply
          .code(401)
          .send({ message: 'Authentication is required.', code: 'AUTHENTICATION_REQUIRED' });
      return { user, body: request.body };
    },
  );
};
