import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LoginForm } from "@/features/auth/components/LoginForm";

const loginState = vi.hoisted(() => ({
  mutate: vi.fn(),
  isPending: false,
  isError: false,
  error: null as Error | null,
}));

vi.mock("@/features/auth/hooks/useLogin", () => ({
  useLogin: () => loginState,
}));

describe("LoginForm", () => {
  beforeEach(() => {
    loginState.mutate.mockReset();
    loginState.isPending = false;
    loginState.isError = false;
    loginState.error = null;
  });

  it("shows validation messages for invalid credentials", async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Enter a valid email address.")).toBeTruthy();
    expect(screen.getByText("Password must contain at least 8 characters.")).toBeTruthy();
    expect(loginState.mutate).not.toHaveBeenCalled();
  });

  it("submits validated credentials", async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.type(screen.getByLabelText("Password"), "test-password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() =>
      expect(loginState.mutate).toHaveBeenCalledWith({
        email: "ada@example.com",
        password: "test-password",
      }),
    );
  });

  it("shows pending and error states", () => {
    loginState.isPending = true;
    const { rerender } = render(<LoginForm />);
    expect(
      (screen.getByRole("button", { name: "Signing in…" }) as HTMLButtonElement).disabled,
    ).toBe(true);

    loginState.isPending = false;
    loginState.isError = true;
    loginState.error = new Error("Incorrect password.");
    rerender(<LoginForm />);
    expect(screen.getByRole("alert").textContent).toContain("Incorrect password.");
  });
});
