import { useRef, useState, type PointerEvent } from 'react';

/** Distance (CSS px of pointer travel) that counts as a deliberate swipe. */
const THRESHOLD = 72;
const MAX_DRAG = 96;

/**
 * Horizontal swipe on one surface (GuardianMatch, LateCard). Right is always the positive
 * choice. Every swipe also needs buttons (design-system §10); this hook is only the gesture.
 */
export function useSwipe({
  onRight,
  onLeft,
  disabled,
}: {
  onRight: () => void;
  onLeft: () => void;
  disabled?: boolean;
}) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const [dx, setDx] = useState(0);
  const side: 'right' | 'left' | null = dx > 12 ? 'right' : dx < -12 ? 'left' : null;

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (disabled || event.button !== 0) return;
    start.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!start.current) return;
    setDx(Math.max(-MAX_DRAG, Math.min(MAX_DRAG, event.clientX - start.current.x)));
  };
  const onPointerEnd = (event: PointerEvent<HTMLElement>) => {
    const from = start.current;
    if (!from) return;
    start.current = null;
    setDx(0);
    const x = event.clientX - from.x;
    const y = event.clientY - from.y;
    if (event.type === 'pointercancel' || Math.abs(x) < THRESHOLD || Math.abs(x) < Math.abs(y))
      return;
    if (x > 0) onRight();
    else onLeft();
  };

  return {
    side,
    /** Spread on the element that moves with the finger. */
    surfaceProps: {
      style: dx ? { transform: `translateX(${dx}px)` } : undefined,
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
    },
  };
}
