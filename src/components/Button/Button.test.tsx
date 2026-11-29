import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('is a button with its visible label and calls onClick', async () => {
    const onClick = vi.fn();
    render(
      <Button variant="scan" icon="scan" onClick={onClick}>
        Scan pickup code
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Scan pickup code' });
    expect(button).toHaveAttribute('type', 'button');
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('loading: shows the loading label, sets aria-busy and blocks repeat clicks', async () => {
    const onClick = vi.fn();
    render(
      <Button variant="primary" loading loadingLabel="Checking…" onClick={onClick}>
        Confirm handoff
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Checking…' });
    expect(button).toHaveAttribute('aria-busy', 'true');
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('disabled: not clickable', async () => {
    const onClick = vi.fn();
    render(
      <Button variant="primary" disabled onClick={onClick}>
        Confirm handoff
      </Button>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Confirm handoff' }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('applies a class per variant', () => {
    const { rerender } = render(<Button variant="scan">A</Button>);
    const scanClass = screen.getByRole('button').className;
    rerender(<Button variant="primary">A</Button>);
    expect(screen.getByRole('button').className).not.toBe(scanClass);
  });
});
