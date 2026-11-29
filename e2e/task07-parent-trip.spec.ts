import { expect, test } from '@playwright/test';
import { resetScenario } from './helpers';

test.beforeEach(async ({ page }) => {
  await resetScenario(page, 'parent-start');
});

// Usability task 7 · Tell school you're leaving (P01 → P02 → P03)
test('location sharing starts only when the parent chooses it', async ({ page }) => {
  await page.goto('/parent');
  await expect(page.getByRole('heading', { name: 'Time for pickup.' })).toBeVisible();
  await expect(page.getByText('Location sharing is off')).toBeVisible();

  await page.getByRole('button', { name: /Start pickup/ }).click();
  await expect(page.getByRole('heading', { name: 'Your trip. Your choice.' })).toBeVisible();
  await page.getByRole('button', { name: /Share for this pickup/ }).click();

  await expect(page.getByRole('heading', { name: 'You’re on your way.' })).toBeVisible();
  await expect(page.getByText('min to North gate')).toBeVisible();
  await expect(page.getByText('Sharing for this pickup only')).toBeVisible();
});

// Task 7 (manual path) · P02 → P11 → P12, then task 8 · P05 → P08
test('manual updates, arrival and the pickup pass', async ({ page }) => {
  await page.goto('/parent/trip/start');
  await page.getByRole('button', { name: /Use manual updates/ }).click();
  await expect(page.getByRole('heading', { name: 'Ready when you are.' })).toBeVisible();
  await expect(page.getByText('No location is being shared')).toBeVisible();

  await page.getByRole('button', { name: /Send “I’m on my way”/ }).click();
  await expect(page.getByRole('heading', { name: 'School knows.' })).toBeVisible();

  await page.getByRole('button', { name: /I’m at the North gate/ }).click();
  await expect(page.getByRole('heading', { name: 'You’re checked in.' })).toBeVisible();

  await page.getByRole('button', { name: /Show pickup pass/ }).click();
  await expect(page.getByRole('heading', { name: 'Your pickup pass.' })).toBeVisible();
  await expect(page.getByText('David Han · Dad')).toBeVisible();
  await expect(page.getByText('On Justin’s approved pickup list')).toBeVisible();
});

test('ending a trip asks first, with the safe action first (P13 → P15 → P16)', async ({ page }) => {
  await page.goto('/parent/trip/start');
  await page.getByRole('button', { name: /Use manual updates/ }).click();
  await page.getByRole('link', { name: 'Trip options' }).click();
  await page.getByRole('button', { name: 'End trip' }).click();
  await expect(page.getByRole('heading', { name: 'End this pickup trip?' })).toBeVisible();
  const actions = page.getByRole('button', { name: /^(Keep trip active|End trip)$/ });
  await expect(actions.first()).toHaveText('Keep trip active');
  await page.getByRole('button', { name: 'End trip' }).click();
  await expect(page.getByRole('heading', { name: 'Trip ended.' })).toBeVisible();
});
