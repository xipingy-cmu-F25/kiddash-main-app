import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { api } from '../../../api/client';
import { renderApp } from '../../../test/render';

describe('P-B · Trip setup and options', () => {
  beforeEach(() => {
    api.dev.reset('parent-start');
    api.dev.setLatency(0);
  });

  it('P10: “Don’t allow” offers manual updates and starts no trip', async () => {
    renderApp('/parent/trip/start');
    await userEvent.click(
      await screen.findByRole('button', { name: /Share location for this trip/ }),
    );
    await userEvent.click(await screen.findByRole('button', { name: 'Don’t allow' }));
    expect(screen.getByRole('heading', { name: 'You can still check in.' })).toBeInTheDocument();
    expect((await api.parent.getToday()).trip).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: /Use manual updates/ }));
    await waitFor(async () => expect((await api.parent.getToday()).stage).toBe('manual_ready'));
  });

  it('P10 also shows when the phone blocks location (LOCATION_DENIED)', async () => {
    api.dev.setLocationPermission('denied');
    renderApp('/parent/trip/start');
    await userEvent.click(
      await screen.findByRole('button', { name: /Share location for this trip/ }),
    );
    await userEvent.click(await screen.findByRole('button', { name: 'Allow for this trip' }));
    expect(
      await screen.findByRole('heading', { name: 'You can still check in.' }),
    ).toBeInTheDocument();
    api.dev.setLocationPermission('granted');
  });

  it('P13 shows sharing status; P15 → P16 ends the trip but not the pickup', async () => {
    await api.parent.startTrip(undefined, { mode: 'sharing' });
    const router = renderApp('/parent/trip/options');
    expect(await screen.findByText('Location sharing is on.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'End trip' }));
    expect(
      await screen.findByRole('heading', { name: 'End this pickup trip?' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/stays on the school’s remaining list/)).toBeInTheDocument();
    // The safe action comes first.
    const buttons = screen.getAllByRole('button').map((b) => b.textContent);
    expect(buttons.indexOf('Keep trip active')).toBeLessThan(buttons.indexOf('End trip'));
    await userEvent.click(screen.getByRole('button', { name: 'End trip' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/parent'));
    expect(await screen.findByRole('heading', { name: 'Trip ended.' })).toBeInTheDocument();
    const board = await api.teacher.getRemainingStudents();
    expect(board.some((s) => s.id === 'stu_justin')).toBe(true);
  });

  it('P14 says manual updates are on', async () => {
    await api.parent.startTrip(undefined, { mode: 'manual' });
    renderApp('/parent/trip/options');
    expect(await screen.findByText('Manual updates are on.')).toBeInTheDocument();
  });

  it('trip options without a trip goes back to Pickup', async () => {
    const router = renderApp('/parent/trip/options');
    await waitFor(() => expect(router.state.location.pathname).toBe('/parent'));
  });
});
