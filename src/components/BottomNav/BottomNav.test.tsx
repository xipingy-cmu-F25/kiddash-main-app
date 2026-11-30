import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithRouter } from '../../test/render';
import { ParentNav, TeacherNav } from './BottomNav';

describe('TeacherNav / ParentNav', () => {
  it('teacher: named nav, fixed order Map · Pickup · Chat · Alerts, one aria-current', () => {
    renderWithRouter(<TeacherNav current="Pickup" />);
    const nav = screen.getByRole('navigation', { name: 'Teacher navigation' });
    const links = within(nav).getAllByRole('link');
    expect(links.map((l) => l.textContent)).toEqual(['Map', 'Pickup', 'Chat', 'Alerts']);
    expect(within(nav).getByRole('link', { current: 'page' })).toHaveTextContent('Pickup');
    expect(links[0]).toHaveAttribute('href', '/teacher/map');
  });

  it('parent: Pickup · Chat · My code', () => {
    renderWithRouter(<ParentNav current="My code" />);
    const nav = screen.getByRole('navigation', { name: 'Parent navigation' });
    expect(
      within(nav)
        .getAllByRole('link')
        .map((l) => l.textContent),
    ).toEqual(['Pickup', 'Chat', 'My code']);
    expect(within(nav).getByRole('link', { current: 'page' })).toHaveAttribute(
      'href',
      '/parent/pass',
    );
  });

  it('shows a count on other tabs, with words for screen readers', () => {
    renderWithRouter(
      <TeacherNav
        current="Map"
        badges={{
          Pickup: { count: 2, label: 'need attention' },
          Chat: { count: 0, label: 'unread' },
        }}
      />,
    );
    expect(screen.getByRole('link', { name: 'Pickup, 2 need attention' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Chat' })).toBeInTheDocument();
  });

  it('never repeats a count on the tab that is open', () => {
    renderWithRouter(
      <TeacherNav current="Pickup" badges={{ Pickup: { count: 2, label: 'need attention' } }} />,
    );
    expect(screen.getByRole('link', { current: 'page' })).toHaveAccessibleName('Pickup');
  });

  it('caps a large count at 9+', () => {
    renderWithRouter(
      <ParentNav current="Pickup" badges={{ Chat: { count: 14, label: 'unread' } }} />,
    );
    expect(screen.getByText('9+')).toBeInTheDocument();
  });
});
