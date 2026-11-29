import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ParentNav, TeacherNav } from './BottomNav';

describe('TeacherNav', () => {
  it('is a named landmark with the destinations in the fixed order', () => {
    render(
      <MemoryRouter>
        <TeacherNav current="Pickup" />
      </MemoryRouter>,
    );
    const nav = screen.getByRole('navigation', { name: 'Teacher navigation' });
    expect(
      within(nav)
        .getAllByRole('link')
        .map((a) => a.textContent),
    ).toEqual(['Map', 'Pickup', 'Chat', 'Alerts']);
  });

  it('marks exactly one destination as the current page', () => {
    render(
      <MemoryRouter>
        <TeacherNav current="Chat" />
      </MemoryRouter>,
    );
    const current = screen
      .getAllByRole('link')
      .filter((a) => a.getAttribute('aria-current') === 'page');
    expect(current.map((a) => a.textContent)).toEqual(['Chat']);
  });
});

describe('ParentNav', () => {
  it('lists Pickup, Chat, My code and links My code to the pass route', () => {
    render(
      <MemoryRouter>
        <ParentNav current="Pickup" />
      </MemoryRouter>,
    );
    const nav = screen.getByRole('navigation', { name: 'Parent navigation' });
    expect(
      within(nav)
        .getAllByRole('link')
        .map((a) => a.textContent),
    ).toEqual(['Pickup', 'Chat', 'My code']);
    expect(screen.getByRole('link', { name: 'My code' })).toHaveAttribute('href', '/parent/pass');
  });
});
