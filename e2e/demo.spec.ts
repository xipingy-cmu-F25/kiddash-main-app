import { expect, test, type Browser, type Page } from '@playwright/test';

// The official two-phone demo (docs/demo-scenario.md §4), played on two phones (two browser
// contexts with separate storage) that share the laptop demo server from `npm run demo`.
const DEMO = 'https://localhost:4174';

async function phone(browser: Browser): Promise<Page> {
  const context = await browser.newContext({
    baseURL: DEMO,
    ignoreHTTPSErrors: true,
    viewport: { width: 402, height: 874 },
    isMobile: true,
    hasTouch: true,
  });
  return context.newPage();
}

async function director(page: Page, button: string) {
  await page.goto('/dev');
  await page.getByRole('button', { name: button }).click();
  await expect(page.getByText(`${button}: done.`)).toBeVisible();
}

async function signInParent(page: Page, name: string) {
  await page.goto('/');
  await page.getByRole('radio', { name: 'Parent' }).click();
  await page.getByRole('radio', { name: new RegExp(name) }).click();
  await page.getByRole('button', { name: `Continue as ${name}` }).click();
  await expect(page).toHaveURL(/\/parent$/);
}

test.describe.configure({ mode: 'serial' });

test('official demo on two phones', async ({ browser }) => {
  test.setTimeout(120_000);
  const teacher = await phone(browser);
  const parent = await phone(browser);

  // Step 1 · publish the dismissal update.
  await director(teacher, 'Reset to the official demo');
  await teacher.goto('/teacher');
  await expect(teacher.getByRole('button', { name: /20\s*Not arrived/ })).toBeVisible();
  await teacher.getByRole('button', { name: 'Publish today’s dismissal update' }).click();
  const box = teacher.getByRole('textbox', { name: 'Write to the class' });
  await expect(box).toHaveValue(/Today’s dismissal is at 3:15 PM at the North gate/);
  await box.press('Enter');
  await expect(teacher.getByText(/Today’s dismissal is at 3:15 PM/).last()).toBeVisible();

  // Step 2–3 · Elena: pop-up → group chat → Running late? → 20 min.
  await signInParent(parent, 'Elena Rossi');
  const popup = parent.getByRole('dialog', { name: 'New from Ms. Chen' });
  await popup.getByRole('button', { name: 'Check out group chat' }).click();
  await expect(parent.getByRole('heading', { name: 'Grade 2 announcements.' })).toBeVisible();
  await parent.getByRole('link', { name: /Running late\?/ }).click();
  await parent.getByRole('button', { name: /Send update/ }).click();
  await expect(parent.getByText('Sofia R. · Expected at 3:35 PM')).toBeVisible();

  // Claire: “I’m not sure when I can arrive” → allow location for this pickup.
  await signInParent(parent, 'Claire Martin');
  await parent
    .getByRole('dialog', { name: 'New from Ms. Chen' })
    .getByRole('button', { name: 'Later' })
    .click();
  await parent.getByRole('link', { name: 'Running late?' }).click();
  await parent.getByRole('button', { name: 'I’m not sure when I can arrive' }).click();
  await parent.getByRole('button', { name: /Send update/ }).click();
  await parent.getByRole('button', { name: 'Allow for this pickup' }).click();
  await expect(parent.getByText('We’ll tell Ms. Chen when you’re near school.')).toBeVisible();

  // Teacher phone: two quiet late items, live.
  await teacher.goto('/teacher');
  await expect(teacher.getByText('Late pickup · Expected 3:35 PM')).toBeVisible();
  await expect(teacher.getByText('Late pickup · Time not set')).toBeVisible();

  // Step 4 · one-tap preset reply; the item stays.
  await teacher.getByRole('button', { name: /Sofia R\./ }).click();
  await teacher.getByRole('button', { name: 'Got it, see you at 3:35 PM.' }).click();
  // Sent: the chip plus the new bubble.
  await expect(teacher.getByText('Got it, see you at 3:35 PM.')).toHaveCount(2);
  await teacher.goto('/teacher');
  await expect(teacher.getByText('Rings at 3:35 PM')).toBeVisible();
  await expect(teacher.getByText('Replied')).toBeVisible();

  // Step 6 · David: “I’m at school” → Arrived + his code → scan → handoff.
  await director(teacher, 'Jump to dismissal (3:14 PM)');
  await signInParent(parent, 'David Han');
  await parent
    .getByRole('dialog', { name: 'New from Ms. Chen' })
    .getByRole('button', { name: 'Later' })
    .click();
  await expect(parent.getByRole('link', { name: /pickup code/i })).toHaveCount(0);
  await parent.getByRole('slider', { name: /I’m at school/ }).press('End');
  await expect(parent.getByRole('heading', { name: 'Your pickup code.' })).toBeVisible();
  await expect(parent.getByRole('img', { name: /Pickup code QR/ })).toBeVisible();
  await teacher.goto('/teacher');
  await expect(teacher.getByRole('list', { name: 'Arrived' })).toContainText('Justin H.');
  await teacher.getByRole('button', { name: 'Scan pickup code' }).click();
  await teacher.getByRole('button', { name: 'Use demo code for Justin' }).click();
  await teacher.getByRole('button', { name: 'Matches →' }).click();
  await teacher.getByRole('button', { name: 'Confirm handoff' }).click();
  await expect(teacher.getByRole('button', { name: /1\s*Picked up/ })).toBeVisible();
  await expect(parent.getByRole('heading', { name: 'Together again.' })).toBeVisible();

  // Step 7 · 3:35 PM: Sofia rings (on screen only), banner on every tab, swipe left then right.
  await director(teacher, 'Jump to 3:35 PM');
  await teacher.goto('/teacher/map');
  await expect(teacher.getByText('Sofia R.’s mom is due now · North gate')).toBeVisible();
  await teacher.goto('/teacher');
  const ringing = teacher.getByTestId('late-card-surface');
  await expect(ringing).toHaveAttribute('data-ringing', 'true');
  await teacher.getByRole('button', { name: '← 5 more minutes' }).click();
  await expect(teacher.getByText(/Elena Rossi was told/)).toBeVisible();
  await signInParent(parent, 'Elena Rossi');
  await expect(
    parent.getByText('Ms. Chen is busy right now and will bring Sofia to the gate in 5 minutes.'),
  ).toBeVisible();
  await director(teacher, '+5 min');
  await teacher.goto('/teacher');
  await expect(teacher.getByTestId('late-card-surface')).toBeVisible();
  await teacher.getByRole('button', { name: 'I’m ready →' }).click();
  await expect(teacher.getByText(/Bring Sofia to the gate/)).toBeVisible();
  // The time trigger only rang: Elena still taps “I’m at school” to join Arrived and get a code.
  await parent.goto('/parent');
  await parent.getByRole('slider', { name: /I’m at school/ }).press('End');
  await expect(parent.getByRole('heading', { name: 'Your pickup code.' })).toBeVisible();
  await expect(teacher.getByRole('list', { name: 'Arrived' })).toContainText('Sofia R.');

  // Step 8 · Claire reaches school: Oliver rings; she taps “I’m at school” to join Arrived.
  await director(teacher, 'Claire enters the school zone');
  await teacher.goto('/teacher');
  await expect(teacher.getByText('Claire Martin is near school · Oliver M.').first()).toBeVisible();
  await expect(teacher.getByRole('list', { name: 'Arrived' })).not.toContainText('Oliver M.');
  await signInParent(parent, 'Claire Martin');
  await parent
    .getByRole('dialog', { name: 'New from Ms. Chen' })
    .getByRole('button', { name: 'Later' })
    .click();
  await parent.getByRole('slider', { name: /I’m at school/ }).press('End');
  await expect(parent.getByRole('heading', { name: 'Your pickup code.' })).toBeVisible();
  await expect(teacher.getByRole('list', { name: 'Arrived' })).toContainText('Oliver M.');
});
