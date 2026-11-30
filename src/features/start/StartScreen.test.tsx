import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderApp } from '../../test/render';

describe('Start page (product-spec §3.1)', () => {
  it('teacher variation by default, continues to /teacher', async () => {
    const router = renderApp('/');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Sign in as a teacher' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Grade 2 · Kiddash Demo School')).toBeInTheDocument();
    expect(screen.queryByLabelText(/password/i)).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Continue as Ms. Chen' }));
    expect(router.state.location.pathname).toBe('/teacher');
  });

  it('parent variation, remembered for the next visit', async () => {
    const router = renderApp('/');
    await userEvent.click(screen.getByRole('radio', { name: 'Parent' }));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Sign in as a parent' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Dad of Justin H. · Grade 2')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Continue as David Han' }));
    expect(router.state.location.pathname).toBe('/parent');
    expect(sessionStorage.getItem('kiddash:last-role')).toBe('parent');
  });

  it('shows the footnote and a Demo controls link', () => {
    renderApp('/');
    expect(screen.getByText(/Demo accounts · fictional data/)).toBeInTheDocument();
    // The portraits' licence asks for a visible credit link.
    expect(screen.getByRole('link', { name: 'Photos by Generated.Photos' })).toHaveAttribute(
      'href',
      'https://generated.photos',
    );
    expect(screen.getByRole('link', { name: 'Demo controls' })).toHaveAttribute('href', '/dev');
  });
});
