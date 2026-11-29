import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ScrollScreen } from './AppShell';

describe('ScrollScreen', () => {
  it('keeps top and bottom outside the one focusable scrolling region', () => {
    render(
      <ScrollScreen
        label="Pickup history"
        top={<h1>12 picked up</h1>}
        bottom={<button>Scan</button>}
      >
        <p>row</p>
      </ScrollScreen>,
    );
    const region = screen.getByRole('region', { name: 'Pickup history' });
    expect(region).toHaveAttribute('tabindex', '0');
    expect(region).toHaveTextContent('row');
    expect(region).not.toHaveTextContent('12 picked up');
    expect(region).not.toHaveTextContent('Scan');
  });

  it('chat mode starts at the newest message', () => {
    render(
      <ScrollScreen label="Messages" stickToBottom contentKey={2}>
        <p>one</p>
        <p>two</p>
      </ScrollScreen>,
    );
    const region = screen.getByRole('region', { name: 'Messages' });
    expect(region.scrollTop).toBe(region.scrollHeight);
  });
});
