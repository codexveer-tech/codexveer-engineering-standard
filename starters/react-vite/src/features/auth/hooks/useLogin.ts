import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { env } from "@/config/env";
import { authService } from "@/features/auth/api/authService";
import { tokens } from "@/lib/tokenManager";

export function useLogin() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: authService.login,
    onSuccess: async (response) => {
      if (env.authMode === "bearer" && "accessToken" in response) {
        tokens.save(response);
      }
      queryClient.setQueryData(["auth", "me"], { user: response.user });
      await navigate({ to: "/app/dashboard" });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: authService.logout,
    onSuccess: async () => {
      if (env.authMode === "bearer") tokens.clear();
      queryClient.setQueryData(["auth", "me"], null);
      await navigate({ to: "/auth/login" });
    },
  });
}
