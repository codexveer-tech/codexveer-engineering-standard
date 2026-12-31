import { createRootRouteWithContext, Outlet } from "@tanstack/react-router";
import type { QueryClient } from "@tanstack/react-query";
import type { User } from "@/types/user.types";

export type RouterContext = {
  auth: { user: User | null; isLoading: boolean };
  queryClient: QueryClient;
};

function RootLayout() {
  return (
    <div className="min-h-screen">
      <Outlet />
    </div>
  );
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
});
