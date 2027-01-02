import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppShell } from "@/app/AppShell";

const logoutState = vi.hoisted(() => ({
  mutate: vi.fn(),
  isPending: false,
}));

vi.mock("@/features/auth/hooks/useLogin", () => ({
  useLogout: () => logoutState,
}));

const workspaceName = "Codexveer workspace";

describe("AppShell", () => {
  beforeEach(() => {
    logoutState.mutate.mockReset();
    logoutState.isPending = false;
  });

  it("renders its workspace content and triggers logout", () => {
    render(
      <AppShell>
        <p>Protected content</p>
      </AppShell>,
    );

    expect(screen.getByText(workspaceName)).toBeTruthy();
    expect(screen.getByText("Protected content")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    expect(logoutState.mutate).toHaveBeenCalledOnce();
  });

  it("disables sign out while logout is pending", () => {
    logoutState.isPending = true;
    render(
      <AppShell>
        <p>Protected content</p>
      </AppShell>,
    );
    expect(
      (screen.getByRole("button", { name: "Sign out" }) as HTMLButtonElement).disabled,
    ).toBe(true);
  });
});
