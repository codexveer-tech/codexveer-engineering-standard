import { describe, expect, it } from "vitest";
import { formatDate } from "@/utils/formatDate";

describe("formatDate", () => {
  it("formats valid date values", () => {
    expect(formatDate("2026-01-02T00:00:00.000Z")).toMatch(/02 Jan 2026/);
  });

  it("returns a safe label for invalid dates", () => {
    expect(formatDate("not-a-date")).toBe("Invalid date");
  });
});
