import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { api } from '../api/client';
import { renderApp } from '../test/render';

describe('Role layouts', () => {
  beforeEach(() => {
    api.dev.reset('teacher-start');
    api.dev.setLatency(0);
  });

  it('teacher header: no class switcher; Demo badge links to /dev', async () => {
    renderApp('/teacher');
    expect(screen.getByRole('link', { name: 'Demo' })).toHaveAttribute('href', '/dev');
    expect(screen.getByRole('button', { name: /TEACHER/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Grade/ })).toBeNull();
  });

  it('teacher Sign out returns to the start page', async () => {
    const router = renderApp('/teacher/chat');
    await userEvent.click(screen.getByRole('button', { name: /TEACHER/ }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Sign out' }));
    expect(router.state.location.pathname).toBe('/');
  });

  it('parent Sign out returns to the start page', async () => {
    const router = renderApp('/parent/pass');
    await userEvent.click(screen.getByRole('button', { name: /PARENT/ }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Sign out' }));
    expect(router.state.location.pathname).toBe('/');
  });

  it('focused flow hides the nav and Close goes back to the role home', async () => {
    const router = renderApp('/teacher/scan');
    expect(screen.queryByRole('navigation')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(router.state.location.pathname).toBe('/teacher');
  });
});
