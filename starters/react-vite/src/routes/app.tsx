import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AppShell } from "@/app/AppShell";
import { authMeQuery } from "@/features/auth/api/authQueries";

export const Route = createFileRoute("/app")({
  beforeLoad: async ({ context }) => {
    const session = context.auth.user
      ? { user: context.auth.user }
      : await context.queryClient.fetchQuery(authMeQuery).catch(() => null);

    if (!session?.user) throw redirect({ to: "/auth/login" });

    // Make the verified session available to every child route.
    return {
      auth: {
        user: session.user,
        isLoading: false,
      },
    };
  },
  component: () => (
    <AppShell>
      <Outlet />
    </AppShell>
  ),
});
