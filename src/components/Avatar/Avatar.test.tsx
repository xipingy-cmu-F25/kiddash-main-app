import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Avatar } from './Avatar';

describe('Avatar', () => {
  it('shows the photo when there is one, as a decorative image', () => {
    const { container } = render(<Avatar initials="JH" src="/portraits/justin.jpg" />);
    const img = container.querySelector('img');
    expect(img).toHaveAttribute('src', '/portraits/justin.jpg');
    expect(img).toHaveAttribute('alt', '');
  });

  it('falls back to initials when there is no photo', () => {
    const { container } = render(<Avatar initials="EL" src={null} />);
    expect(container.querySelector('img')).toBeNull();
    expect(container).toHaveTextContent('EL');
  });

  it('falls back to initials when the picture fails to load', () => {
    const { container } = render(<Avatar initials="AW" src="/portraits/stu_ava.jpg" />);
    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    fireEvent.error(img as Element);
    expect(container.querySelector('img')).toBeNull();
    expect(container).toHaveTextContent('AW');
  });
});
