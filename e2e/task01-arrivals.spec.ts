import { expect, test } from '@playwright/test';
import { count } from './helpers';

// Usability task 1 · How many families have arrived? (T01 → T02)
test('teacher sees who has arrived, in check-in order', async ({ page }) => {
  await page.goto('/teacher');
  await expect(count(page, 'Attention')).toHaveText(/^2/);
  await expect(count(page, 'Picked up')).toHaveText(/^12/);
  await expect(count(page, 'Remaining')).toHaveText(/^8/);

  await page.getByRole('link', { name: '3 at gate' }).click();
  await expect(page.getByRole('heading', { name: '3 families at the gate' })).toBeVisible();
  await expect(page.getByText('North gate · Ordered by arrival time')).toBeVisible();
  const rows = page.getByRole('list', { name: 'Arrival order' }).getByRole('listitem');
  await expect(rows).toHaveText([
    /1\s*Justin H\..*David Han · Dad · 3:12 PM/,
    /2\s*Noah K\./,
    /3\s*Emma L\./,
  ]);
  await expect(page.getByText('Next: Justin H.')).toBeVisible();
});
