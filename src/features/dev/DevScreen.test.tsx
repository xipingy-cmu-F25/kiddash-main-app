import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { api, formatTime } from '../../api/client';
import { renderApp } from '../../test/render';

describe('/dev demo director', () => {
  beforeEach(() => {
    api.dev.reset('teacher-start');
  });

  it('shows only the official demo controls and runs them', async () => {
    renderApp('/dev');
    expect(screen.getByRole('heading', { name: 'Demo director' })).toBeInTheDocument();
    // The older test controls are hidden.
    expect(screen.queryByRole('radio', { name: 'Offline' })).toBeNull();
    expect(screen.queryByRole('button', { name: /Nothing needs a reply/ })).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'Reset to the official demo' }));
    expect((api.dev.state() as { scenario: string }).scenario).toBe('official-demo');
    expect(formatTime(api.now())).toBe('2:50 PM');
    await userEvent.click(screen.getByRole('button', { name: 'Jump to dismissal (3:14 PM)' }));
    expect(formatTime(api.now())).toBe('3:14 PM');
    await userEvent.click(screen.getByRole('button', { name: 'Jump to 3:35 PM' }));
    expect(formatTime(api.now())).toBe('3:35 PM');
    await userEvent.click(screen.getByRole('button', { name: '+5 min' }));
    expect(formatTime(api.now())).toBe('3:40 PM');

    // No “not sure” update yet → the error is said in words.
    await userEvent.click(screen.getByRole('button', { name: 'Claire enters the school zone' }));
    expect(
      await screen.findByText(/No “not sure” late update for Oliver M\. yet/),
    ).toBeInTheDocument();
  });

  it('keeps the old controls behind ?tools=all', async () => {
    renderApp('/dev?tools=all');
    await userEvent.click(screen.getByRole('button', { name: /Nothing needs a reply/ }));
    expect((api.dev.state() as { scenario: string }).scenario).toBe('all-caught-up');
    await userEvent.click(screen.getByRole('radio', { name: 'Offline' }));
    expect(api.dev.settings().offline).toBe(true);
    api.dev.setOffline(false);
  });
});
