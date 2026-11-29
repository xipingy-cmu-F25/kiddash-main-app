import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { SegmentedControl } from './SegmentedControl';

function Harness() {
  const [value, setValue] = useState<'teacher' | 'parent'>('teacher');
  return (
    <SegmentedControl
      label="Sign in as"
      value={value}
      onChange={setValue}
      options={[
        { value: 'teacher', label: 'Teacher' },
        { value: 'parent', label: 'Parent' },
      ]}
    />
  );
}

describe('SegmentedControl', () => {
  it('is a radio group; click and arrow keys change the selection', async () => {
    render(<Harness />);
    expect(screen.getByRole('radiogroup', { name: 'Sign in as' })).toBeInTheDocument();
    const teacher = screen.getByRole('radio', { name: 'Teacher' });
    const parent = screen.getByRole('radio', { name: 'Parent' });
    expect(teacher).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(parent);
    expect(parent).toHaveAttribute('aria-checked', 'true');
    await userEvent.keyboard('{ArrowLeft}');
    expect(teacher).toHaveAttribute('aria-checked', 'true');
    expect(teacher).toHaveFocus();
  });
});
