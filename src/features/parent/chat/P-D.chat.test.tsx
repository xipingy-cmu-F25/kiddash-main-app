import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { api } from '../../../api/client';
import { renderApp } from '../../../test/render';

describe('P-D · Messages and late update', () => {
  beforeEach(() => {
    api.dev.reset('parent-start');
    api.dev.setLatency(0);
  });

  it('Task 10: P17 → P18 shows the class announcement, read-only', async () => {
    renderApp('/parent/chat');
    const classes = await screen.findByRole('list', { name: 'Class announcements' });
    await userEvent.click(within(classes).getByRole('link'));
    expect(
      await screen.findByRole('heading', { name: 'Grade 2 announcements.' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Please have your pickup pass ready/)).toBeInTheDocument();
    expect(screen.getByText('Your reply goes only to the teacher.')).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(await screen.findByText(/Read by you · /)).toBeInTheDocument();
  });

  it('P19 sends a private message', async () => {
    renderApp('/parent/chat/conv_justin');
    const box = await screen.findByRole('textbox', { name: 'Message Ms. Chen' });
    expect(screen.getByText('Only your family and Ms. Chen can see this.')).toBeInTheDocument();
    await userEvent.type(box, 'Running a bit late, sorry!');
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(await screen.findByText('Running a bit late, sorry!')).toBeInTheDocument();
    await waitFor(() => expect(box).toHaveValue(''));
  });

  it('Task 9: P01 → P20 → P21 sends a 20-minute late update', async () => {
    renderApp('/parent');
    await userEvent.click(await screen.findByRole('link', { name: 'Running late?' }));
    expect(await screen.findByRole('heading', { name: 'A quick heads-up.' })).toBeInTheDocument();
    expect(
      screen.getByText('I’ll be 20 minutes late today. I expect to arrive at 3:35 PM.'),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Send update/ }));
    expect(await screen.findByRole('heading', { name: 'Update delivered.' })).toBeInTheDocument();
    expect(screen.getByText('Justin H. · Expected at 3:35 PM')).toBeInTheDocument();
    expect(screen.getByText('Your pickup trip hasn’t started.')).toBeInTheDocument();
    expect((await api.parent.getToday()).trip).toBeNull();
  });

  it('P22 when a trip is active', async () => {
    await api.parent.startTrip(undefined, { mode: 'manual' });
    renderApp('/parent/late');
    (await screen.findByRole('spinbutton', { name: 'Minutes' })).focus();
    await userEvent.keyboard('{PageDown}{PageDown}');
    await userEvent.click(screen.getByRole('button', { name: /Send update/ }));
    expect(await screen.findByText('Your pickup trip is still active.')).toBeInTheDocument();
    expect(screen.getByText(/I’ll be 10 minutes late today/)).toBeInTheDocument();
  });

  it('P26: offline keeps the draft and retries', async () => {
    renderApp('/parent/late');
    const send = await screen.findByRole('button', { name: /Send update/ });
    api.dev.setOffline(true);
    await userEvent.click(send);
    expect(
      await screen.findByRole('heading', { name: 'Your update didn’t send.' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Your draft is saved. Check your connection, then try again.'),
    ).toBeInTheDocument();
    api.dev.setOffline(false);
    await userEvent.click(screen.getByRole('button', { name: /Try sending again/ }));
    expect(await screen.findByRole('heading', { name: 'Update delivered.' })).toBeInTheDocument();
  });
});
