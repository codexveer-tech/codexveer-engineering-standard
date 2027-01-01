# Learning pack: Testing

Rules come from [ADR-0002](../../03-architecture-decisions/0002-frontend-architecture.md) and the [architecture guide](../../01-cookbooks/frontend/react-vite/Production-Ready%20React%20%2B%20Vite%20%2B%20TypeScript%20Architecture%20Guide.md). This page only helps you learn them.

**Last verified:** 2027-01-01. **Written for:** Vitest 5.1, Testing Library 16, MSW 2, Playwright 1.58 or later, as pinned in the [starter](../../starters/react-vite/package.json).

## Vitest, Testing Library and MSW

- **Official documentation:** [Vitest](https://vitest.dev/guide/), [Testing Library](https://testing-library.com/docs/react-testing-library/intro/) and [MSW](https://mswjs.io/docs/)
- **Releases and migration:** [Vitest releases](https://github.com/vitest-dev/vitest/releases)
- **Go deeper:** Section 11 of the [architecture guide](../../01-cookbooks/frontend/react-vite/Production-Ready%20React%20%2B%20Vite%20%2B%20TypeScript%20Architecture%20Guide.md).
- **Practitioner article:** [Common mistakes with React Testing Library](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library), Kent C. Dodds
- **Video:** [Write tests. Not too many. Mostly integration.](https://www.youtube.com/watch?v=Fha2bVoC8SE), a talk by Kent C. Dodds, uploaded by Paul Dowman
- **Exercise:** Write a test for a failed sign-in using a mocked 401.
- **You are done when:** The test finds the error by its role and fails if the message disappears.
- **Reference:** [Sign-in form test](../../starters/react-vite/src/features/auth/components/LoginForm.test.tsx)

## Playwright

- **Official documentation:** [Playwright introduction](https://playwright.dev/docs/intro)
- **Releases and migration:** [Release notes](https://playwright.dev/docs/release-notes)
- **Go deeper:** [Best practices](https://playwright.dev/docs/best-practices)
- **Practitioner article:** Not chosen yet.
- **Video:** [Get started with end-to-end testing: Playwright, episode 1](https://www.youtube.com/watch?v=4-LwodVujTg), Visual Studio Code
- **Exercise:** Write a test that signs in, reloads and signs out.
- **You are done when:** It passes against the real back end with `pnpm test:fullstack`.
- **Reference:** [Full-stack test settings](../../starters/react-vite/playwright.fullstack.config.ts)
