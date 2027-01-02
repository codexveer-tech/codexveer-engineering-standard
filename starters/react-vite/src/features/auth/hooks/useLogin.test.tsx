import type { PropsWithChildren } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  login: vi.fn(),
  logout: vi.fn(),
  navigate: vi.fn(),
  saveTokens: vi.fn(),
  clearTokens: vi.fn(),
}));

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => mocks.navigate,
}));
vi.mock("@/config/env", () => ({
  env: {
    authMode: "bearer",
    apiUrl: "http://localhost:4000/api/v1/",
    isDevelopment: true,
  },
}));
vi.mock("@/features/auth/api/authService", () => ({
  authService: { login: mocks.login, logout: mocks.logout, me: vi.fn() },
}));
vi.mock("@/lib/tokenManager", () => ({
  tokens: { save: mocks.saveTokens, clear: mocks.clearTokens },
}));

import { useLogin, useLogout } from "@/features/auth/hooks/useLogin";

const user = {
  id: "user-1",
  email: "ada@example.com",
  name: "Ada Lovelace",
  role: "admin" as const,
};
const loginResponse = {
  user,
  accessToken: "access-token",
  refreshToken: "refresh-token",
};

function createWrapper(client: QueryClient) {
  return function Wrapper({ children }: PropsWithChildren) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };
}

describe("authentication mutations", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.login.mockResolvedValue(loginResponse);
    mocks.logout.mockResolvedValue(undefined);
  });

  it("stores bearer tokens, caches the user and navigates after login", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { mutations: { retry: false } },
    });
    const { result } = renderHook(() => useLogin(), {
      wrapper: createWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({
        email: "ada@example.com",
        password: "test-password",
      });
    });

    expect(mocks.login).toHaveBeenCalledOnce();
    expect(mocks.saveTokens).toHaveBeenCalledWith(loginResponse);
    expect(queryClient.getQueryData(["auth", "me"])).toEqual({ user });
    expect(mocks.navigate).toHaveBeenCalledWith({ to: "/app/dashboard" });
    queryClient.clear();
  });

  it("clears bearer tokens, clears the session and navigates after logout", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { mutations: { retry: false } },
    });
    const { result } = renderHook(() => useLogout(), {
      wrapper: createWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync();
    });

    expect(mocks.logout).toHaveBeenCalledOnce();
    expect(mocks.clearTokens).toHaveBeenCalledOnce();
    expect(queryClient.getQueryData(["auth", "me"])).toBeNull();
    expect(mocks.navigate).toHaveBeenCalledWith({ to: "/auth/login" });
    queryClient.clear();
  });
});
