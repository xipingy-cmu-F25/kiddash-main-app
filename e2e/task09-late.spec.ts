import { expect, test } from '@playwright/test';
import { resetScenario } from './helpers';

// Usability task 9 · You'll be 20 minutes late (P01 → P20 → P21)
test('parent sends a late update without starting a trip', async ({ page }) => {
  await resetScenario(page, 'parent-start');
  await page.goto('/parent');
  await page.getByRole('link', { name: 'Running late?' }).click();
  await expect(page.getByRole('heading', { name: 'A quick heads-up.' })).toBeVisible();
  await expect(page.getByRole('button', { name: '20 min' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.getByText('3:15 PM → 3:35 PM')).toBeVisible();

  await page.getByRole('button', { name: 'Send update' }).click();
  await expect(page.getByRole('heading', { name: 'Update delivered.' })).toBeVisible();
  await expect(
    page.getByText('I’ll be 20 minutes late today. I expect to arrive at 3:35 PM.'),
  ).toBeVisible();
  await expect(
    page.getByText('Sending this message does not turn on location sharing.'),
  ).toBeVisible();
});

// P26 / E10 · the connection drops after the composer is open: the draft is kept and can be retried
test('a failed late update keeps the draft', async ({ page, context }) => {
  await resetScenario(page, 'parent-start');
  await page.goto('/parent/late');
  await expect(page.getByRole('button', { name: 'Send update' })).toBeVisible();

  const dev = await context.newPage(); // a second tab shares the mock database
  await dev.goto('/dev');
  await dev.getByLabel('Go offline').check();

  await page.getByRole('button', { name: 'Send update' }).click();
  await expect(page.getByRole('heading', { name: 'Your update didn’t send.' })).toBeVisible();
  await expect(
    page.getByText('Your draft is saved. Check your connection, then try again.'),
  ).toBeVisible();
  await expect(page.getByText('I’ll be 20 minutes late today.')).toBeVisible();

  await dev.getByLabel('Go offline').uncheck();
  await page.getByRole('button', { name: 'Try sending again' }).click();
  await expect(page.getByRole('heading', { name: 'Update delivered.' })).toBeVisible();
});
