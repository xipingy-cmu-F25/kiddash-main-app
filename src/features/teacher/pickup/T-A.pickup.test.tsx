import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { api } from '../../../api/client';
import { renderApp } from '../../../test/render';

describe('T-A · Pickup board', () => {
  beforeEach(() => {
    api.dev.reset('teacher-start');
    api.dev.setLatency(0);
  });

  it('T01 shows API counts, attention cards and the scan action', async () => {
    renderApp('/teacher');
    expect(await screen.findByRole('button', { name: /2\s*Attention/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: /12\s*Picked up/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /8\s*Remaining/ })).toBeInTheDocument();
    const list = screen.getByRole('list', { name: 'Needs attention' });
    expect(within(list).getByText('Justin H.')).toBeInTheDocument();
    expect(within(list).getByText('“I’m at the North gate.”')).toBeInTheDocument();
    expect(within(list).getByText('Sofia R.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '3 at gate →' })).toHaveAttribute(
      'href',
      '/teacher/arrivals',
    );
    expect(screen.getByRole('button', { name: 'Scan pickup code' })).toBeInTheDocument();
  });

  it('T01 message card opens the private conversation; count tiles open their lists', async () => {
    const router = renderApp('/teacher');
    await userEvent.click(await screen.findByRole('button', { name: /Sofia R\./ }));
    expect(router.state.location.pathname).toBe('/teacher/chat/conv_sofia');
    await router.navigate('/teacher');
    await userEvent.click(await screen.findByRole('button', { name: /8\s*Remaining/ }));
    expect(router.state.location.pathname).toBe('/teacher/remaining');
  });

  it('T01 search goes to the map search', async () => {
    const router = renderApp('/teacher');
    await userEvent.type(
      screen.getByRole('searchbox', { name: 'Find a student' }),
      'Justin{Enter}',
    );
    expect(router.state.location.pathname).toBe('/teacher/map');
    expect(router.state.location.search).toBe('?q=Justin');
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
    expect(screen.getByText('Approved pickup pass + teacher check')).toBeInTheDocument();
  });

  it('a bad receipt id says we couldn’t find it', async () => {
    renderApp('/teacher/history/pu_nope');
    expect(await screen.findByText('We couldn’t find that')).toBeInTheDocument();
  });

  it('keeps the last data and shows the offline chip when a refetch fails', async () => {
    renderApp('/teacher');
    await screen.findByText('Justin H.');
    api.dev.setOffline(true);
    api.dev.simulateApproach('stu_justin', 2); // any change triggers a refetch
    await waitFor(() => expect(screen.getByText(/^Offline/)).toBeInTheDocument());
    expect(screen.getByText('Justin H.')).toBeInTheDocument();
    api.dev.setOffline(false);
  });
});
