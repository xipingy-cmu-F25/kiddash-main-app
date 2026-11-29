import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CountTiles } from './CountTile';

describe('CountTiles', () => {
  it('shows API counts as toggle buttons with aria-pressed', async () => {
    const onSelect = vi.fn();
    render(
      <CountTiles
        counts={{ attention: 2, pickedUp: 12, remaining: 8 }}
        selected="attention"
        onSelect={onSelect}
      />,
    );
    expect(screen.getByRole('group', { name: 'Pickup counts' })).toBeInTheDocument();
    const attention = screen.getByRole('button', { name: '2 Attention' });
    expect(attention).toHaveAttribute('aria-pressed', 'true');
    const remaining = screen.getByRole('button', { name: '8 Remaining' });
    expect(remaining).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: '12 Picked up' })).toBeInTheDocument();
    await userEvent.click(remaining);
    expect(onSelect).toHaveBeenCalledWith('remaining');
  });
});
