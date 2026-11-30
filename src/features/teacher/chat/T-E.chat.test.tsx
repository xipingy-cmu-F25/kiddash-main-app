import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { api } from '../../../api/client';
import { renderApp } from '../../../test/render';

describe('T-E · Messages and summary', () => {
  beforeEach(() => {
    api.dev.reset('teacher-start');
    api.dev.setLatency(0);
  });

  it('T15 lists classes and pickup conversations with the at-a-glance card', async () => {
    renderApp('/teacher/chat');
    expect(await screen.findByText('2 pickup changes since 2:30 PM')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Review summary →' })).toBeInTheDocument();
    const classes = screen.getByRole('list', { name: 'Your classes' });
    expect(within(classes).getByText('Grade 2 Dismissal')).toBeInTheDocument();
    const pickups = screen.getByRole('list', { name: 'Pickup conversations' });
    expect(within(pickups).getByText('Sofia R.')).toBeInTheDocument();
    await userEvent.type(screen.getByRole('searchbox'), 'coat');
    expect(
      within(screen.getByRole('list', { name: 'Pickup conversations' })).getAllByRole('link'),
    ).toHaveLength(1);
  });

  it('Task 3: T15 → T17 → T18 (source of Sofia’s delay)', async () => {
    const router = renderApp('/teacher/chat/summary');
    expect(screen.getByText('Gathering today’s updates…')).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { name: 'Pickup, at a glance' }, { timeout: 3000 }),
    ).toBeInTheDocument();
    expect(screen.getByText('Sofia R. · 20 minutes late')).toBeInTheDocument();
    expect(screen.getByText('AI summaries never change pickup authorization.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', { name: 'Source: Elena · 3:01 PM →' }));
    expect(router.state.location.pathname).toBe('/teacher/chat/conv_sofia');
    expect(await screen.findByRole('heading', { name: 'Sofia R.' })).toBeInTheDocument();
    expect(screen.getByText('I’ll be 20 minutes late to pick up Sofia today.')).toBeInTheDocument();
    expect(screen.getByText(/Expected arrival: 3:35 PM/)).toBeInTheDocument();
  });

  it('E09 shows the original messages and Retry when the summary is unavailable', async () => {
    api.dev.setSummaryAvailable(false);
    renderApp('/teacher/chat/summary');
    expect(
      await screen.findByRole('heading', { name: 'Summary unavailable' }, { timeout: 3000 }),
    ).toBeInTheDocument();
    expect(await screen.findByText(/I’ll be 20 minutes late/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
    api.dev.setSummaryAvailable(true);
  });

  it('sends a message; opening marks the conversation read', async () => {
    renderApp('/teacher/chat/conv_sofia');
    const box = await screen.findByRole('textbox', { name: 'Message Elena' });
    await userEvent.type(box, 'Thanks, see you at 3:35.');
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(await screen.findByText('Thanks, see you at 3:35.')).toBeInTheDocument();
    await waitFor(() => expect(box).toHaveValue(''));
    expect(await screen.findByText(/Delivered · \d+:\d\d [AP]M/)).toBeInTheDocument();
    const list = await api.teacher.getConversations();
    expect(list.pickupConversations.find((c) => c.id === 'conv_sofia')?.unread).toBe(0);
  });

  it('a failed send keeps the draft', async () => {
    renderApp('/teacher/chat/conv_sofia');
    const box = await screen.findByRole('textbox', { name: 'Message Elena' });
    api.dev.setOffline(true);
    await userEvent.type(box, 'Hello');
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(
      await screen.findByText('Not sent. Check the connection and try again.'),
    ).toBeInTheDocument();
    expect(box).toHaveValue('Hello');
    api.dev.setOffline(false);
  });
});
