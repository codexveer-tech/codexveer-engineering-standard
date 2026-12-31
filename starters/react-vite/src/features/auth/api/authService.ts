import { apiService } from "@/lib/apiService";
import type { LoginRequest, LoginResponse, User } from "@/types/user.types";

export const authService = {
  login: (body: LoginRequest) => apiService.post<LoginResponse>("auth/login", body),
  logout: () => apiService.postEmpty("auth/logout"),
  me: () => apiService.get<{ user: User }>("auth/me"),
};
