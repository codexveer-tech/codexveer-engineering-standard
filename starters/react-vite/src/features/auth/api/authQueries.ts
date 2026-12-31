import { isHTTPError } from "ky";
import type { AuthSession } from "@/types/user.types";
import { authService } from "@/features/auth/api/authService";

export const authMeQuery = {
  queryKey: ["auth", "me"] as const,
  queryFn: async (): Promise<AuthSession> => {
    try {
      return await authService.me();
    } catch (error) {
      if (isHTTPError(error) && error.response.status === 401) return null;
      throw error;
    }
  },
  retry: false,
  staleTime: 30_000,
};
