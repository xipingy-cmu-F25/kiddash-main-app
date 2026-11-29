import { expect, test } from '@playwright/test';

// M0 smoke test: the built app serves the start page and deep links work.
test('start page links to both roles', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Start page (demo sign-in)');
  await page.getByRole('link', { name: /Teacher/ }).click();
  await expect(page).toHaveURL(/\/teacher$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pickup');
});

test('deep link to a parent route renders its placeholder', async ({ page }) => {
  await page.goto('/parent/pass');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pickup pass');
  await expect(page.getByText('P08, P25, P27/E07')).toBeVisible();
});
