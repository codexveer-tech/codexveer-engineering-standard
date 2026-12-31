import { describe, expect, it } from "vitest";
import { authMeQuery } from "@/features/auth/api/authQueries";

describe("authMeQuery", () => {
  it("loads the current user through the shared API service", async () => {
    const result = await authMeQuery.queryFn();
    expect(result?.user.email).toBe("ada@example.com");
  });
});
