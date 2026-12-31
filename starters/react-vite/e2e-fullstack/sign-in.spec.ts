import { expect, test, type Page } from "@playwright/test";

async function signIn(page: Page) {
  await page.getByLabel("Email").fill("demo@codexveer.dev");
  await page.getByLabel("Password").fill("ChangeMe123!");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/app\/dashboard$/);
}

test("signs in, survives a reload, signs out and signs in again", async ({ page }) => {
  await page.goto("/app/dashboard");
  await expect(page).toHaveURL(/\/auth\/login$/);
  await signIn(page);

  await page.reload();
  await expect(page).toHaveURL(/\/app\/dashboard$/);

  await page.getByRole("button", { name: /sign out/i }).click();
  await expect(page).toHaveURL(/\/auth\/login$/);
  await signIn(page);
});
