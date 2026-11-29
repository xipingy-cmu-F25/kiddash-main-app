import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { api } from '../../../api/client';
import { renderApp } from '../../../test/render';

describe('P-E · History and receipt', () => {
  beforeEach(() => {
    api.dev.setLatency(0);
  });

  it('P23 is empty today before pickup but lists earlier handoffs', async () => {
    api.dev.reset('parent-start');
    api.dev.setLatency(0);
    renderApp('/parent/history');
    expect(await screen.findByText(/No pickup has been recorded today/)).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Earlier' })).toBeInTheDocument();
  });

  it('P23 → P24: today’s handoff opens its receipt', async () => {
    api.dev.reset('justin-picked-up');
    api.dev.setLatency(0);
    renderApp('/parent/history');
    const today = await screen.findByRole('list', { name: 'Today' });
    await userEvent.click(today.querySelector('a') as HTMLAnchorElement);
    expect(await screen.findByRole('heading', { name: 'Safely together.' })).toBeInTheDocument();
    expect(screen.getByText('Approved pickup pass + teacher check')).toBeInTheDocument();
    expect(screen.getByText('Location sharing ended with this pickup.')).toBeInTheDocument();
  });

  it('an unknown receipt says so and links back', async () => {
    api.dev.reset('parent-start');
    api.dev.setLatency(0);
    renderApp('/parent/history/nope');
    expect(await screen.findByText('We couldn’t find that')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to pickup history' })).toBeInTheDocument();
  });
});
