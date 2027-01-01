import ky from "ky";
import { env } from "@/config/env";
import { tokens } from "@/lib/tokenManager";

// Refresh tokens work once (ADR-0012): sending one twice ends the session.
// So only one refresh may run at a time, across requests and across tabs.
let queue: Promise<unknown> = Promise.resolve();

function exclusively<T>(task: () => Promise<T>): Promise<T> {
  // Web Locks covers all tabs. It is missing on insecure origins, where only this tab is covered.
  if (typeof navigator !== "undefined" && navigator.locks) {
    return navigator.locks.request("auth-refresh", task);
  }
  const result = queue.then(task, task);
  queue = result.catch(() => undefined);
  return result;
}

/** Returns an access token newer than `rejected`, refreshing only if nobody else already has. */
export function refreshBearer(rejected: string | null): Promise<string> {
  return exclusively(async () => {
    const current = tokens.access();
    if (current && current !== rejected) return current;

    const refreshToken = tokens.refresh();
    if (!refreshToken) throw new Error("There is no refresh token.");
    const pair = await ky
      .post(`${env.apiUrl}auth/refresh`, { json: { refreshToken } })
      .json<{ accessToken: string; refreshToken: string }>();
    tokens.save(pair);
    return pair.accessToken;
  });
}
