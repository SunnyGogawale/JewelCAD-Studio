import { expect, test } from '@playwright/test';

test('application shell renders', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'JewelCAD Studio' })).toBeVisible();
  await expect(page.getByRole('status')).toBeVisible();
});
