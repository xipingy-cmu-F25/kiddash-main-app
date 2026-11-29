import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { GuardianMatch } from './GuardianMatch';

const student = { name: 'Justin H.', initials: 'JH', detail: 'Grade 2' };
const guardian = { name: 'David Han', initials: 'DH', detail: 'Dad · Authorized' };

describe('GuardianMatch', () => {
  it('shows the child and the approved guardian together', () => {
    render(
      <GuardianMatch
        student={student}
        guardian={guardian}
        onMatch={() => {}}
        onMismatch={() => {}}
      />,
    );
    expect(screen.getByText('Justin H.')).toBeInTheDocument();
    expect(screen.getByText('David Han')).toBeInTheDocument();
  });

  it('offers tap alternatives to both swipes', async () => {
    const onMatch = vi.fn();
    const onMismatch = vi.fn();
    render(
      <GuardianMatch
        student={student}
        guardian={guardian}
        onMatch={onMatch}
        onMismatch={onMismatch}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Matches →' }));
    await userEvent.click(screen.getByRole('button', { name: '← Doesn’t match' }));
    expect(onMatch).toHaveBeenCalledTimes(1);
    expect(onMismatch).toHaveBeenCalledTimes(1);
  });

  it('has no choice buttons once matched: the handoff is confirmed elsewhere', () => {
    render(
      <GuardianMatch
        student={student}
        guardian={guardian}
        matched
        onMatch={() => {}}
        onMismatch={() => {}}
      />,
    );
    expect(screen.getByText('Identity checked')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
