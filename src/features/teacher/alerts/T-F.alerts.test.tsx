import { act, screen, waitFor, within } from '@testing-library/react';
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

  it('the Alerts tab shows a dot only for activity the teacher hasn’t seen', async () => {
    const alertsTab = () =>
      within(screen.getByRole('navigation', { name: 'Teacher navigation' })).getByRole('link', {
        name: /Alerts/,
      });
    renderApp('/teacher/map');
    // Justin needs attention and the teacher hasn't opened Alerts yet.
    await waitFor(() => expect(alertsTab()).toHaveTextContent('Alerts, unread'));
    await userEvent.click(alertsTab());
    await screen.findByRole('list', { name: 'Needs attention' });
    expect(alertsTab()).toHaveTextContent(/^Alerts$/);
    // Seen: the dot stays off after leaving Alerts…
    await userEvent.click(
      within(screen.getByRole('navigation', { name: 'Teacher navigation' })).getByRole('link', {
        name: /Map/,
      }),
    );
    expect(alertsTab()).toHaveTextContent(/^Alerts$/);
    // …until something new happens.
    act(() => {
      api.dev.advanceClock(1);
      api.dev.simulateApproach('stu_noah', 4);
    });
    await waitFor(() => expect(alertsTab()).toHaveTextContent('Alerts, unread'));
  });

  it('no dot when there is nothing on the Alerts tab', async () => {
    api.dev.reset('all-caught-up');
    api.dev.setLatency(0);
    renderApp('/teacher/map');
    await screen.findByRole('navigation', { name: 'Teacher navigation' });
    await act(async () => {
      await api.teacher.getAlerts();
    });
    const tab = within(screen.getByRole('navigation', { name: 'Teacher navigation' })).getByRole(
      'link',
      { name: /Alerts/ },
    );
    expect(tab).toHaveTextContent(/^Alerts$/);
  });
});
