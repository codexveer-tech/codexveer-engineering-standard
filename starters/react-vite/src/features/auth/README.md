# Auth feature

Owns the login form, login validation, auth API calls, and query hooks.

- `api/authService.ts` contains feature-specific endpoint methods.
- `api/authQueries.ts` exposes the TanStack Query session query.
- `hooks/useLogin.ts` owns login/logout mutations.
- Cookie sessions are server-owned; the frontend does not read HttpOnly session cookies.
- Bearer tokens are used only when `VITE_AUTH_MODE=bearer`.

The shared `src/lib/apiService.ts` handles transport and the selected auth mode. Do not import dashboard code from this feature or add a Zustand store for server session state.
