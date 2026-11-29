import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { api } from '../../api/client';
import { renderApp } from '../../test/render';

describe('/dev demo controls', () => {
  beforeEach(() => {
    api.dev.reset('teacher-start');
  });

  it('resets scenarios', async () => {
    renderApp('/dev');
    const scenario = screen.getByRole('button', { name: /All caught up|Nothing needs a reply/ });
    await userEvent.click(scenario);
    expect((api.dev.state() as { scenario: string }).scenario).toBe('all-caught-up');
    expect(scenario).toHaveAttribute('aria-pressed', 'true');
  });

  it('toggles offline and location, and reports errors in words', async () => {
    renderApp('/dev');
    await userEvent.click(screen.getByRole('radio', { name: 'Offline' }));
    expect(api.dev.settings().offline).toBe(true);
    await userEvent.click(screen.getByRole('radio', { name: 'Location denied' }));
    expect(api.dev.settings().locationPermission).toBe('denied');

    api.dev.reset('justin-picked-up'); // no active trip → simulateApproach fails
    await userEvent.click(screen.getByRole('button', { name: 'Parent about 2 min away' }));
    expect(await screen.findByText(/No active trip/)).toBeInTheDocument();
  });
});
