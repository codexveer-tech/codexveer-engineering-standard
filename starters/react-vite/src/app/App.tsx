import { useQuery } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import { authMeQuery } from "@/features/auth/api/authQueries";
import { queryClient } from "@/app/query-client";
import { router } from "@/app/router";

export function App() {
  const authQuery = useQuery(authMeQuery);

  return (
    <RouterProvider
      router={router}
      context={{
        auth: {
          user: authQuery.data?.user ?? null,
          isLoading: authQuery.isPending,
        },
        queryClient,
      }}
    />
  );
}
