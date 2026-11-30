import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SlideToConfirm } from './SlideToConfirm';

describe('SlideToConfirm', () => {
  it('one tap only arms it; the second tap confirms', async () => {
    const onConfirm = vi.fn();
    render(
      <SlideToConfirm
        title="I’m at school"
        subtitle="Slide to tell Ms. Chen"
        onConfirm={onConfirm}
      />,
    );
    const control = screen.getByRole('button', { name: /I’m at school/ });
    expect(control).toHaveTextContent('Slide to tell Ms. Chen');
    await userEvent.click(control);
    expect(onConfirm).not.toHaveBeenCalled();
    expect(control).toHaveTextContent('Tap again to confirm');
    await userEvent.click(control);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(control).toHaveTextContent('Slide to tell Ms. Chen');
  });

  it('works from the keyboard with Enter twice', async () => {
    const onConfirm = vi.fn();
    render(<SlideToConfirm title="I’m at school" onConfirm={onConfirm} />);
    screen.getByRole('button', { name: /I’m at school/ }).focus();
    await userEvent.keyboard('{Enter}');
    expect(onConfirm).not.toHaveBeenCalled();
    await userEvent.keyboard('{Enter}');
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('is blocked while loading', async () => {
    const onConfirm = vi.fn();
    render(<SlideToConfirm title="I’m at school" loading onConfirm={onConfirm} />);
    const control = screen.getByRole('button', { name: /I’m at school/ });
    expect(control).toBeDisabled();
    await userEvent.dblClick(control);
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
