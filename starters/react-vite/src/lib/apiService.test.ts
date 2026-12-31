import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { apiService } from "@/lib/apiService";
import { server } from "@/testing/server";

describe("ApiService cookie refresh", () => {
  it("replays a POST body after 401 and accepts the 204 refresh response", async () => {
    let attempts = 0;
    let replayedBody: unknown;

    document.cookie = "csrf_token=initial-csrf; Path=/";
    server.use(
      http.post("http://localhost:3000/api/records", async ({ request }) => {
        attempts += 1;
        const body: unknown = await request.json();
        if (attempts === 1) return new HttpResponse(null, { status: 401 });
        replayedBody = body;
        return HttpResponse.json({ accepted: true, body });
      }),
      http.post("http://localhost:3000/api/auth/refresh", () =>
        new HttpResponse(null, { status: 204 }),
      ),
    );

    const result = await apiService.post<{ accepted: boolean; body: unknown }>(
      "records",
      { title: "Original POST body", quantity: 3 },
    );

    expect(attempts).toBe(2);
    expect(replayedBody).toEqual({ title: "Original POST body", quantity: 3 });
    expect(result.accepted).toBe(true);
    expect(result.body).toEqual(replayedBody);
  });
});
