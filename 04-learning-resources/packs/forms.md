# Learning pack: Forms and validation

Rules come from [ADR-0002](../../03-architecture-decisions/0002-frontend-architecture.md) and the [architecture guide](../../01-cookbooks/frontend/react-vite/Production-Ready%20React%20%2B%20Vite%20%2B%20TypeScript%20Architecture%20Guide.md). This page only helps you learn them.

**Last verified:** 2027-01-01. **Written for:** React Hook Form 7.94, Zod 4.6, as pinned in the [starter](../../starters/react-vite/package.json).

## React Hook Form and Zod

- **Official documentation:** [React Hook Form](https://react-hook-form.com/get-started) and [Zod](https://zod.dev/)
- **Releases and migration:** [Zod 4 migration guide](https://zod.dev/v4/changelog)
- **Go deeper:** Section 8 of the [architecture guide](../../01-cookbooks/frontend/react-vite/Production-Ready%20React%20%2B%20Vite%20%2B%20TypeScript%20Architecture%20Guide.md).
- **Practitioner article:** [React Query and Forms](https://tkdodo.eu/blog/react-query-and-forms), TkDodo
- **Video:** [React Hook Form: Complete Tutorial (with Zod)](https://www.youtube.com/watch?v=cc_xmawJ8Kg), Cosden Solutions
- **Exercise:** Add a minimum password length to the sign-in schema and show the message.
- **You are done when:** Invalid input never reaches the server, and a screen reader hears the message.
- **Reference:** [Sign-in form](../../starters/react-vite/src/features/auth/components/LoginForm.tsx)
