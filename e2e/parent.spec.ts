import { expect, test, type Page } from '@playwright/test';

// M3 parent usability tasks (product-spec §7, Tasks 7–10) at 402 × 874.
// Each test gets a fresh browser context; `reset` picks the seeded scenario from /dev.

async function reset(page: Page, scenario: RegExp) {
  await page.goto('/dev?tools=all');
  await page.getByRole('button', { name: scenario }).first().click();
}

/** The sign-in pop-up for an unread class announcement (demo step 2): tap “Later”. */
async function later(page: Page) {
  await page
    .getByRole('dialog', { name: 'New from Ms. Chen' })
    .getByRole('button', { name: 'Later' })
    .click();
}

test.beforeEach(async ({ page }) => {
  await reset(page, /T01 · Teacher start/);
});

const PARENT_PATHS = [
  '/parent',
  '/parent/trip/start',
  '/parent/late',
  '/parent/pass',
  '/parent/chat',
  '/parent/chat/conv_justin',
  '/parent/chat/conv_cls_g2',
  '/parent/history',
];

test('Task 7 · share location on the way, live on the teacher’s board (P02 → P03)', async ({
  page,
  context,
}) => {
  await reset(page, /P01 · Parent start/);
  const teacher = await context.newPage();
  await teacher.goto('/teacher/remaining');
  // The sharing trip left the demo path (Q29) but is still reachable directly.
  await page.goto('/parent/trip/start');
  await page.getByRole('button', { name: /Share location for this trip/ }).click();
  await page.getByRole('button', { name: 'Allow for this trip' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('You’re on your way.');
  await later(page);
  await expect(teacher.getByText(/Parent on the way/)).toBeVisible();

  // Arrive, then the teacher says Ready: the parent tab updates without a reload.
  await page.getByRole('button', { name: /I’m at the North gate/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('You’re checked in.');
  await teacher.goto('/teacher');
  await teacher
    .getByRole('button', { name: /Justin H\./ })
    .first()
    .click();
  await teacher.getByRole('button', { name: 'Ready →' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Justin is coming.');
});

test('Task 8 · show your pickup credential (P05 → P08), scannable by the teacher', async ({
  page,
}) => {
  await page.goto('/parent');
  await later(page);
  await page.getByRole('link', { name: /Show pickup pass/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your pickup pass.');
  await expect(page.getByText('David Han · Dad')).toBeVisible();
  const qr = page.getByRole('img', { name: /Pickup pass QR code/ });
  await expect(qr).toBeVisible();
  const box = await qr.boundingBox();
  expect(box?.width ?? 0).toBeGreaterThan(150);
});

test('Task 9 · you’ll be 20 minutes late (P01 → P20 → P21)', async ({ page }) => {
  await reset(page, /P01 · Parent start/);
  await page.goto('/parent');
  await later(page);
  await page.getByRole('link', { name: 'Running late?' }).click();
  await expect(
    page.getByText('I’ll be 20 minutes late today. I expect to arrive at 3:35 PM.'),
  ).toBeVisible();
  await page.getByRole('button', { name: /Send update/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Update delivered.');
  await expect(page.getByText('Ms. Chen has your new time.')).toBeVisible();
});

test('Task 10 · read today’s class announcement (P17 → P18)', async ({ page }) => {
  await page.goto('/parent/chat');
  await page.getByRole('list', { name: 'Class announcements' }).getByRole('link').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Grade 2 announcements.');
  await expect(page.getByText(/North gate/).first()).toBeVisible();
  await expect(page.getByText(/pickup pass ready/).first()).toBeVisible();
});

test('parent screens: no horizontal scroll and the page never scrolls', async ({ page }) => {
  await reset(page, /P01 · Parent start/);
  for (const path of PARENT_PATHS) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    await page.mouse.move(200, 600);
    await page.mouse.wheel(0, 2000);
    await page.evaluate(() => window.scrollTo(0, 500));
    const state = await page.evaluate(() => ({
      y: window.scrollY,
      x: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      docOverflow: document.documentElement.scrollHeight - document.documentElement.clientHeight,
    }));
    expect(state.y, path).toBe(0);
    expect(state.x, path).toBeLessThanOrEqual(0);
    expect(state.docOverflow, path).toBeLessThanOrEqual(0);
  }
});

test('parent chat: the keyboard pushes the composer up and hides the nav', async ({ page }) => {
  await page.goto('/parent/chat/conv_justin');
  const box = page.getByRole('textbox', { name: 'Message Ms. Chen' });
  await box.click();
  await page.setViewportSize({ width: 402, height: 520 });
  await expect(page.getByRole('navigation', { name: 'Parent navigation' })).toBeHidden();
  await box.fill('See you at the gate.');
  await page.keyboard.press('Enter');
  await expect(page.getByText('See you at the gate.')).toBeInViewport();
  await expect(box).toBeInViewport();
});
