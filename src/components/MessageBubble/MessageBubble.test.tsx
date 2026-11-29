import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MessageBubble } from './MessageBubble';

describe('MessageBubble', () => {
  it('shows sender · time and the text', () => {
    render(
      <MessageBubble sender="David Han" time="3:12 PM">
        <p>I’m at the North gate.</p>
      </MessageBubble>,
    );
    expect(screen.getByRole('article', { name: 'David Han · 3:12 PM' })).toHaveTextContent(
      'I’m at the North gate.',
    );
  });

  it('failed: says “Not sent” in an alert and offers a retry', async () => {
    const onRetry = vi.fn();
    render(
      <MessageBubble sender="David Han" time="3:14 PM" outgoing failed onRetry={onRetry}>
        <p>I’ll be 20 minutes late today.</p>
      </MessageBubble>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Not sent');
    await userEvent.click(screen.getByRole('button', { name: 'Try sending again' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
