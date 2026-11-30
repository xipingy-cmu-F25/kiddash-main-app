import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { api } from '../../../api/client';
import { renderApp } from '../../../test/render';

const demoPass = () =>
  userEvent.click(screen.getByRole('button', { name: 'Use demo pass for Justin' }));

describe('T-C · Scan and handoff', () => {
  beforeEach(() => {
    api.dev.reset('teacher-start');
    api.dev.setLatency(0);
  });

  it('T05 shows the scanner copy; no camera in jsdom → E02 with fallbacks still available', async () => {
    renderApp('/teacher/scan');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Scan pickup pass.' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Camera is on only while this screen is open.')).toBeInTheDocument();
    expect(await screen.findByText('Turn on the camera to scan.')).toBeInTheDocument();
    expect(screen.getByText('Camera access is off')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Can’t scan? Get help' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Use demo pass for Justin' })).toBeInTheDocument();
  });

  it('Task 2: T05 → T05a → T06 → T07 records exactly one handoff', async () => {
    const router = renderApp('/teacher/scan');
    await demoPass();
    expect(
      await screen.findByRole('heading', { name: 'Is this the person standing in front of you?' }),
    ).toBeInTheDocument();
    expect(screen.getByText('✓ Pickup pass verified')).toBeInTheDocument();
    expect(screen.getByRole('status', { name: '' })).toHaveTextContent('Pickup pass verified');
    // Matching alone records nothing.
    await userEvent.click(screen.getByRole('button', { name: 'Matches →' }));
    expect(
      await screen.findByRole('heading', { name: 'Hand Justin to David, then confirm below.' }),
    ).toBeInTheDocument();
    expect((await api.teacher.getPickupBoard()).counts.pickedUp).toBe(12);
    await userEvent.click(screen.getByRole('button', { name: 'Confirm handoff' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/teacher'));
    expect(
      await screen.findByRole('heading', { name: 'Justin is picked up.' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/7 children still at school/)).toBeInTheDocument();
    expect(screen.getByText('Next: Noah K.')).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: /13\s*Picked up/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /7\s*Remaining/ })).toBeInTheDocument();
    expect((await api.teacher.getPickupHistory()).total).toBe(13);
  });

  it('Swipe right on the pair = Matches (T05b)', async () => {
    renderApp('/teacher/scan');
    await demoPass();
    const surface = await screen.findByTestId('guardian-match-surface');
    fireEvent.pointerDown(surface, { button: 0, clientX: 10, clientY: 10, pointerId: 1 });
    fireEvent.pointerMove(surface, { clientX: 120, clientY: 12, pointerId: 1 });
    fireEvent.pointerUp(surface, { clientX: 120, clientY: 12, pointerId: 1 });
    expect(await screen.findByRole('button', { name: 'Confirm handoff' })).toBeInTheDocument();
  });

  it('Doesn’t match → T08: no confirm action, pickup not recorded', async () => {
    renderApp('/teacher/scan');
    await demoPass();
    await userEvent.click(await screen.findByRole('button', { name: '← Doesn’t match' }));
    expect(
      await screen.findByRole('heading', { name: 'Let’s check with school' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Keep Justin with you while the school checks.')).toBeInTheDocument();
    // The child and the guardian on the pass stay on screen together while the school checks.
    expect(screen.getByText('Justin H.')).toBeInTheDocument();
    expect(screen.getByText('David Han')).toBeInTheDocument();
    expect(screen.getByText('Dad · Authorized')).toBeInTheDocument();
    expect(screen.getByText('Keep Justin with you')).toBeInTheDocument();
    expect(screen.getByText('Pickup has not been recorded.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Contact school office' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Confirm handoff' })).toBeNull();
    expect((await api.teacher.getPickupBoard()).counts.remaining).toBe(8);
    await userEvent.click(screen.getByRole('button', { name: 'Scan another pass' }));
    expect(screen.getByRole('heading', { name: 'Scan pickup pass.' })).toBeInTheDocument();
  });

  it('E06 for a child already picked up — no duplicate', async () => {
    api.dev.reset('justin-picked-up');
    api.dev.setLatency(0);
    renderApp('/teacher/scan');
    await demoPass();
    expect(
      await screen.findByRole('heading', { name: 'Justin is already picked up.' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Already recorded')).toBeInTheDocument();
    expect(screen.getByText('No duplicate handoff was created.')).toBeInTheDocument();
  });

  it('E03 for an expired pass', async () => {
    api.dev.expirePass('stu_justin');
    renderApp('/teacher/scan');
    await demoPass();
    expect(await screen.findByText('Pass expired')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Ask for a new pickup pass.' })).toBeInTheDocument();
  });

  it('E04 offline blocks verification; Try reconnecting works once back online', async () => {
    api.dev.setOffline(true);
    renderApp('/teacher/scan');
    await demoPass();
    expect(
      await screen.findByRole('heading', { name: 'We can’t verify this pickup yet.' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/^Offline · Last sync/)).toBeInTheDocument();
    api.dev.setOffline(false);
    await userEvent.click(screen.getByRole('button', { name: 'Try reconnecting' }));
    expect(await screen.findByRole('button', { name: 'Matches →' })).toBeInTheDocument();
  });

  it('manual code entry: an unknown code “can’t be used”', async () => {
    renderApp('/teacher/scan');
    await userEvent.click(screen.getByRole('button', { name: 'Can’t scan? Get help' }));
    const dialog = screen.getByRole('dialog', { name: 'Can’t scan? Get help' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Check code' }));
    expect(within(dialog).getByText('Enter the code from the pickup pass.')).toBeInTheDocument();
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Pickup code' }), 'KD-NOPE');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Check code' }));
    expect(
      await screen.findByRole('heading', { name: 'This pass can’t be used.' }),
    ).toBeInTheDocument();
  });

  it('manual code entry accepts the full QR payload', async () => {
    const code = api.dev.passCodeFor('stu_justin');
    renderApp('/teacher/scan');
    await userEvent.click(screen.getByRole('button', { name: 'Can’t scan? Get help' }));
    await userEvent.type(
      screen.getByRole('textbox', { name: 'Pickup code' }),
      `kiddash-demo://pass/${code}`,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Check code' }));
    expect(await screen.findByRole('button', { name: 'Matches →' })).toBeInTheDocument();
  });
});
