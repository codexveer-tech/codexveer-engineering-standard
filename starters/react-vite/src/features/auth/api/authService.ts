import { env } from "@/config/env";
import { apiService } from "@/lib/apiService";
import type { LoginRequest, LoginResponse, User } from "@/types/user.types";

export const authService = {
  login: async (body: LoginRequest) => {
    // Cookie mode needs the CSRF cookie first: on a first visit and again after sign-out.
    if (env.authMode === "cookie") await apiService.getEmpty("auth/csrf");
    return apiService.post<LoginResponse>("auth/login", body);
  },
  logout: () => apiService.postEmpty("auth/logout"),
  me: () => apiService.get<{ user: User }>("auth/me"),
};
