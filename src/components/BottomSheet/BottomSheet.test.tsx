import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BottomSheet } from './BottomSheet';

describe('BottomSheet', () => {
  it('opens as a labelled dialog and closes with the × button', async () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <BottomSheet
        open
        title="Justin’s dad is about 2 min away"
        closeLabel="Close"
        onClose={onClose}
      >
        <p>Your reply goes straight to David.</p>
      </BottomSheet>,
    );
    const dialog = screen.getByRole('dialog', { name: 'Justin’s dad is about 2 min away' });
    expect(dialog).toHaveAttribute('open');
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledOnce();

    rerender(
      <BottomSheet open={false} title="Justin’s dad is about 2 min away" onClose={onClose}>
        <p>Your reply goes straight to David.</p>
      </BottomSheet>,
    );
    expect(screen.queryByText('Your reply goes straight to David.')).toBeNull();
  });
});
