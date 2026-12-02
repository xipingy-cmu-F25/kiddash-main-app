import { within, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { api } from '../../../api/client';
import { renderApp } from '../../../test/render';

const screenId = () => document.querySelector('[data-screen]')?.getAttribute('data-screen');

describe('P-A · Pickup journey', () => {
  beforeEach(() => {
    api.dev.reset('parent-start');
    api.dev.setLatency(0);
  });

  it('P01 · “I’m at school” checks in with no trip setup and opens the code (demo step 6)', async () => {
    renderApp('/parent');
    expect(await screen.findByRole('heading', { name: 'Time for pickup.' })).toBeInTheDocument();
    expect(screen.getByText('Justin H. · Today, 3:15 PM')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Running late?' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /pickup code/i })).not.toBeInTheDocument();
    screen.getByRole('slider', { name: /I’m at school/ }).focus();
    await userEvent.keyboard('{End}');
    expect(await screen.findByRole('heading', { name: 'Your pickup code.' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', { name: 'Back to pickup' }));
    expect(await screen.findByRole('heading', { name: 'You’re checked in.' })).toBeInTheDocument();
    expect(screen.getByText('Ms. Chen will bring Justin to the North gate.')).toBeInTheDocument();
    const board = await api.teacher.getPickupBoard();
    expect(board.queues.arrived.map((q) => q.student.id)).toContain('stu_justin');
    expect(board.attention.some((a) => a.student.id === 'stu_justin')).toBe(false);
  });

  it('P01 pops up an unread class announcement until “Later”', async () => {
    renderApp('/parent');
    const sheet = await screen.findByRole('dialog', { name: 'New from Ms. Chen' });
    expect(within(sheet).getByText(/Grade 2 Dismissal/)).toBeInTheDocument();
    await userEvent.click(within(sheet).getByRole('button', { name: 'Later' }));
    expect(await api.parent.getNewAnnouncement()).toBeNull();
  });

  it('Task 7: P02 → P03 shares location only after the parent allows it', async () => {
    const router = renderApp('/parent/trip/start');
    expect(
      await screen.findByRole('heading', { name: 'Your trip. Your choice.' }),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Share location for this trip/ }));
    // Nothing is shared until the parent answers the prompt.
    expect((await api.parent.getToday()).trip).toBeNull();
    await userEvent.click(await screen.findByRole('button', { name: 'Allow for this trip' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/parent'));
    expect(await screen.findByRole('heading', { name: 'You’re on your way.' })).toBeInTheDocument();
    expect(screen.getByText('Sharing for this trip')).toBeInTheDocument();
    expect(screenId()).toBe('P03');
  });

  it('P03 → P05: “I’m at the North gate” checks in, and the teacher reply shows P07', async () => {
    await api.parent.startTrip(undefined, { mode: 'sharing' });
    renderApp('/parent');
    await userEvent.click(await screen.findByRole('button', { name: /I’m at the North gate/ }));
    expect(await screen.findByRole('heading', { name: 'You’re checked in.' })).toBeInTheDocument();
    expect(screen.getByText('School received your arrival.')).toBeInTheDocument();
    await api.teacher.replyToArrival('stu_justin', { type: 'ready' });
    expect(await screen.findByRole('heading', { name: 'Justin is coming.' })).toBeInTheDocument();
    const reply = (await api.parent.getToday()).latestTeacherMessage;
    expect(await screen.findByText(reply?.text ?? '-')).toBeInTheDocument();
    expect(screenId()).toBe('P07');
  });

  it('P04 never says arrived while approaching; Wait shows P04a', async () => {
    api.dev.reset('parent-approaching');
    api.dev.setLatency(0);
    renderApp('/parent');
    expect(await screen.findByRole('heading', { name: 'Nearly there.' })).toBeInTheDocument();
    expect(screen.queryByText(/checked in/i)).toBeNull();
    await api.teacher.replyToArrival('stu_justin', { type: 'wait', minutes: 5 });
    expect(await screen.findByRole('heading', { name: 'A little more time.' })).toBeInTheDocument();
    expect(screen.getByText('Justin H. · About 2 min away')).toBeInTheDocument();
    expect(screenId()).toBe('P04a');
  });

  it('manual trip: P11 → P12 without sharing location', async () => {
    await api.parent.startTrip(undefined, { mode: 'manual' });
    renderApp('/parent');
    expect(await screen.findByRole('heading', { name: 'Ready when you are.' })).toBeInTheDocument();
    expect(screen.getByText('Location not shared')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /I’m on my way/ }));
    expect(await screen.findByRole('heading', { name: 'School knows.' })).toBeInTheDocument();
    expect((await api.parent.getToday()).trip?.sharingLocation).toBe(false);
  });

  it('P09 after the handoff links to the receipt', async () => {
    api.dev.reset('justin-picked-up');
    api.dev.setLatency(0);
    renderApp('/parent');
    expect(await screen.findByRole('heading', { name: 'Together again.' })).toBeInTheDocument();
    expect(screen.getByText(/Location sharing has ended/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /View pickup receipt/ })).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/parent\/history\/.+/),
    );
  });

  it('shows the offline error when a step fails, and nothing changes', async () => {
    await api.parent.startTrip(undefined, { mode: 'sharing' });
    renderApp('/parent');
    const arrive = await screen.findByRole('button', { name: /I’m at the North gate/ });
    api.dev.setOffline(true);
    await userEvent.click(arrive);
    expect(await screen.findByRole('alert')).toHaveTextContent('You’re offline');
    api.dev.setOffline(false);
    expect((await api.parent.getToday()).stage).toBe('on_the_way');
  });
});
