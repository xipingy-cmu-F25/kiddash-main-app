import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Input } from '../Input/Input';
import { Field } from './Field';

describe('Field', () => {
  it('labels the control and describes it with the help text', () => {
    render(
      <Field label="Pickup pass code" help="Printed under the QR.">
        {(p) => <Input {...p} />}
      </Field>,
    );
    const input = screen.getByLabelText('Pickup pass code');
    expect(input).toHaveAccessibleDescription('Printed under the QR.');
    expect(input).not.toHaveAttribute('aria-invalid');
  });

  it('marks the control invalid and describes it with the error', () => {
    render(
      <Field label="Your reply" help="Optional" error="Write a reply before sending.">
        {(p) => <Input {...p} />}
      </Field>,
    );
    const input = screen.getByLabelText('Your reply');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Write a reply before sending.');
  });
});
