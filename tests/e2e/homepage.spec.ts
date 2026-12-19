import { test, expect } from '@playwright/test';

test('homepage displays CampusConnect', async ({ page }) => {
  await page.goto('/');

  // Check that the CampusConnect logo/link is visible
  await expect(
    page.getByRole('link', { name: 'CampusConnect' })
  ).toBeVisible();

  // Check that the main homepage heading is visible
  await expect(
    page.getByRole('heading', {
      name: 'Find your people. Find your place.',
    })
  ).toBeVisible();
});
