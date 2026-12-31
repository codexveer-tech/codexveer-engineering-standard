import { describe, expect, it } from "vitest";
import { authService } from "@/features/auth/api/authService";

describe("authService", () => {
  it("sends login, session and logout requests through the shared API client", async () => {
    const credentials = { email: "ada@example.com", password: "test-password" };
    const login = await authService.login(credentials);
    expect(login.user.email).toBe(credentials.email);

    const session = await authService.me();
    expect(session.user.name).toBe("Ada Lovelace");

    await expect(authService.logout()).resolves.toBeUndefined();
  });
});
