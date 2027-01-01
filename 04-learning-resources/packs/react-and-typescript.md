# Learning pack: React and TypeScript

Rules come from [ADR-0002](../../03-architecture-decisions/0002-frontend-architecture.md) and the [architecture guide](../../01-cookbooks/frontend/react-vite/Production-Ready%20React%20%2B%20Vite%20%2B%20TypeScript%20Architecture%20Guide.md). This page only helps you learn them.

**Last verified:** 2027-01-01. **Written for:** React 19.3, TypeScript 6.0, as pinned in the [starter](../../starters/react-vite/package.json).

## React

- **Official documentation:** [Learn React](https://react.dev/learn)
- **Releases and migration:** [React 19 release notes](https://react.dev/blog/2024/12/05/react-19)
- **Go deeper:** [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)
- **Practitioner article:** [A Complete Guide to useEffect](https://overreacted.io/a-complete-guide-to-useeffect/), Dan Abramov. Older than React 19; read it for the mental model.
- **Video:** [React Conf 2024 Day 1](https://www.youtube.com/watch?v=T8TZQ6k4SLE), React Conf
- **Exercise:** Add a filter box to the dashboard that narrows a list without using `useEffect`.
- **You are done when:** The list updates as you type and survives a re-render with no extra state.
- **Reference:** [Dashboard page](../../starters/react-vite/src/features/dashboard/pages/DashboardPage.tsx)

## TypeScript

- **Official documentation:** [The TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- **Releases and migration:** [TypeScript release notes](https://www.typescriptlang.org/docs/handbook/release-notes/overview.html)
- **Go deeper:** [Total TypeScript Essentials](https://www.totaltypescript.com/books/total-typescript-essentials)
- **Practitioner article:** The same book, read chapter by chapter, is the recommended practitioner source.
- **Video:** [TypeScript Crash Course with Matt Pocock](https://www.youtube.com/watch?v=p6dO9u0M7MQ), Visual Studio Code
- **Exercise:** Add a field to the user type and follow the compiler errors until the build passes.
- **You are done when:** `pnpm build` passes and no `any` was added.
- **Reference:** [Shared user types](../../starters/react-vite/src/types/user.types.ts)
