import { describe, expect, it } from "vitest";
import { loginSchema } from "@/features/auth/model/loginSchema";

describe("loginSchema", () => {
  it("accepts a valid email and password", () => {
    expect(
      loginSchema.safeParse({ email: "ada@example.com", password: "test-password" })
        .success,
    ).toBe(true);
  });

  it("rejects invalid email addresses and short passwords", () => {
    expect(
      loginSchema.safeParse({ email: "not-an-email", password: "short" }).success,
    ).toBe(false);
  });
});
