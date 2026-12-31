import { beforeEach, describe, expect, it } from "vitest";
import { tokens } from "@/lib/tokenManager";

describe("bearer token manager", () => {
  beforeEach(() => localStorage.clear());

  it("saves and reads the access and refresh tokens", () => {
    tokens.save({ accessToken: "access", refreshToken: "refresh" });
    expect(tokens.access()).toBe("access");
    expect(tokens.refresh()).toBe("refresh");
  });

  it("clears both tokens", () => {
    tokens.save({ accessToken: "access", refreshToken: "refresh" });
    tokens.clear();
    expect(tokens.access()).toBeNull();
    expect(tokens.refresh()).toBeNull();
  });
});
