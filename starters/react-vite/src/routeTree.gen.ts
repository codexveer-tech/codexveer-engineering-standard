/* eslint-disable */
// Generated route tree. Keep committed so `pnpm tsc -b` works before Vite starts.

import { Route as rootRoute } from "./routes/__root";
import { Route as IndexImport } from "./routes/index";
import { Route as AuthImport } from "./routes/auth";
import { Route as AuthLoginImport } from "./routes/auth/login";
import { Route as AppImport } from "./routes/app";
import { Route as AppDashboardImport } from "./routes/app/dashboard";

declare module "@tanstack/react-router" {
  interface FileRoutesByPath {
    "/": {
      id: "/";
      path: "/";
      fullPath: "/";
      preLoaderRoute: typeof IndexImport;
      parentRoute: typeof rootRoute;
    };
    "/auth": {
      id: "/auth";
      path: "/auth";
      fullPath: "/auth";
      preLoaderRoute: typeof AuthImport;
      parentRoute: typeof rootRoute;
    };
    "/auth/login": {
      id: "/auth/login";
      path: "/login";
      fullPath: "/auth/login";
      preLoaderRoute: typeof AuthLoginImport;
      parentRoute: typeof AuthRoute;
    };
    "/app": {
      id: "/app";
      path: "/app";
      fullPath: "/app";
      preLoaderRoute: typeof AppImport;
      parentRoute: typeof rootRoute;
    };
    "/app/dashboard": {
      id: "/app/dashboard";
      path: "/dashboard";
      fullPath: "/app/dashboard";
      preLoaderRoute: typeof AppDashboardImport;
      parentRoute: typeof AppRoute;
    };
  }
}

const IndexRoute = IndexImport.update({
  id: "/",
  path: "/",
  getParentRoute: () => rootRoute,
} as never);

const AuthRoute = AuthImport.update({
  id: "/auth",
  path: "/auth",
  getParentRoute: () => rootRoute,
} as never);

const AuthLoginRoute = AuthLoginImport.update({
  id: "/auth/login",
  path: "/login",
  getParentRoute: () => AuthRoute,
} as never);

const AppRoute = AppImport.update({
  id: "/app",
  path: "/app",
  getParentRoute: () => rootRoute,
} as never);

const AppDashboardRoute = AppDashboardImport.update({
  id: "/app/dashboard",
  path: "/dashboard",
  getParentRoute: () => AppRoute,
} as never);

export const routeTree = rootRoute.addChildren([
  IndexRoute,
  AuthRoute.addChildren([AuthLoginRoute]),
  AppRoute.addChildren([AppDashboardRoute]),
]);
