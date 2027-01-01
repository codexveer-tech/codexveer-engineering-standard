# Learning pack: Routing and server data

Rules come from [ADR-0002](../../03-architecture-decisions/0002-frontend-architecture.md) and the [architecture guide](../../01-cookbooks/frontend/react-vite/Production-Ready%20React%20%2B%20Vite%20%2B%20TypeScript%20Architecture%20Guide.md). This page only helps you learn them.

**Last verified:** 2027-01-01. **Written for:** TanStack Router 1, TanStack Query 5.109, ky 2, as pinned in the [starter](../../starters/react-vite/package.json).

## TanStack Router, including URL search parameters

- **Official documentation:** [Router overview](https://tanstack.com/router/latest/docs/framework/react/overview)
- **Releases and migration:** [Router releases](https://github.com/TanStack/router/releases)
- **Go deeper:** Section 5 of the [architecture guide](../../01-cookbooks/frontend/react-vite/Production-Ready%20React%20%2B%20Vite%20%2B%20TypeScript%20Architecture%20Guide.md).
- **Practitioner article:** [The Beauty of TanStack Router](https://tkdodo.eu/blog/the-beauty-of-tan-stack-router), TkDodo
- **Video:** [Next Gen Fullstack React with TanStack](https://www.youtube.com/watch?v=4PymccvinIo), Syntax. A broader conversation, not only about routing.
- **Exercise:** Put the dashboard filter in the URL as a validated search parameter.
- **You are done when:** Reloading and the Back button keep the filter.
- **Reference:** [Protected route](../../starters/react-vite/src/routes/app.tsx)

## TanStack Query

- **Official documentation:** [Query overview](https://tanstack.com/query/latest/docs/framework/react/overview)
- **Releases and migration:** [Migrating to v5](https://tanstack.com/query/latest/docs/framework/react/guides/migrating-to-v5)
- **Go deeper:** Section 6 of the [architecture guide](../../01-cookbooks/frontend/react-vite/Production-Ready%20React%20%2B%20Vite%20%2B%20TypeScript%20Architecture%20Guide.md).
- **Practitioner article:** [Practical React Query](https://tkdodo.eu/blog/practical-react-query), TkDodo
- **Video:** [React Query API Design: Lessons Learned](https://www.youtube.com/watch?v=QB-S6UU5YEU), Dominik Dorfmeister, React Conferences by GitNation
- **Exercise:** Load the task list with a query and refresh it after adding a task.
- **You are done when:** The list updates with no manual reload and shows loading and error states.
- **Reference:** [Auth queries](../../starters/react-vite/src/features/auth/api/authQueries.ts)

## ky

- **Official documentation:** [ky documentation](https://github.com/sindresorhus/ky)
- **Releases and migration:** [ky releases](https://github.com/sindresorhus/ky/releases)
- **Go deeper:** Section 7 of the [architecture guide](../../01-cookbooks/frontend/react-vite/Production-Ready%20React%20%2B%20Vite%20%2B%20TypeScript%20Architecture%20Guide.md).
- **Practitioner article:** Not chosen yet.
- **Video:** Not chosen yet.
- **Exercise:** Make the server answer 401 once and watch the request replay.
- **You are done when:** One refresh, one replay, no loop.
- **Reference:** [API client](../../starters/react-vite/src/lib/apiService.ts)
