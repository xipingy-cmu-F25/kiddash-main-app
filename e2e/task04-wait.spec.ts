import { expect, test } from '@playwright/test';
import { count } from './helpers';

// Usability task 4 · Justin needs five more minutes (T19a → T09 → T10)
test('teacher asks an arrived parent to wait', async ({ page }) => {
  await page.goto('/teacher');
  await page.getByRole('button', { name: /Justin H\..*Dad arrived/ }).click();
  await expect(page.getByRole('heading', { name: 'Justin’s dad is here.' })).toBeVisible();
  await expect(page.getByText('Your reply goes straight to David.')).toBeVisible();

  await page.getByRole('button', { name: '← Wait' }).click();
  await expect(page).toHaveURL(/\/teacher\/respond\/stu_justin\/wait$/);
  await expect(page.getByRole('button', { name: '5 minutes' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(
    page.getByText(
      'Justin isn’t quite ready. Please wait at the North gate — I need about 5 more minutes.',
    ),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Send update' }).click();

  await expect(page.getByRole('heading', { name: 'A little more time.', level: 3 })).toBeVisible();
  await expect(page.getByText('Please wait about 5 minutes.')).toBeVisible();
  await page.getByRole('button', { name: 'Back to pickup' }).last().click();

  // The card leaves Needs attention; Justin is still in the school's care.
  await expect(count(page, 'Attention')).toHaveText(/^1/);
  await expect(count(page, 'Remaining')).toHaveText(/^8/);
});

test('Ready is preparation, not a handoff (T20)', async ({ page }) => {
  await page.goto('/teacher');
  await page.getByRole('button', { name: /Justin H\..*Dad arrived/ }).click();
  await page.getByRole('button', { name: 'Ready →' }).click();
  await expect(
    page.getByRole('heading', { name: 'Getting Justin ready.', level: 3 }),
  ).toBeVisible();
  await expect(page.getByText('Justin stays in your care.')).toBeVisible();
  await page.getByRole('button', { name: 'Back to pickup' }).last().click();
  await expect(count(page, 'Remaining')).toHaveText(/^8/);
});
