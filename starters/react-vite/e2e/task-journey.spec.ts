import { expect, test } from '@playwright/test';

test('user can search and add a task', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: /your task workspace/i })).toBeVisible();
  await page.getByLabel('New task').fill('Prepare the starter handover');
  await page.getByRole('button', { name: 'Add task' }).click();
  await expect(page.getByText('Prepare the starter handover')).toBeVisible();

  await page.getByLabel('Search tasks').fill('handover');
  await expect(page.getByText('Prepare the starter handover')).toBeVisible();
  await expect(page.getByText('Review the approved frontend standard')).toHaveCount(0);
});
