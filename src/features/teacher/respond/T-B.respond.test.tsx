import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { api } from '../../../api/client';
import { renderApp } from '../../../test/render';

describe('T-B · Arrival replies', () => {
  beforeEach(() => {
    api.dev.reset('teacher-start');
    api.dev.setLatency(0);
  });

  it('T19a → Ready → T20, and the card leaves Needs attention', async () => {
    renderApp('/teacher');
    await userEvent.click(await screen.findByRole('button', { name: /Justin H\./ }));
    const sheet = screen.getByRole('dialog', { name: 'Justin’s dad is here.' });
    expect(within(sheet).getByText('Parent arrived')).toBeInTheDocument();
    expect(within(sheet).getByText('At the North gate · 3:12 PM')).toBeInTheDocument();
    expect(within(sheet).getByText('Your reply goes straight to David.')).toBeInTheDocument();
    await userEvent.click(within(sheet).getByRole('button', { name: 'Ready →' }));
    expect(await within(sheet).findByText('Getting Justin ready.')).toBeInTheDocument();
    expect(within(sheet).getByText('David has been notified. Justin stays in your care.'));
    await waitFor(() =>
      expect(
        within(screen.getByRole('list', { name: 'Needs attention' })).queryByText('Justin H.'),
      ).toBeNull(),
    );
    // Replying never records a pickup.
    expect(screen.getByRole('button', { name: /8\s*Remaining/ })).toBeInTheDocument();
  });

  it('T19 approaching copy', async () => {
    api.dev.reset('parent-approaching');
    api.dev.setLatency(0);
    renderApp('/teacher');
    await userEvent.click(await screen.findByRole('button', { name: /Justin H\./ }));
    const sheet = screen.getByRole('dialog', { name: 'Justin’s dad is almost here.' });
    expect(within(sheet).getByText('Parent approaching')).toBeInTheDocument();
    expect(within(sheet).getByText('About 2 min · North gate')).toBeInTheDocument();
    expect(within(sheet).getByText('Can you get Justin ready?')).toBeInTheDocument();
  });

  it('← Wait → T09 → Send update → T10 on Pickup', async () => {
    const router = renderApp('/teacher');
    await userEvent.click(await screen.findByRole('button', { name: /Justin H\./ }));
    await userEvent.click(screen.getByRole('button', { name: '← Wait' }));
    expect(router.state.location.pathname).toBe('/teacher/respond/stu_justin/wait');
    expect(await screen.findByRole('heading', { name: 'A little more time' })).toBeInTheDocument();
    expect(screen.getByText('I’m at the North gate.')).toBeInTheDocument();
    const reply = screen.getByRole('textbox', { name: 'Your reply' });
    expect(reply).toHaveValue(
      'Justin isn’t quite ready. Please wait at the North gate — I need about 10 more minutes.',
    );
    expect(screen.getByRole('spinbutton', { name: 'Hours' })).toHaveAttribute('aria-valuenow', '0');
    expect(screen.getByRole('spinbutton', { name: 'Minutes' })).toHaveAttribute(
      'aria-valuenow',
      '10',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Send update' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/teacher'));
    const sheet = await screen.findByRole('dialog', { name: 'A little more time.' });
    expect(
      within(sheet).getByText('David has been notified. Please wait about 10 minutes.'),
    ).toBeInTheDocument();
    const conversation = await api.teacher.getConversation('conv_justin', { markAsRead: false });
    expect(conversation.messages.at(-1)?.text).toContain('about 10 more minutes');
  });

  it('T09 the wheels update the suggested reply; “Write a different reply” clears it', async () => {
    renderApp('/teacher/respond/stu_justin/wait');
    const reply = await screen.findByRole('textbox', { name: 'Your reply' });
    screen.getByRole('spinbutton', { name: 'Minutes' }).focus();
    await userEvent.keyboard('{PageUp}');
    expect(reply).toHaveValue(
      'Justin isn’t quite ready. Please wait at the North gate — I need about 15 more minutes.',
    );
    screen.getByRole('spinbutton', { name: 'Hours' }).focus();
    await userEvent.keyboard('{ArrowUp}');
    expect(reply).toHaveValue(
      'Justin isn’t quite ready. Please wait at the North gate — I need about 1 hour 15 more minutes.',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Write a different reply' }));
    expect(reply).toHaveValue('');
    expect(reply).toHaveFocus();
    await userEvent.click(screen.getByRole('button', { name: 'Send update' }));
    expect(screen.getByText('Write a reply before sending.')).toBeInTheDocument();
  });

  it('T09 does not send a wait of 0 minutes', async () => {
    renderApp('/teacher/respond/stu_justin/wait');
    await screen.findByRole('textbox', { name: 'Your reply' });
    screen.getByRole('spinbutton', { name: 'Minutes' }).focus();
    await userEvent.keyboard('{Home}');
    await userEvent.click(screen.getByRole('button', { name: 'Send update' }));
    expect(screen.getByText('Choose how much more time you need.')).toBeInTheDocument();
    const details = await api.teacher.getStudent('stu_justin');
    expect(details.trip?.teacherReply ?? null).toBeNull();
  });
});
