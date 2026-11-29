import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MenuButton } from './MenuButton';

describe('MenuButton', () => {
  it('opens a menu, marks the checked item, selects with Enter and returns focus', async () => {
    const pickG1 = vi.fn();
    const signOut = vi.fn();
    render(
      <MenuButton
        label="Class and account"
        trigger="Grade 2"
        items={[
          { key: 'g1', label: 'Grade 1', checked: false, onSelect: pickG1 },
          { key: 'g2', label: 'Grade 2', checked: true, onSelect: vi.fn() },
          { key: 'out', label: 'Sign out', separated: true, onSelect: signOut },
        ]}
      />,
    );
    const trigger = screen.getByRole('button', { name: /Grade 2/ });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    expect(screen.getByRole('menu', { name: 'Class and account' })).toBeInTheDocument();
    expect(screen.getByRole('menuitemradio', { name: 'Grade 2' })).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}{Enter}');
    expect(pickG1).toHaveBeenCalledOnce();
    expect(screen.queryByRole('menu')).toBeNull();
    expect(trigger).toHaveFocus();

    await userEvent.click(trigger);
    await userEvent.click(screen.getByRole('menuitem', { name: 'Sign out' }));
    expect(signOut).toHaveBeenCalledOnce();
  });

  it('Escape closes without selecting', async () => {
    const pick = vi.fn();
    render(
      <MenuButton
        label="Account"
        trigger="PARENT"
        items={[{ key: 'out', label: 'Sign out', onSelect: pick }]}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: /PARENT/ }));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).toBeNull();
    expect(pick).not.toHaveBeenCalled();
  });
});
