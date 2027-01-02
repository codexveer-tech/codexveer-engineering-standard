import { defineConfig, devices } from "@playwright/test";

// Runs both starters with nothing mocked. Needs PostgreSQL 18 at DATABASE_URL.
const databaseUrl =
  process.env.DATABASE_URL ?? "postgresql://codexveer:change-me@127.0.0.1:5432/codexveer";

export default defineConfig({
  testDir: "./e2e-fullstack",
  forbidOnly: Boolean(process.env.CI),
  reporter: "list",
  use: { baseURL: "http://localhost:5173", trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      // The backend runs on its own defaults, so this also checks its port and CORS list.
      command: "pnpm db:migrate && pnpm exec tsx src/server.ts",
      cwd: "../node-fastify",
      url: "http://127.0.0.1:4000/health/ready",
      reuseExistingServer: false,
      timeout: 60_000,
      env: { DATABASE_URL: databaseUrl },
    },
    {
      command: "pnpm dev --port 5173 --strictPort --open false",
      url: "http://localhost:5173",
      reuseExistingServer: false,
      timeout: 60_000,
      env: { VITE_API_URL: "http://localhost:4000/api/v1/", VITE_AUTH_MODE: "cookie" },
    },
  ],
});
