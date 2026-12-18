
import { test, expect } from '@playwright/test';

test('homepage displays CampusConnect', async ({ page }) => {
  await page.goto('/');

  await expect(
    page.getByRole('heading', { name: 'CampusConnect' })
  ).toBeVisible();

  await expect(
    page.getByText('Find your people. Find your place.')
  ).toBeVisible();
});
