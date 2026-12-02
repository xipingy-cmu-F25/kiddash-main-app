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
    expect(screen.getByText(/Please have your pickup code ready/)).toBeInTheDocument();
    expect(screen.getByText('Only Ms. Chen sees your update.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Running late\?/ })).toHaveAttribute(
      'href',
      '/parent/late',
    );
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
    expect(screen.getByText('Ms. Chen has your new time.')).toBeInTheDocument();
    expect((await api.parent.getToday()).trip).toBeNull();
  });

  it('P22 when a trip is active', async () => {
    await api.parent.startTrip(undefined, { mode: 'manual' });
    renderApp('/parent/late');
    (await screen.findByRole('spinbutton', { name: 'Minute' })).focus();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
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

  it('P20 a common time sets the wheels in one tap', async () => {
    renderApp('/parent/late');
    await userEvent.click(await screen.findByRole('button', { name: '3:45 PM' }));
    expect(screen.getByRole('spinbutton', { name: 'Minute' })).toHaveAttribute(
      'aria-valuetext',
      '3:45 PM',
    );
    expect(screen.getByRole('button', { name: '3:45 PM' })).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByText(/I’ll be 30 minutes late today. I expect to arrive at 3:45 PM./),
    ).toBeInTheDocument();
  });

  it('P20 the wheels send any other time (demo step 3)', async () => {
    renderApp('/parent/late');
    (await screen.findByRole('spinbutton', { name: 'Hour' })).focus();
    await userEvent.keyboard('{ArrowUp}');
    screen.getByRole('spinbutton', { name: 'Minute' }).focus();
    await userEvent.keyboard(
      '{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}',
    );
    expect(
      screen.getByText(/I’ll be 45 minutes late today. I expect to arrive at 4:00 PM./),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('article', { name: 'Message preview · Not sent yet' }),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Send update/ }));
    expect(await screen.findByText('Justin H. · Expected at 4:00 PM')).toBeInTheDocument();
  });

  it('P20 blocks a time before the usual pickup', async () => {
    renderApp('/parent/late');
    (await screen.findByRole('spinbutton', { name: 'Minute' })).focus();
    await userEvent.keyboard('{Home}');
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Choose a time after 3:15 PM, your usual pickup.',
    );
    expect(screen.getByRole('button', { name: /Send update/ })).toBeDisabled();
  });

  it('P20 blocks a time that has already passed', async () => {
    // At 3:40 PM the wheels start at 4:00 PM; 3:35 PM is in the past.
    api.dev.setClock('15:40');
    renderApp('/parent/late');
    const minute = await screen.findByRole('spinbutton', { name: 'Minute' });
    expect(minute).toHaveAttribute('aria-valuetext', '4:00 PM');
    screen.getByRole('spinbutton', { name: 'Hour' }).focus();
    await userEvent.keyboard('{ArrowDown}');
    minute.focus();
    await userEvent.keyboard('{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}');
    expect(minute).toHaveAttribute('aria-valuetext', '3:35 PM');
    expect(screen.getByRole('alert')).toHaveTextContent(
      '3:35 PM has already passed. Choose a later time.',
    );
    expect(screen.getByRole('button', { name: /Send update/ })).toBeDisabled();
    // The mock backend refuses it too.
    const past = new Date(Date.parse(api.now()) - 5 * 60_000).toISOString();
    await expect(api.parent.sendLateUpdate(undefined, { expectedAt: past })).rejects.toMatchObject({
      code: 'INVALID_STATE',
    });
  });

  it('P20 “I’m not sure” asks for location for this pickup, then rings on arrival', async () => {
    renderApp('/parent/late');
    await userEvent.click(
      await screen.findByRole('button', { name: 'I’m not sure when I can arrive' }),
    );
    await userEvent.click(screen.getByRole('button', { name: /Send update/ }));
    const sheet = await screen.findByRole('dialog', { name: 'Use your location for this pickup?' });
    await userEvent.click(within(sheet).getByRole('button', { name: 'Allow for this pickup' }));
    expect(await screen.findByText('Justin H. · Time not set')).toBeInTheDocument();
    expect(screen.getByText('We’ll tell Ms. Chen when you’re near school.')).toBeInTheDocument();
    const item = (await api.teacher.getPickupBoard()).attention.find(
      (a) => a.student.id === 'stu_justin',
    );
    expect(item?.late?.trigger).toBe('location');
  });
});
