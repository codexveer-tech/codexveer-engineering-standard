# Codexveer React + Vite Baseline

React + Vite + TypeScript strict + pnpm. React Router Data Mode; nuqs for substantial URL-backed state; TanStack Query for remote data; native React state first and Zustand only when shared client state is needed; React Hook Form + Zod; Tailwind + shadcn/ui with Base UI; Vitest + Testing Library + MSW + Playwright.

Rules:
- Use feature-first structure with explicit public exports.
- Keep server state in TanStack Query, not a second client store.
- Keep shareable view state in the URL.
- Validate external data at runtime.
- Build semantic, keyboard-operable UI from the start.
- Test user-visible behavior.
- Add dependencies only when the project needs the capability.
- Document deviations and non-obvious trade-offs.
- Pin runtime/package manager and commit the lockfile.
- Keep backend and hosting choices outside this frontend cookbook.

Use Next.js when SSR, server components, public SEO or framework-level server features justify it. Use native Next.js routing in those projects.
