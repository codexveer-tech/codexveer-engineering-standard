import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { authMeQuery } from "@/features/auth/api/authQueries";
import { server } from "@/testing/server";

describe("authMeQuery", () => {
  it("loads the current user through the shared API service", async () => {
    const result = await authMeQuery.queryFn();
    expect(result?.user.email).toBe("ada@example.com");
  });

  it("maps an unauthenticated response to an empty session", async () => {
    server.use(
      http.get(
        "http://localhost:4000/api/v1/auth/me",
        () => new HttpResponse(null, { status: 401 }),
      ),
    );
    await expect(authMeQuery.queryFn()).resolves.toBeNull();
  });

  it("rethrows server errors rather than treating them as signed out", async () => {
    server.use(
      http.get(
        "http://localhost:4000/api/v1/auth/me",
        () => new HttpResponse(null, { status: 503 }),
      ),
    );
    await expect(authMeQuery.queryFn()).rejects.toThrow("API request failed (503).");
  });
});
