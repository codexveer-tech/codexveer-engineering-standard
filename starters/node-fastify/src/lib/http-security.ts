import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { FastifyReply } from 'fastify';

export function readCookie(header: string | undefined, name: string): string | undefined {
  if (!header) return undefined;
  for (const item of header.split(';')) {
    const index = item.indexOf('=');
    if (index < 0 || item.slice(0, index).trim() !== name) continue;
    try {
      return decodeURIComponent(item.slice(index + 1).trim());
    } catch {
      return undefined;
    }
  }
  return undefined;
}

export function serializeCookie(
  name: string,
  value: string,
  options: { maxAge: number; httpOnly?: boolean; secure?: boolean },
): string {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    `Max-Age=${Math.max(0, Math.floor(options.maxAge))}`,
    'SameSite=Lax',
  ];
  if (options.httpOnly) parts.push('HttpOnly');
  if (options.secure) parts.push('Secure');
  return parts.join('; ');
}

export function setCookies(reply: FastifyReply, cookies: string[]): void {
  reply.header('set-cookie', cookies);
}

export function createCsrfToken(secret: string): string {
  const nonce = randomBytes(32).toString('base64url');
  const signature = createHmac('sha256', secret).update(nonce).digest('base64url');
  return `${nonce}.${signature}`;
}

export function validCsrf(
  cookie: string | undefined,
  header: string | undefined,
  secret: string,
): boolean {
  if (!cookie || !header || cookie.length !== header.length) return false;
  const cookieBuffer = Buffer.from(cookie);
  if (!timingSafeEqual(cookieBuffer, Buffer.from(header))) return false;
  const [nonce, signature] = cookie.split('.');
  if (!nonce || !signature) return false;
  const expected = createHmac('sha256', secret).update(nonce).digest('base64url');
  const expectedBuffer = Buffer.from(expected);
  const actualBuffer = Buffer.from(signature);
  return (
    expectedBuffer.length === actualBuffer.length && timingSafeEqual(expectedBuffer, actualBuffer)
  );
}
