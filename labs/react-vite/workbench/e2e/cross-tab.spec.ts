import { expect, test } from '@playwright/test';

test('a second tab receives a validated invalidation hint', async ({ browser }) => {
  const context = await browser.newContext();
  const firstTab = await context.newPage();
  const secondTab = await context.newPage();

  await Promise.all([firstTab.goto('/tabs'), secondTab.goto('/tabs')]);
  await expect(firstTab.getByTestId('channel-status')).toHaveText('BroadcastChannel ready');
  await expect(secondTab.getByTestId('channel-status')).toHaveText('BroadcastChannel ready');
  await firstTab.getByTestId('broadcast-button').click();

  await expect(secondTab.getByTestId('received-message')).toHaveText('Received project invalidation from another tab.');
  await expect(secondTab.getByTestId('received-count')).toHaveText('1');
  await context.close();
});
