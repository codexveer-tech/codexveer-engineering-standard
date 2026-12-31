import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/features/dashboard/pages/DashboardPage";

export const Route = createFileRoute("/app/dashboard")({
  component: DashboardRoute,
});

function DashboardRoute() {
  const { auth } = Route.useRouteContext();
  return <DashboardPage user={auth.user} />;
}
