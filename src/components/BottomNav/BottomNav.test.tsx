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
});
