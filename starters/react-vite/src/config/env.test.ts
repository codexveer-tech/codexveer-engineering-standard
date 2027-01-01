import { describe, expect, it } from "vitest";
import { env } from "@/config/env";

describe("environment configuration", () => {
  it("uses cookie authentication by default", () => {
    expect(env.authMode).toBe("cookie");
  });

  it("provides a local API base when no environment value is supplied", () => {
    expect(env.apiUrl).toBe("http://localhost:4000/api/v1/");
  });
});
