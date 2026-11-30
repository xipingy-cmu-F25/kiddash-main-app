import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Chip } from '../Chip/Chip';
import { Notice } from '../Notice/Notice';
import { Skeleton } from './Skeleton';

describe('Skeleton, Chip, Notice', () => {
  it('skeleton announces loading and is busy', () => {
    render(<Skeleton shapes={['tile', 'tile', 'tile']} label="Loading counts" />);
    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('aria-busy', 'true');
    expect(status).toHaveTextContent('Loading counts');
  });

  it('chip is plain text, not a control', () => {
    render(<Chip tone="warning">Pass expired</Chip>);
    expect(screen.getByText('Pass expired').tagName).toBe('SPAN');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('notice can be an alert with a title and body', () => {
    render(
      <Notice tone="warning" role="alert" title="Pass expired">
        <p>Ask the parent to refresh their pickup code.</p>
      </Notice>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Pass expired');
  });
});
