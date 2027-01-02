import { expect, test } from "@playwright/test";

test("user can sign in and reach the protected dashboard", async ({ page }) => {
  await page.addInitScript(() => {
    document.cookie = "csrf_token=e2e-csrf; Path=/; SameSite=Lax";
  });

  await page.route("**/api/v1/auth/me", (route) =>
    route.fulfill({
      status: 401,
      contentType: "application/json",
      body: '{"message":"Unauthenticated"}',
    }),
  );
  await page.route("**/api/v1/auth/csrf", (route) => route.fulfill({ status: 204 }));
  await page.route("**/api/v1/auth/refresh", (route) =>
    route.fulfill({
      status: 401,
      contentType: "application/json",
      body: '{"message":"Refresh unavailable"}',
    }),
  );
  await page.route("**/api/v1/auth/login", async (route) => {
    if (route.request().method() !== "POST") return route.fallback();
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: { "set-cookie": "session=e2e-session; Path=/; HttpOnly; SameSite=Lax" },
      body: JSON.stringify({
        user: {
          id: "user-1",
          email: "ada@example.com",
          name: "Ada Lovelace",
          role: "admin",
        },
      }),
    });
  });

  await page.goto("/app/dashboard");
  await expect(page).toHaveURL(/\/auth\/login$/);
  await page.getByLabel("Email").fill("ada@example.com");
  await page.getByLabel("Password").fill("test-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/app\/dashboard$/);
  await expect(
    page.getByRole("heading", { name: "Welcome, Ada Lovelace" }),
  ).toBeVisible();
});
