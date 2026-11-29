import { expect, test } from '@playwright/test';

// Smoke tests: the built app serves the start page, deep links work, and every route renders.
test('start page signs in as either demo account', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Sign in as a teacher' })).toBeVisible();
  await page.getByRole('tab', { name: 'Parent' }).click();
  await page.getByRole('button', { name: 'Continue as David Han' }).click();
  await expect(page).toHaveURL(/\/parent$/);
  await expect(page.getByRole('navigation', { name: 'Parent navigation' })).toBeVisible();
});

test('deep link to a parent route renders its screen', async ({ page }) => {
  await page.goto('/parent/pass');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your pickup pass.');
});

test('a route without a screen yet renders its placeholder', async ({ page }) => {
  await page.goto('/teacher/map');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Campus map');
  await expect(page.getByText('Placeholder. This screen is not built yet.')).toBeVisible();
});

test('every built route renders a page heading', async ({ page }) => {
  const routes = [
    '/teacher',
    '/teacher/arrivals',
    '/teacher/remaining',
    '/teacher/history',
    '/teacher/scan',
    '/parent',
    '/parent/trip/start',
    '/parent/late',
    '/parent/pass',
    '/dev',
    '/dev/components',
  ];
  for (const route of routes) {
    await page.goto(route);
    await expect(page.getByRole('heading', { level: 1 }), route).toBeVisible();
  }
});
