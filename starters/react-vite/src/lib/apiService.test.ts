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
      http.post("http://localhost:4000/api/v1/records", async ({ request }) => {
        expect(request.headers.get("X-CSRF-Token")).toBe("initial-csrf");
        attempts += 1;
        const body: unknown = await request.json();
        if (attempts === 1) return new HttpResponse(null, { status: 401 });
        replayedBody = body;
        return HttpResponse.json({ accepted: true, body });
      }),
      http.post(
        "http://localhost:4000/api/v1/auth/refresh",
        () => new HttpResponse(null, { status: 204 }),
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

  it("supports GET, PUT, PATCH, DELETE and empty POST requests", async () => {
    server.use(
      http.get("http://localhost:4000/api/v1/records", () =>
        HttpResponse.json({ method: "GET" }),
      ),
      http.put("http://localhost:4000/api/v1/records/1", async ({ request }) =>
        HttpResponse.json({ method: "PUT", body: await request.json() }),
      ),
      http.patch("http://localhost:4000/api/v1/records/1", async ({ request }) =>
        HttpResponse.json({ method: "PATCH", body: await request.json() }),
      ),
      http.delete("http://localhost:4000/api/v1/records/1", () =>
        HttpResponse.json({ method: "DELETE" }),
      ),
      http.post(
        "http://localhost:4000/api/v1/empty",
        () => new HttpResponse(null, { status: 204 }),
      ),
    );

    expect(await apiService.get("records")).toEqual({ method: "GET" });
    expect(await apiService.put("records/1", { title: "Updated" })).toEqual({
      method: "PUT",
      body: { title: "Updated" },
    });
    expect(await apiService.patch("records/1", { title: "Patched" })).toEqual({
      method: "PATCH",
      body: { title: "Patched" },
    });
    expect(await apiService.delete("records/1")).toEqual({ method: "DELETE" });
    await expect(apiService.postEmpty("empty")).resolves.toBeUndefined();
  });

  it("normalizes API errors and does not refresh a request already retried", async () => {
    server.use(
      http.get(
        "http://localhost:4000/api/v1/failure",
        () => new HttpResponse(null, { status: 418 }),
      ),
      http.get(
        "http://localhost:4000/api/v1/unauthorized",
        () => new HttpResponse(null, { status: 401 }),
      ),
    );

    await expect(apiService.get("failure")).rejects.toThrow("API request failed (418).");
    await expect(
      apiService.get("unauthorized", { headers: { "x-retried": "1" } }),
    ).rejects.toThrow("API request failed (401).");
  });
});

describe("ApiService error messages", () => {
  it("shows the API's message, and a fallback when there is none", async () => {
    server.use(
      http.post("http://localhost:4000/api/v1/explained", () =>
        HttpResponse.json(
          { message: "Email or password is incorrect.", code: "X" },
          { status: 400 },
        ),
      ),
      http.post(
        "http://localhost:4000/api/v1/unexplained",
        () => new HttpResponse("<html>", { status: 502 }),
      ),
    );

    await expect(apiService.post("explained")).rejects.toThrow(
      "Email or password is incorrect.",
    );
    await expect(apiService.post("unexplained")).rejects.toThrow(
      "API request failed (502).",
    );
  });
});
