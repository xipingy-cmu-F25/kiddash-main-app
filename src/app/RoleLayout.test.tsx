import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { api } from '../api/client';
import { renderApp } from '../test/render';

describe('Role layouts', () => {
  beforeEach(() => {
    api.dev.reset('teacher-start');
    api.dev.setLatency(0);
  });

  it('teacher header: class switcher remembers the class; Demo badge links to /dev', async () => {
    renderApp('/teacher');
    expect(screen.getByRole('link', { name: 'Demo' })).toHaveAttribute('href', '/dev');
    const trigger = await screen.findByRole('button', { name: /Grade 2/ });
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole('menuitemradio', { name: 'Grade 1' }));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /Grade 1/ })).toBeInTheDocument(),
    );
    expect(sessionStorage.getItem('kiddash:teacher-class')).toBe('cls_g1');
  });

  it('teacher Sign out returns to the start page', async () => {
    const router = renderApp('/teacher/chat');
    await userEvent.click(await screen.findByRole('button', { name: /Grade 2/ }));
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
