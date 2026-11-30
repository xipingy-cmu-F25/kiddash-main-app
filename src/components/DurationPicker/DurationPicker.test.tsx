import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { DurationPicker } from './DurationPicker';

function Harness({ start = 10 }: { start?: number }) {
  const [value, setValue] = useState(start);
  return (
    <>
      <DurationPicker label="How much more time?" value={value} onChange={setValue} />
      <output>{value}</output>
    </>
  );
}

describe('DurationPicker', () => {
  it('shows hours and minutes as two labelled spinbuttons', () => {
    render(<Harness start={70} />);
    expect(screen.getByRole('group', { name: 'How much more time?' })).toBeInTheDocument();
    const hours = screen.getByRole('spinbutton', { name: 'Hours' });
    const minutes = screen.getByRole('spinbutton', { name: 'Minutes' });
    expect(hours).toHaveAttribute('aria-valuenow', '1');
    expect(hours).toHaveAttribute('aria-valuetext', '1 hour');
    expect(minutes).toHaveAttribute('aria-valuenow', '10');
    expect(minutes).toHaveAttribute('aria-valuetext', '10 minutes');
  });

  it('changes with the arrow keys, Page Up/Down, Home and End, and stops at the ends', async () => {
    render(<Harness />);
    const minutes = screen.getByRole('spinbutton', { name: 'Minutes' });
    minutes.focus();
    await userEvent.keyboard('{ArrowUp}');
    expect(screen.getByRole('status')).toHaveTextContent('11');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    expect(screen.getByRole('status')).toHaveTextContent('9');
    await userEvent.keyboard('{PageUp}');
    expect(screen.getByRole('status')).toHaveTextContent('14');
    await userEvent.keyboard('{End}{ArrowUp}');
    expect(screen.getByRole('status')).toHaveTextContent('59');
    await userEvent.keyboard('{Home}{ArrowDown}');
    expect(screen.getByRole('status')).toHaveTextContent('0');

    screen.getByRole('spinbutton', { name: 'Hours' }).focus();
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    expect(screen.getByRole('status')).toHaveTextContent('120');
  });

  it('disabled wheels stay in place but do not change', async () => {
    render(<DurationPicker label="How much later?" value={20} onChange={() => {}} disabled />);
    const minutes = screen.getByRole('spinbutton', { name: 'Minutes' });
    expect(minutes).toHaveAttribute('aria-disabled', 'true');
    expect(minutes).toHaveAttribute('tabindex', '-1');
    expect(minutes).toHaveAttribute('aria-valuenow', '20');
  });

  it('tapping a row selects it', async () => {
    render(<Harness />);
    const minutes = screen.getByRole('spinbutton', { name: 'Minutes' });
    const row = minutes.querySelector('[data-index="25"]');
    await userEvent.click(row as Element);
    expect(screen.getByRole('status')).toHaveTextContent('25');
  });
});
