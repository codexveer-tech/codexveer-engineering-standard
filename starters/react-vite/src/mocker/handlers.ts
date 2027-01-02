import { http, HttpResponse } from "msw";

const user = {
  id: "user-1",
  email: "ada@example.com",
  name: "Ada Lovelace",
  role: "admin" as const,
};

export const handlers = [
  http.get(
    "http://localhost:4000/api/v1/auth/csrf",
    () => new HttpResponse(null, { status: 204 }),
  ),
  http.post("http://localhost:4000/api/v1/auth/login", () => HttpResponse.json({ user })),
  http.get("http://localhost:4000/api/v1/auth/me", () => HttpResponse.json({ user })),
  http.post(
    "http://localhost:4000/api/v1/auth/refresh",
    () => new HttpResponse(null, { status: 204 }),
  ),
  http.post(
    "http://localhost:4000/api/v1/auth/logout",
    () => new HttpResponse(null, { status: 204 }),
  ),
];
