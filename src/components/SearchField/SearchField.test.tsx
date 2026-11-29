import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { SearchField } from './SearchField';

function Harness() {
  const [value, setValue] = useState('');
  return <SearchField label="Find a student" hideLabel value={value} onChange={setValue} />;
}

describe('SearchField', () => {
  it('has a label even when hidden, and a clear button once filled', async () => {
    render(<Harness />);
    const input = screen.getByRole('searchbox', { name: 'Find a student' });
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
    await userEvent.type(input, 'Jus');
    expect(input).toHaveValue('Jus');
    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
  });
});
