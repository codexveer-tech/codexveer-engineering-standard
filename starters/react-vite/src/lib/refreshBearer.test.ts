import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiService } from "@/lib/apiService";
import { tokens } from "@/lib/tokenManager";
import { server } from "@/testing/server";

vi.mock("@/config/env", () => ({
  env: {
    authMode: "bearer",
    apiUrl: "http://localhost:4000/api/v1/",
    isDevelopment: true,
  },
}));

describe("bearer refresh", () => {
  let refreshes: string[];

  beforeEach(() => {
    refreshes = [];
    tokens.save({ accessToken: "old-access", refreshToken: "refresh-1" });
    server.use(
      http.get("http://localhost:4000/api/v1/records", ({ request }) =>
        request.headers.get("Authorization") === "Bearer new-access"
          ? HttpResponse.json({ ok: true })
          : new HttpResponse(null, { status: 401 }),
      ),
      http.post("http://localhost:4000/api/v1/auth/refresh", async ({ request }) => {
        refreshes.push(((await request.json()) as { refreshToken: string }).refreshToken);
        return HttpResponse.json({
          accessToken: "new-access",
          refreshToken: "refresh-2",
        });
      }),
    );
  });

  it("refreshes once for parallel 401s and keeps the new refresh token", async () => {
    await Promise.all([
      apiService.get("records"),
      apiService.get("records"),
      apiService.get("records"),
    ]);
    expect(refreshes).toEqual(["refresh-1"]);
    expect(tokens.refresh()).toBe("refresh-2");
  });

  it("does not refresh when another tab already has", async () => {
    server.use(
      http.get("http://localhost:4000/api/v1/late", ({ request }) => {
        if (request.headers.get("Authorization") === "Bearer new-access")
          return HttpResponse.json({ ok: true });
        tokens.save({ accessToken: "new-access", refreshToken: "refresh-2" });
        return new HttpResponse(null, { status: 401 });
      }),
    );
    await apiService.get("late");
    expect(refreshes).toEqual([]);
  });
});
