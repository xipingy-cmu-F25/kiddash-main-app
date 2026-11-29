import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('is a button with its label as the accessible name', () => {
    render(<Button variant="primary">Confirm handoff</Button>);
    expect(screen.getByRole('button', { name: 'Confirm handoff' })).toHaveAttribute(
      'type',
      'button',
    );
  });

  it('calls onClick when pressed', async () => {
    const onClick = vi.fn();
    render(
      <Button variant="scan" onClick={onClick}>
        Scan pickup code
      </Button>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Scan pickup code' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('blocks duplicate submissions while loading and says so', async () => {
    const onClick = vi.fn();
    render(
      <Button variant="primary" loading loadingLabel="Saving…" onClick={onClick}>
        Confirm handoff
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Saving…' });
    expect(button).toHaveAttribute('aria-busy', 'true');
    await userEvent.click(button, { pointerEventsCheck: 0 });
    expect(onClick).not.toHaveBeenCalled();
  });

  it('cannot be activated when disabled', async () => {
    const onClick = vi.fn();
    render(
      <Button variant="primary" disabled onClick={onClick}>
        Confirm handoff
      </Button>,
    );
    await userEvent.click(screen.getByRole('button'), { pointerEventsCheck: 0 });
    expect(onClick).not.toHaveBeenCalled();
  });
});
