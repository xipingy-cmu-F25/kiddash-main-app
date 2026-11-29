import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Composer } from './Composer';

function Harness({ onSend }: { onSend: (text: string) => void }) {
  const [value, setValue] = useState('');
  return <Composer label="Message to Ms. Chen" value={value} onChange={setValue} onSend={onSend} />;
}

describe('Composer', () => {
  it('Send is disabled until there is text, then sends the trimmed text', async () => {
    const onSend = vi.fn();
    render(<Harness onSend={onSend} />);
    const send = screen.getByRole('button', { name: 'Send' });
    expect(send).toBeDisabled();
    await userEvent.type(
      screen.getByRole('textbox', { name: 'Message to Ms. Chen' }),
      '  On my way  ',
    );
    expect(send).toBeEnabled();
    await userEvent.click(send);
    expect(onSend).toHaveBeenCalledWith('On my way');
  });

  it('is one line; Enter sends', async () => {
    const onSend = vi.fn();
    render(<Harness onSend={onSend} />);
    const box = screen.getByRole('textbox', { name: 'Message to Ms. Chen' });
    expect(box.tagName).toBe('INPUT');
    expect(box).toHaveAttribute('enterkeyhint', 'send');
    await userEvent.type(box, 'Hi{Enter}');
    expect(onSend).toHaveBeenCalledWith('Hi');
  });
});
