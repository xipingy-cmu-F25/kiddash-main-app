import { expect, test } from '@playwright/test';

// M1 smoke tests at the 402 × 874 reference size.
test('start page signs in as the teacher and shows the teacher shell', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sign in as a teacher');
  await page.getByRole('button', { name: 'Continue as Ms. Chen' }).click();
  await expect(page).toHaveURL(/\/teacher$/);
  const nav = page.getByRole('navigation', { name: 'Teacher navigation' });
  await expect(nav.getByRole('link', { name: 'Pickup' })).toHaveAttribute('aria-current', 'page');
  await nav.getByRole('link', { name: 'Chat' }).click();
  await expect(page).toHaveURL(/\/teacher\/chat$/);
});

test('parent variation and sign out', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('radio', { name: 'Parent' }).click();
  // Six demo families fit without scrolling the page (their list scrolls on its own).
  await expect(page.getByRole('radio', { name: /Claire Martin/ })).toBeAttached();
  await expect(page.getByText('Demo accounts · fictional data')).toBeInViewport();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollHeight - document.documentElement.clientHeight,
    ),
  ).toBeLessThanOrEqual(0);
  await page.getByRole('button', { name: 'Continue as David Han' }).click();
  await expect(page).toHaveURL(/\/parent$/);
  await page.getByRole('button', { name: /PARENT/ }).click();
  await page.getByRole('menuitem', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/$/);
  // The last role is preselected.
  await expect(page.getByRole('radio', { name: 'Parent' })).toHaveAttribute('aria-checked', 'true');
});

test('deep link to a parent route renders inside the parent shell', async ({ page }) => {
  // No “My code” tab: before “I’m at school” the pass screen has no code yet.
  await page.goto('/parent/pass');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your pickup code.');
  const nav = page.getByRole('navigation', { name: 'Parent navigation' });
  await expect(nav.getByRole('link')).toHaveText(['Pickup', 'Chat']);
  await expect(nav.getByRole('link', { name: 'Pickup' })).toHaveAttribute('aria-current', 'page');
});

test('component gallery renders without horizontal scroll', async ({ page }) => {
  await page.goto('/dev/components');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Components');
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
