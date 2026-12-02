import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { api } from '../../../api/client';
import { renderApp } from '../../../test/render';

describe('T-A · Pickup board', () => {
  beforeEach(() => {
    api.dev.reset('teacher-start');
    api.dev.setLatency(0);
  });

  it('T01 shows the queues (API counts), attention cards and the scan action', async () => {
    renderApp('/teacher');
    // Not arrived + Arrived + Picked up = 20 (demo-scenario §5); Arrived is shown first.
    expect(await screen.findByRole('button', { name: /3\s*Arrived/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: /5\s*Not arrived/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /12\s*Picked up/ })).toBeInTheDocument();
    const list = screen.getByRole('list', { name: 'Needs attention' });
    expect(within(list).getByText('Justin H.')).toBeInTheDocument();
    expect(within(list).getByText('“I’m at the North gate.”')).toBeInTheDocument();
    expect(within(list).getByText('Sofia R.')).toBeInTheDocument();
    const arrived = screen.getByRole('list', { name: 'Arrived' });
    expect(
      within(arrived)
        .getAllByRole('listitem')
        .map((r) => r.textContent),
    ).toEqual([
      expect.stringContaining('Justin H.David Han · Dad · Waiting since 3:12 PM'),
      expect.stringContaining('Noah K.'),
      expect.stringContaining('Emma L.'),
    ]);
    // Each arrived row opens the student (heuristic eval: rows used to be dead).
    expect(within(arrived).getAllByRole('link')[0]).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/teacher\/students\//),
    );
    expect(screen.getByRole('button', { name: 'Scan pickup code' })).toBeInTheDocument();
  });

  it('T01 message card opens the private conversation; tiles switch the list', async () => {
    const router = renderApp('/teacher');
    await userEvent.click(await screen.findByRole('button', { name: /Sofia R\./ }));
    expect(router.state.location.pathname).toBe('/teacher/chat/conv_sofia');
    await router.navigate('/teacher');
    await userEvent.click(await screen.findByRole('button', { name: /5\s*Not arrived/ }));
    expect(screen.getByRole('heading', { name: 'Not arrived · 5' })).toBeInTheDocument();
    expect(
      within(screen.getByRole('list', { name: 'Not arrived' })).getAllByRole('link'),
    ).toHaveLength(5);
    await userEvent.click(screen.getByRole('button', { name: /12\s*Picked up/ }));
    expect(screen.getByRole('link', { name: 'Pickup history →' })).toHaveAttribute(
      'href',
      '/teacher/history',
    );
  });

  it('T01 search filters this page and stays on Pickup', async () => {
    const router = renderApp('/teacher');
    await screen.findByRole('heading', { name: /^Arrived · / });
    await userEvent.type(
      screen.getByRole('searchbox', { name: 'Find a student' }),
      'Justin{Enter}',
    );
    expect(router.state.location.pathname).toBe('/teacher');
    expect(screen.getByRole('heading', { name: 'Students matching “Justin”' })).toBeInTheDocument();
    const results = screen.getByRole('list', { name: 'Search results' });
    expect(within(results).getAllByRole('link')).toHaveLength(1);
    expect(within(results).getByRole('link', { name: /Justin/ })).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/teacher\/(students|history)\//),
    );
    await userEvent.clear(screen.getByRole('searchbox', { name: 'Find a student' }));
    await userEvent.type(screen.getByRole('searchbox', { name: 'Find a student' }), 'zzz');
    expect(screen.getByText('No student in your class matches “zzz”.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Show all students' }));
    expect(screen.getByRole('heading', { name: 'Needs attention' })).toBeInTheDocument();
  });

  it('E05 when nothing needs attention', async () => {
    api.dev.reset('all-caught-up');
    api.dev.setLatency(0);
    renderApp('/teacher');
    expect(await screen.findByText('No unresolved updates')).toBeInTheDocument();
    expect(screen.getByText('You’re all caught up.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View remaining students' })).toBeInTheDocument();
  });

  it('T02 lists families in check-in order', async () => {
    renderApp('/teacher/arrivals');
    expect(
      await screen.findByRole('heading', { level: 1, name: '3 families at the gate' }),
    ).toBeInTheDocument();
    expect(screen.getByText('North gate · Ordered by arrival time')).toBeInTheDocument();
    const rows = within(screen.getByRole('list', { name: 'Arrival order' })).getAllByRole('link');
    expect(rows.map((r) => r.textContent)).toEqual([
      expect.stringContaining('Justin H.David Han · Dad · 3:12 PM'),
      expect.stringContaining('Noah K.Jordan Kim · Mom · 3:13 PM'),
      expect.stringContaining('Emma L.Alex Li · Dad · 3:14 PM'),
    ]);
    expect(screen.getByText('Next: Justin H.')).toBeInTheDocument();
  });

  it('T03 shows the remaining roster and searches it', async () => {
    renderApp('/teacher/remaining');
    expect(await screen.findByRole('heading', { name: '8 remaining' })).toBeInTheDocument();
    expect(screen.getByText('Classroom · New message')).toBeInTheDocument();
    await userEvent.type(screen.getByRole('searchbox'), 'zzz');
    expect(await screen.findByText('No matches for “zzz”')).toBeInTheDocument();
  });

  it('T04 shows all 12 pickups in one scrolling list, with fixed search', async () => {
    renderApp('/teacher/history');
    expect(await screen.findByRole('heading', { name: '12 picked up' })).toBeInTheDocument();
    const region = screen.getByRole('region', { name: 'Pickup history' });
    const list = await within(region).findByRole('list', { name: 'Pickups today' });
    expect(within(list).getAllByRole('link')).toHaveLength(12);
    expect(within(list).getByText('Mom · Vivian Lee · 3:11 PM')).toBeInTheDocument();
    // Search sits outside the scrolling region, so it never scrolls away.
    expect(within(region).queryByRole('searchbox')).toBeNull();
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search pickup history' }), 'Ben');
    await waitFor(() => expect(within(region).getAllByRole('link').length).toBeLessThan(12));
    expect(within(region).getByText('Ben L.')).toBeInTheDocument();
  });

  it('teacher receipt shows who picked up and who confirmed', async () => {
    renderApp('/teacher/history/pu_ben_today');
    expect(await screen.findByRole('heading', { name: 'Ben is picked up.' })).toBeInTheDocument();
    expect(screen.getByText('Pickup confirmed · Today, 3:11 PM')).toBeInTheDocument();
    expect(screen.getByText('Vivian Lee · Mom')).toBeInTheDocument();
    expect(screen.getByText('Approved pickup code + teacher check')).toBeInTheDocument();
  });

  it('a bad receipt id says we couldn’t find it', async () => {
    renderApp('/teacher/history/pu_nope');
    expect(await screen.findByText('We couldn’t find that')).toBeInTheDocument();
  });

  it('keeps the last data and shows the offline chip when a refetch fails', async () => {
    renderApp('/teacher');
    const list = await screen.findByRole('list', { name: 'Needs attention' });
    api.dev.setOffline(true);
    api.dev.simulateApproach('stu_justin', 2); // any change triggers a refetch
    await waitFor(() => expect(screen.getByText(/^Offline/)).toBeInTheDocument());
    expect(within(list).getByText('Justin H.')).toBeInTheDocument();
    api.dev.setOffline(false);
  });
});

describe('T-A · Official demo late items (demo-scenario steps 1, 4, 7)', () => {
  beforeEach(() => {
    api.dev.reset('official-demo');
    api.dev.setLatency(0);
  });

  it('the empty board offers the dismissal update, filled into the class chat', async () => {
    const router = renderApp('/teacher');
    await userEvent.click(
      await screen.findByRole('button', { name: 'Publish today’s dismissal update' }),
    );
    expect(router.state.location.pathname).toBe('/teacher/chat/conv_cls_g2');
    expect(
      await screen.findByDisplayValue(
        'Today’s dismissal is at 3:15 PM at the North gate. Please have your pickup code ready.',
      ),
    ).toBeInTheDocument();
  });

  it('a late item stays after a preset reply, rings at its time, and swipes', async () => {
    api.signInAs('g_elena_rossi');
    await api.parent.sendLateUpdate(undefined, 20);
    const router = renderApp('/teacher');
    await userEvent.click(await screen.findByRole('button', { name: /Sofia R\./ }));
    expect(router.state.location.pathname).toBe('/teacher/chat/conv_sofia');
    await userEvent.click(
      await screen.findByRole('button', { name: 'Got it, see you at 3:35 PM.' }),
    );
    await router.navigate('/teacher');
    expect(await screen.findByText('Rings at 3:35 PM')).toBeInTheDocument();
    expect(screen.getByText('Replied')).toBeInTheDocument();

    act(() => api.dev.setClock('15:35'));
    expect(await screen.findByTestId('late-card-surface')).toHaveAttribute('data-ringing', 'true');
    // The banner shows on every teacher tab.
    expect(screen.getAllByText('Sofia R.’s mom is due now · North gate').length).toBeGreaterThan(0);

    await userEvent.click(screen.getByRole('button', { name: '← 5 more minutes' }));
    expect(await screen.findByText(/Elena Rossi was told/)).toBeInTheDocument();
    expect(screen.getByText('Rings again at 3:40 PM')).toBeInTheDocument();

    act(() => api.dev.advanceClock(5));
    const surface = await screen.findByTestId('late-card-surface');
    fireEvent.pointerDown(surface, { button: 0, clientX: 10, clientY: 10, pointerId: 1 });
    fireEvent.pointerMove(surface, { clientX: 110, clientY: 12, pointerId: 1 });
    fireEvent.pointerUp(surface, { clientX: 110, clientY: 12, pointerId: 1 });
    expect(await screen.findByText(/Bring Sofia to the gate/)).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByTestId('late-card-surface')).toBeNull());
  });

  it('a tap on a ringing late card opens the chat, so the teacher can still reply', async () => {
    api.signInAs('g_elena_rossi');
    await api.parent.sendLateUpdate(undefined, 20);
    const router = renderApp('/teacher');
    await screen.findByRole('button', { name: /Sofia R\./ });
    act(() => api.dev.setClock('15:35'));
    const surface = await screen.findByTestId('late-card-surface');
    expect(screen.getByText(/Tap the card to reply\./)).toBeInTheDocument();
    await userEvent.click(surface);
    expect(router.state.location.pathname).toBe('/teacher/chat/conv_sofia');
    expect(
      await screen.findByRole('button', { name: 'Got it, see you at 3:35 PM.' }),
    ).toBeInTheDocument();
  });
});
