import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Scanner } from './Scanner';
import { toCameraProblem } from './useQrCamera';

describe('Scanner', () => {
  it('reports “unavailable” when the browser has no camera API (→ E02)', async () => {
    const onCameraStatus = vi.fn();
    render(<Scanner active onRead={vi.fn()} onCameraStatus={onCameraStatus} />);
    expect(screen.getByText('Align the pickup code here')).toBeInTheDocument();
    await waitFor(() => expect(onCameraStatus).toHaveBeenLastCalledWith('unavailable'));
  });

  it('stays off while inactive', () => {
    const onCameraStatus = vi.fn();
    render(<Scanner active={false} onRead={vi.fn()} onCameraStatus={onCameraStatus} />);
    expect(onCameraStatus).toHaveBeenLastCalledWith('stopped');
    expect(screen.queryByText('Camera on')).toBeNull();
  });

  it('maps permission errors to “blocked” and others to “unavailable”', () => {
    expect(toCameraProblem(new DOMException('no', 'NotAllowedError'))).toBe('blocked');
    expect(toCameraProblem(new DOMException('no', 'NotFoundError'))).toBe('unavailable');
    expect(toCameraProblem('Camera not found.')).toBe('unavailable');
  });
});
