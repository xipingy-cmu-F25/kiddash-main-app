import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { api } from '../../../api/client';
import { renderApp } from '../../../test/render';

const nav = () => screen.getByRole('navigation', { name: 'Teacher navigation' });

/** David starts a trip and checks in at the gate, as the parent tab would. */
async function parentArrives() {
  await act(async () => {
    const trip = await api.parent.startTrip(undefined, { mode: 'manual' });
    await api.parent.sendOnMyWay(trip.id);
    await api.parent.markArrived(trip.id);
  });
}

describe('teacher: work waiting on other tabs', () => {
  beforeEach(() => {
    api.dev.reset('parent-start'); // Justin's trip not started; Sofia's message is unread
    api.dev.setLatency(0);
  });

  it('counts attention items and unread conversations on the nav, from the API', async () => {
    renderApp('/teacher/map');
    expect(
      await within(nav()).findByRole('link', { name: 'Pickup, 1 need attention' }),
    ).toBeInTheDocument();
    expect(
      within(nav()).getByRole('link', { name: 'Chat, 1 unread conversation' }),
    ).toBeInTheDocument();
  });

  it('does not alert for families who were already waiting when the app opened', async () => {
    api.dev.reset('teacher-start'); // Justin's dad is already at the gate
    api.dev.setLatency(0);
    renderApp('/teacher/map');
    await within(nav()).findByRole('link', { name: /Pickup, 2 need attention/ });
    expect(screen.queryByText('Justin’s dad is here.')).not.toBeInTheDocument();
  });

  it('alerts on another tab when a parent arrives, and “Reply →” opens the T19a sheet', async () => {
    const router = renderApp('/teacher/map');
    await within(nav()).findByRole('link', { name: /Pickup, 1 need attention/ });

    await parentArrives();

    expect(await screen.findByText('Justin’s dad is here.')).toBeInTheDocument();
    expect(within(nav()).getByRole('link', { name: /Pickup, 2 need attention/ })).toBeVisible();

    await userEvent.click(screen.getByRole('link', { name: 'Reply →' }));
    expect(router.state.location.pathname).toBe('/teacher');
    const sheet = await screen.findByRole('dialog');
    expect(within(sheet).getByText('Can you get Justin ready?')).toBeInTheDocument();
  });

  it('dismissing hides the alert but keeps the family in Needs attention', async () => {
    renderApp('/teacher/chat');
    await within(nav()).findByRole('link', { name: /Pickup, 1 need attention/ });
    await parentArrives();
    await screen.findByText('Justin’s dad is here.');

    await userEvent.click(screen.getByRole('button', { name: 'Dismiss alert' }));

    expect(screen.queryByText('Justin’s dad is here.')).not.toBeInTheDocument();
    expect(within(nav()).getByRole('link', { name: /Pickup, 2 need attention/ })).toBeVisible();
  });

  it('stays quiet on the Pickup board, where the new card is already visible', async () => {
    renderApp('/teacher');
    await screen.findByRole('heading', { name: 'Needs attention' });
    await parentArrives();
    expect(await screen.findByRole('button', { name: /Justin H\./ })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Reply →' })).not.toBeInTheDocument();
  });
});

describe('parent: unread messages on the nav', () => {
  it('counts unread conversations on Chat from any tab', async () => {
    api.dev.reset('parent-start');
    api.dev.setLatency(0);
    renderApp('/parent/pass');
    const parentNav = await screen.findByRole('navigation', { name: 'Parent navigation' });
    expect(
      await within(parentNav).findByRole('link', { name: /Chat, 1 unread conversation/ }),
    ).toBeInTheDocument();
  });
});
