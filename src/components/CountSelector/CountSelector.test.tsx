import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CountSelector } from './CountSelector';

const counts = { attention: 2, pickedUp: 12, remaining: 8 };

describe('CountSelector', () => {
  it('shows each count with its label, never colour alone', () => {
    render(<CountSelector counts={counts} selected="attention" onSelect={() => {}} />);
    expect(screen.getByRole('button', { name: '2 Attention' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '12 Picked up' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '8 Remaining' })).toBeInTheDocument();
  });

  it('marks only the selected tile as pressed', () => {
    render(<CountSelector counts={counts} selected="attention" onSelect={() => {}} />);
    expect(screen.getByRole('button', { name: '2 Attention' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: '8 Remaining' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('reports which tile was chosen', async () => {
    const onSelect = vi.fn();
    render(<CountSelector counts={counts} selected="attention" onSelect={onSelect} />);
    await userEvent.click(screen.getByRole('button', { name: '8 Remaining' }));
    expect(onSelect).toHaveBeenCalledWith('remaining');
  });
});
