import { expect, test } from '@playwright/test';
import { count } from './helpers';

// Usability tasks 2 and 5 · Verify Justin's dad and record the pickup (T05 → T05a → T06 → T07)
test('only Confirm handoff records a pickup', async ({ page }) => {
  await page.goto('/teacher');
  await page.getByRole('button', { name: 'Scan pickup code' }).click();
  await expect(page.getByRole('heading', { name: 'Scan pickup pass' })).toBeVisible();
  await expect(page.getByRole('navigation')).toHaveCount(0); // focused flow: nav hidden

  await page.getByRole('button', { name: 'Use demo pass for Justin' }).click();
  await expect(page.getByRole('heading', { name: 'Match the pickup' })).toBeVisible();
  await expect(page.getByText('Dad · Authorized')).toBeVisible();

  await page.getByRole('button', { name: 'Matches →' }).click();
  await expect(page.getByRole('heading', { name: 'Confirm the handoff' })).toBeVisible();

  // Scanned and matched, but nothing is recorded yet.
  await page.getByRole('button', { name: 'Back to identity check' }).click();
  await page.getByRole('button', { name: 'Close scanner and go back to pickup' }).click();
  await expect(count(page, 'Remaining')).toHaveText(/^8/);
  await expect(count(page, 'Picked up')).toHaveText(/^12/);

  await page.getByRole('button', { name: 'Scan pickup code' }).click();
  await page.getByRole('button', { name: 'Use demo pass for Justin' }).click();
  await page.getByRole('button', { name: 'Matches →' }).click();
  await page.getByRole('button', { name: 'Confirm handoff' }).click();

  await expect(page.getByRole('heading', { name: 'Justin is picked up.' })).toBeVisible();
  await expect(page.getByText('Handoff recorded')).toBeVisible();
  await expect(page.getByText('7 children still at school')).toBeVisible();
  await expect(page.getByText('Next: Noah K.')).toBeVisible();
  await expect(count(page, 'Picked up')).toHaveText(/^13/);
  await expect(count(page, 'Remaining')).toHaveText(/^7/);
});

test('a mismatch has no confirm action and records nothing', async ({ page }) => {
  await page.goto('/teacher/scan');
  await page.getByRole('button', { name: 'Use demo pass for Justin' }).click();
  await page.getByRole('button', { name: '← Doesn’t match' }).click();
  await expect(page.getByRole('heading', { name: 'Let’s check with school' })).toBeVisible();
  await expect(page.getByText('Pickup has not been recorded.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Confirm handoff' })).toHaveCount(0);
});

test('a second scan of a picked-up child never creates a duplicate (E06)', async ({ page }) => {
  await page.goto('/teacher/scan');
  await page.getByRole('button', { name: 'Can’t scan? Get help' }).click();
  await page.getByLabel('Pickup pass code').fill('KD-VIV-BEN-1'); // Ben L. was picked up at 3:11 PM
  await page.getByRole('button', { name: 'Check code' }).click();
  await expect(page.getByRole('heading', { name: 'Ben is already picked up.' })).toBeVisible();
  await expect(page.getByText('No duplicate handoff was created.')).toBeVisible();
});
