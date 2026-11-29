import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { api } from '../../../api/client';
import { renderApp } from '../../../test/render';

describe('T-F · Alerts', () => {
  beforeEach(() => {
    api.dev.reset('teacher-start');
    api.dev.setLatency(0);
  });

  it('shows open attention items and logs activity', async () => {
    renderApp('/teacher/alerts');
    const open = await screen.findByRole('list', { name: 'Needs attention' });
    expect(within(open).getByText('Justin H.')).toBeInTheDocument();
    expect(screen.getByText('No activity yet today.')).toBeInTheDocument();
    await userEvent.click(within(open).getByRole('button', { name: /Justin H\./ }));
    await userEvent.click(screen.getByRole('button', { name: 'Ready →' }));
    expect(await screen.findByText('Getting Justin ready')).toBeInTheDocument();
  });
});
