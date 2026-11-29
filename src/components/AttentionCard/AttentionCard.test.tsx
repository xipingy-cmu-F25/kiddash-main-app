import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AttentionCard } from './AttentionCard';

describe('AttentionCard', () => {
  it('is one button with name, status, full quote and the “Reply →” cue', async () => {
    const onOpen = vi.fn();
    render(
      <AttentionCard
        kind="arrived"
        name="Justin H."
        initials="JH"
        status="Dad arrived · Just now"
        quote="I’m at the North gate."
        onOpen={onOpen}
      />,
    );
    const card = screen.getByRole('button');
    expect(card).toHaveTextContent('Justin H.');
    expect(card).toHaveTextContent('Dad arrived · Just now');
    expect(card).toHaveTextContent('“I’m at the North gate.”');
    expect(card).toHaveTextContent('Reply →');
    await userEvent.click(card);
    expect(onOpen).toHaveBeenCalledOnce();
  });
});
