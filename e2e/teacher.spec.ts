import { expect, test, type Page } from '@playwright/test';

// M2 teacher usability tasks (product-spec §7) at 402 × 874, from the seeded `teacher-start` data.
// Each test gets a fresh browser context; it starts from `teacher-start` (the app's default seed
// is now the official demo, so reset first from the hidden test tools on /dev).

const tile = (page: Page, label: string) =>
  page.getByRole('button', { name: new RegExp(`\\d+\\s*${label}`) });

test.beforeEach(async ({ page }) => {
  await page.goto('/dev?tools=all');
  await page.getByRole('button', { name: /T01 · Teacher start/ }).click();
});

test('Task 1 · how many families have arrived (T01 Arrived queue, T02)', async ({ page }) => {
  await page.goto('/teacher');
  await expect(tile(page, 'Arrived')).toContainText('3');
  const queue = page.getByRole('list', { name: 'Arrived' }).getByRole('listitem');
  await expect(queue).toHaveCount(3);
  await expect(queue.first()).toContainText('Justin H.');
  await page.goto('/teacher/arrivals');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('3 families at the gate');
});

test('Task 2 / 5 · verify Justin’s dad and record exactly one pickup (T05 → T07)', async ({
  page,
}) => {
  await page.goto('/teacher');
  await expect(tile(page, 'Arrived')).toContainText('3');
  await page.getByRole('button', { name: 'Scan pickup code' }).click();
  await expect(page).toHaveURL(/\/teacher\/scan$/);
  await page.getByRole('button', { name: 'Use demo pass for Justin' }).click();
  await expect(page.getByText('✓ Pickup pass verified')).toBeVisible();
  await page.getByRole('button', { name: 'Matches →' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Hand Justin to David, then confirm below.',
  );
  await page.getByRole('button', { name: 'Confirm handoff' }).click();
  await expect(page).toHaveURL(/\/teacher$/);
  await expect(page.getByRole('heading', { name: 'Justin is picked up.' })).toBeVisible();
  await expect(tile(page, 'Picked up')).toContainText('13');
  await expect(tile(page, 'Arrived')).toContainText('2');
  await expect(page.getByText('Next: Noah K.')).toBeVisible();

  // A second scan of the same child never creates a duplicate (E06).
  await page.getByRole('button', { name: 'Scan pickup code' }).click();
  await page.getByRole('button', { name: 'Use demo pass for Justin' }).click();
  await expect(page.getByRole('heading', { name: 'Justin is already picked up.' })).toBeVisible();
  await page.goto('/teacher/history');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('13 picked up');
});

test('Task 2 swipe · swiping the pair right confirms the identity (T05b)', async ({ page }) => {
  await page.goto('/teacher/scan');
  await page.getByRole('button', { name: 'Use demo pass for Justin' }).click();
  const surface = page.getByTestId('guardian-match-surface');
  const box = await surface.boundingBox();
  if (!box) throw new Error('no pair surface');
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + 40, y);
  await page.mouse.down();
  await page.mouse.move(box.x + 100, y, { steps: 4 });
  await page.mouse.move(box.x + 160, y, { steps: 4 });
  await page.mouse.up();
  await expect(page.getByRole('button', { name: 'Confirm handoff' })).toBeVisible();
});

test('Task 3 · what changed while you were teaching (T15 → T17 → T18)', async ({ page }) => {
  await page.goto('/teacher/chat');
  await page.getByRole('link', { name: 'Review summary →' }).click();
  await expect(page.getByRole('heading', { name: 'Pickup, at a glance' })).toBeVisible();
  await expect(page.getByText('Sofia R. · 20 minutes late')).toBeVisible();
  await page.getByRole('link', { name: 'Source: Elena · 3:01 PM →' }).click();
  await expect(page.getByText('I’ll be 20 minutes late to pick up Sofia today.')).toBeVisible();
});

test('Task 4 · Justin needs five more minutes (T19 → T09 → T10)', async ({ page }) => {
  await page.goto('/teacher');
  await page.getByRole('button', { name: /Justin H\./ }).click();
  await page.getByRole('button', { name: '← Wait' }).click();
  const minutes = page.getByRole('spinbutton', { name: 'Minutes' });
  await expect(minutes).toHaveAttribute('aria-valuenow', '10');
  // Scroll the wheel five rows up: it settles on 5 minutes.
  const row = await minutes
    .locator('[data-index="0"]')
    .evaluate((el) => (el as HTMLElement).offsetHeight);
  await minutes.hover();
  await page.mouse.wheel(0, -row * 5);
  await expect(minutes).toHaveAttribute('aria-valuenow', '5');
  await page.getByRole('button', { name: 'Send update' }).click();
  await expect(page).toHaveURL(/\/teacher$/);
  await expect(
    page.getByText('David has been notified. Please wait about 5 minutes.'),
  ).toBeVisible();
});

test('Task 6 · where is Justin (T11 → T12 → T13 → T14)', async ({ page }) => {
  await page.goto('/teacher/map');
  await page.getByRole('searchbox', { name: 'Find a student' }).fill('Justin');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('1 student found');
  await page.getByRole('button', { name: 'Show Justin on map' }).click();
  await expect(page.getByText('Reported at 3:14 PM · Not a live GPS location')).toBeVisible();
  await page.getByRole('button', { name: 'View student details' }).click();
  await expect(page.getByText('Playground · With Ms. Chen')).toBeVisible();
});

test('map: a staff report in another tab hops Noah to the Library', async ({ context }) => {
  const map = await context.newPage();
  await map.goto('/teacher/map');
  await expect(map.getByRole('button', { name: 'Library, 1 student' })).toBeVisible();
  const dev = await context.newPage();
  await dev.goto('/dev?tools=all');
  await dev.getByRole('button', { name: 'Noah reported in Library' }).click();
  await expect(map.getByRole('button', { name: 'Library, 2 students' })).toBeVisible();
  await expect(map.getByRole('button', { name: 'Playground, 2 students' })).toBeVisible();
});

test('map: the list pops up from an area and closes by swipe or a tap on the map', async ({
  page,
}) => {
  await page.goto('/teacher/map');
  await expect(page.getByRole('button', { name: 'Playground, 3 students' })).toBeVisible();
  await expect(page.getByRole('region')).toHaveCount(0);
  await page.getByRole('button', { name: 'Playground, 3 students' }).click();
  const sheet = page.getByRole('region', { name: 'Playground · 3' });
  await expect(sheet).toBeVisible();
  // Handle press: half → full.
  const half = (await sheet.boundingBox())!.height;
  await page.getByRole('button', { name: 'Show more' }).click();
  await expect.poll(async () => (await sheet.boundingBox())!.height).toBeGreaterThan(half + 100);
  // Wait for the open animation to finish, or the handle is grabbed where it no longer is.
  let last = 0;
  await expect
    .poll(async () => {
      const h = (await sheet.boundingBox())!.height;
      const still = h === last;
      last = h;
      return still;
    })
    .toBe(true);
  // Swipe the handle down to the bottom: closes.
  const handle = (await page.getByRole('button', { name: 'Show less' }).boundingBox())!;
  await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
  await page.mouse.down();
  await page.mouse.move(handle.x + handle.width / 2, 860, { steps: 10 });
  await page.mouse.up();
  await expect(page.getByRole('region')).toHaveCount(0);
  // Open again, then tap the lawn: closes.
  await page.getByRole('button', { name: 'Library, 1 student' }).click();
  await expect(page.getByRole('region', { name: 'Library · 1' })).toBeVisible();
  await page.mouse.click(200, 200);
  await expect(page.getByRole('region')).toHaveCount(0);
});

test('two tabs stay in sync: a handoff in one tab updates the other', async ({ context }) => {
  const board = await context.newPage();
  await board.goto('/teacher');
  await expect(tile(board, 'Picked up')).toContainText('12');
  const scanner = await context.newPage();
  await scanner.goto('/teacher/scan');
  await scanner.getByRole('button', { name: 'Use demo pass for Justin' }).click();
  await scanner.getByRole('button', { name: 'Matches →' }).click();
  await scanner.getByRole('button', { name: 'Confirm handoff' }).click();
  await expect(tile(board, 'Picked up')).toContainText('13');
});

test('teacher screens have no horizontal scroll at 402px', async ({ page }) => {
  for (const path of [
    '/teacher',
    '/teacher/arrivals',
    '/teacher/remaining',
    '/teacher/history',
    '/teacher/scan',
    '/teacher/map',
    '/teacher/students/stu_justin',
    '/teacher/chat',
    '/teacher/chat/conv_sofia',
    '/teacher/alerts',
  ]) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test('chat: the keyboard pushes the composer up and hides the nav', async ({ page }) => {
  await page.goto('/teacher/chat/conv_cls_g2');
  const box = page.getByRole('textbox', { name: 'Write to the class' });
  await box.click();
  // Simulate the on-screen keyboard taking the bottom of the screen.
  await page.setViewportSize({ width: 402, height: 520 });
  await expect(page.getByRole('navigation', { name: 'Teacher navigation' })).toBeHidden();
  await box.fill('Pickup is at the North gate today.');
  await page.keyboard.press('Enter');
  const sent = page.getByText('Pickup is at the North gate today.');
  await expect(sent).toBeInViewport();
  await expect(box).toBeInViewport();
  await expect(page.getByRole('button', { name: 'Send' })).toBeInViewport();
});

test('lists: back link and search stay put while the list scrolls', async ({ page }) => {
  await page.goto('/teacher/history');
  const search = page.getByRole('searchbox', { name: 'Search pickup history' });
  await expect(page.getByText('Ben L.')).toBeVisible();
  const before = await search.boundingBox();
  await page.getByRole('region', { name: 'Pickup history' }).evaluate((el) => {
    el.scrollTop = el.scrollHeight;
  });
  await expect(page.getByText('Max F.')).toBeInViewport();
  expect(await search.boundingBox()).toEqual(before);
  await expect(page.getByRole('link', { name: '‹ Back to pickup' })).toBeInViewport();
});

test('the page itself never scrolls, on any screen', async ({ page }) => {
  for (const path of [
    '/',
    '/dev',
    '/dev/components',
    '/teacher',
    '/teacher/arrivals',
    '/teacher/remaining',
    '/teacher/history',
    '/teacher/history/pu_ben_today',
    '/teacher/respond/stu_justin/wait',
    '/teacher/scan',
    '/teacher/map',
    '/teacher/students/stu_justin',
    '/teacher/chat',
    '/teacher/chat/summary',
    '/teacher/chat/conv_sofia',
    '/teacher/alerts',
    '/parent',
  ]) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    await page.mouse.move(200, 600);
    await page.mouse.wheel(0, 2000);
    await page.evaluate(() => window.scrollTo(0, 500));
    await page.keyboard.press('End');
    const state = await page.evaluate(() => ({
      y: window.scrollY,
      docOverflow: document.documentElement.scrollHeight - document.documentElement.clientHeight,
      body: getComputedStyle(document.body).overflow,
      overscroll: getComputedStyle(document.documentElement).overscrollBehaviorY,
    }));
    expect(state.y, path).toBe(0);
    expect(state.docOverflow, path).toBeLessThanOrEqual(0);
    expect(state.body, path).toBe('hidden');
    expect(state.overscroll, path).toBe('none');
  }
});

test('focusing the chat box does not scroll the page', async ({ page }) => {
  await page.goto('/teacher/chat/conv_sofia');
  await page.getByRole('textbox', { name: 'Message Elena' }).focus();
  await page.setViewportSize({ width: 402, height: 520 });
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page.getByRole('banner')).toBeInViewport();
});

test('arrival alert: a parent checking in reaches the teacher on another tab', async ({
  context,
}) => {
  const dev = await context.newPage();
  await dev.goto('/dev?tools=all');
  await dev.getByRole('button', { name: /P01 · Parent start/ }).click();

  const teacher = await context.newPage();
  await teacher.goto('/teacher/map');
  const nav = teacher.getByRole('navigation', { name: 'Teacher navigation' });
  await expect(nav.getByRole('link', { name: /Pickup, 1 need attention/ })).toBeVisible();
  await expect(teacher.getByText('Justin’s dad is here.')).toHaveCount(0);

  const parent = await context.newPage();
  await parent.goto('/parent/trip/start');
  await parent.getByRole('button', { name: /Use manual updates/ }).click();
  // The sign-in card for a new class announcement covers the Pickup tab until it's put off.
  await parent.getByRole('button', { name: 'Later' }).click();
  await parent.getByRole('button', { name: /I’m on my way/ }).click();
  await parent.getByRole('button', { name: /I’m at the North gate/ }).click();

  // Still on the map: the alert appears above the nav and the Pickup count goes up.
  await expect(teacher.getByText('Justin’s dad is here.')).toBeVisible();
  await expect(nav.getByRole('link', { name: /Pickup, 2 need attention/ })).toBeVisible();
  await expect(nav).toBeInViewport();

  await teacher.getByRole('link', { name: 'Reply →' }).click();
  await expect(teacher).toHaveURL(/\/teacher$/);
  await expect(teacher.getByRole('dialog').getByText('Can you get Justin ready?')).toBeVisible();
  // Replying is still preparation only: nothing is recorded.
  await teacher.getByRole('button', { name: 'Ready →' }).click();
  await teacher.getByRole('button', { name: 'Back to pickup' }).click();
  await expect(tile(teacher, 'Picked up')).toContainText('12');
});
