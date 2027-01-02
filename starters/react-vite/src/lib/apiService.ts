import ky, { isHTTPError, type KyInstance, type Options } from "ky";
import { env } from "@/config/env";
import { refreshBearer } from "@/lib/refreshBearer";
import { tokens } from "@/lib/tokenManager";

const isCookieMode = env.authMode === "cookie";

function readCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const prefix = `${name}=`;
  const item = document.cookie
    .split(";")
    .map((value) => value.trim())
    .find((value) => value.startsWith(prefix));
  return item ? decodeURIComponent(item.slice(prefix.length)) : undefined;
}

function isStateChanging(method: string): boolean {
  return !["GET", "HEAD", "OPTIONS"].includes(method.toUpperCase());
}

export class ApiService {
  private readonly client: KyInstance;

  constructor() {
    this.client = ky.create({
      prefix: env.apiUrl,
      timeout: 10_000,
      retry: { limit: 0 },
      credentials: isCookieMode ? "include" : "omit",
      hooks: {
        beforeRequest: [
          ({ request }) => {
            if (isCookieMode) {
              if (isStateChanging(request.method)) {
                const csrfToken = readCookie("csrf_token");
                if (csrfToken) request.headers.set("X-CSRF-Token", csrfToken);
              }
            } else {
              const accessToken = tokens.access();
              if (accessToken)
                request.headers.set("Authorization", `Bearer ${accessToken}`);
            }
          },
        ],
        afterResponse: [
          async ({ request, options, response }) => {
            if (response.status !== 401 || request.headers.has("x-retried")) {
              return response;
            }

            try {
              if (isCookieMode) {
                const csrfToken = readCookie("csrf_token");
                await ky.post(`${env.apiUrl}auth/refresh`, {
                  credentials: "include",
                  headers: csrfToken ? { "X-CSRF-Token": csrfToken } : undefined,
                });
                // Cookie-mode refresh is 204 No Content. Never parse its body.
                const rotatedCsrfToken = readCookie("csrf_token");
                if (rotatedCsrfToken && isStateChanging(request.method)) {
                  request.headers.set("X-CSRF-Token", rotatedCsrfToken);
                }
              } else {
                const sent =
                  request.headers.get("Authorization")?.replace(/^Bearer /, "") ?? null;
                const accessToken = await refreshBearer(sent);
                request.headers.set("Authorization", `Bearer ${accessToken}`);
              }

              request.headers.set("x-retried", "1");
              // Re-supply options so a consumed POST/PUT/PATCH JSON body is replayed.
              return ky(request, options);
            } catch {
              if (!isCookieMode) tokens.clear();
              if (
                typeof window !== "undefined" &&
                window.location.pathname !== "/auth/login"
              ) {
                window.location.assign("/auth/login");
              }
              return response;
            }
          },
        ],
        beforeError: [
          ({ error }) => {
            if (isHTTPError(error)) {
              // The API's ApiError message is written to be shown to people.
              const { message } = (error.data ?? {}) as { message?: unknown };
              error.message =
                typeof message === "string" && message
                  ? message
                  : `API request failed (${error.response.status}).`;
            }
            return error;
          },
        ],
      },
    });
  }

  get<T>(url: string, options?: Options): Promise<T> {
    return this.client.get(url, options).json<T>();
  }

  post<T>(url: string, body?: unknown, options?: Options): Promise<T> {
    return this.client.post(url, { json: body, ...options }).json<T>();
  }

  put<T>(url: string, body?: unknown, options?: Options): Promise<T> {
    return this.client.put(url, { json: body, ...options }).json<T>();
  }

  patch<T>(url: string, body?: unknown, options?: Options): Promise<T> {
    return this.client.patch(url, { json: body, ...options }).json<T>();
  }

  delete<T>(url: string, options?: Options): Promise<T> {
    return this.client.delete(url, options).json<T>();
  }

  async getEmpty(url: string): Promise<void> {
    await this.client.get(url);
  }

  async postEmpty(url: string, body?: unknown): Promise<void> {
    await this.client.post(url, body === undefined ? undefined : { json: body });
  }
}

export const apiService = new ApiService();
