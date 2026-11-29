import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { GuardianMatch } from './GuardianMatch';

const JUSTIN = { name: 'Justin H.', initials: 'JH', detail: 'Grade 2' };
const DAVID = { name: 'David Han', initials: 'DH', detail: 'Dad · Authorized' };

const setup = () => {
  const onMatch = vi.fn();
  const onMismatch = vi.fn();
  render(
    <GuardianMatch student={JUSTIN} guardian={DAVID} onMatch={onMatch} onMismatch={onMismatch} />,
  );
  return { onMatch, onMismatch, surface: screen.getByTestId('guardian-match-surface') };
};

const swipe = (el: HTMLElement, dx: number, dy = 0) => {
  fireEvent.pointerDown(el, { button: 0, clientX: 100, clientY: 100, pointerId: 1 });
  fireEvent.pointerMove(el, { clientX: 100 + dx, clientY: 100 + dy, pointerId: 1 });
  fireEvent.pointerUp(el, { clientX: 100 + dx, clientY: 100 + dy, pointerId: 1 });
};

describe('GuardianMatch', () => {
  it('shows child and guardian together with both buttons', async () => {
    const { onMatch, onMismatch } = setup();
    expect(screen.getByText('Justin H.')).toBeInTheDocument();
    expect(screen.getByText('David Han')).toBeInTheDocument();
    expect(screen.getByText('Swipe the pair, or tap a choice.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Matches →' }));
    await userEvent.click(screen.getByRole('button', { name: '← Doesn’t match' }));
    expect(onMatch).toHaveBeenCalledTimes(1);
    expect(onMismatch).toHaveBeenCalledTimes(1);
  });

  it('swipe right = match, swipe left = check; short or vertical drags do nothing', () => {
    const { onMatch, onMismatch, surface } = setup();
    swipe(surface, 30);
    swipe(surface, 90, 200);
    expect(onMatch).not.toHaveBeenCalled();
    swipe(surface, 90);
    expect(onMatch).toHaveBeenCalledTimes(1);
    swipe(surface, -90);
    expect(onMismatch).toHaveBeenCalledTimes(1);
  });

  it('shows the Match / Check cue while dragging (not colour alone)', () => {
    const { surface } = setup();
    fireEvent.pointerDown(surface, { button: 0, clientX: 100, clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(surface, { clientX: 160, clientY: 100, pointerId: 1 });
    expect(screen.getByText('✓ Match')).toBeInTheDocument();
    fireEvent.pointerMove(surface, { clientX: 40, clientY: 100, pointerId: 1 });
    expect(screen.getByText('× Check')).toBeInTheDocument();
  });
});
