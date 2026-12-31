import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DashboardPage } from "@/features/dashboard/pages/DashboardPage";

describe("DashboardPage", () => {
  it("renders the signed-in user's name and email", () => {
    render(
      <DashboardPage
        user={{ id: "1", name: "Ada Lovelace", email: "ada@example.com", role: "admin" }}
      />,
    );
    expect(screen.getByRole("heading", { name: "Welcome, Ada Lovelace" })).toBeTruthy();
    expect(screen.getByText("ada@example.com")).toBeTruthy();
  });
});
