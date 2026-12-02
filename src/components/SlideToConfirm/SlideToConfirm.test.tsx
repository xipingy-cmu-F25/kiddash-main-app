import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SlideToConfirm } from './SlideToConfirm';

describe('SlideToConfirm', () => {
  it('taps never confirm; a tap shows how to slide', async () => {
    const onConfirm = vi.fn();
    render(
      <SlideToConfirm
        title="I’m at school"
        subtitle="Slide to tell Ms. Chen"
        onConfirm={onConfirm}
      />,
    );
    const control = screen.getByRole('slider', { name: 'I’m at school' });
    expect(control).toHaveTextContent('Slide to tell Ms. Chen');
    fireEvent.pointerDown(control, { button: 0, clientX: 10 });
    fireEvent.pointerUp(control, { button: 0, clientX: 10 });
    expect(control).toHaveTextContent('Slide the circle all the way to the right');
    await userEvent.dblClick(control);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('works from the keyboard as a slider: Enter only hints, reaching the end confirms', async () => {
    const onConfirm = vi.fn();
    render(<SlideToConfirm title="I’m at school" onConfirm={onConfirm} />);
    screen.getByRole('slider', { name: 'I’m at school' }).focus();
    await userEvent.keyboard('{Enter}{Enter}');
    expect(onConfirm).not.toHaveBeenCalled();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}');
    expect(onConfirm).not.toHaveBeenCalled();
    await userEvent.keyboard('{ArrowRight}');
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await userEvent.keyboard('{End}');
    expect(onConfirm).toHaveBeenCalledTimes(2);
  });

  it('is blocked while loading', async () => {
    const onConfirm = vi.fn();
    render(<SlideToConfirm title="I’m at school" loading onConfirm={onConfirm} />);
    const control = screen.getByRole('slider', { name: 'I’m at school' });
    expect(control).toHaveAttribute('aria-disabled', 'true');
    control.focus();
    await userEvent.keyboard('{End}');
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
