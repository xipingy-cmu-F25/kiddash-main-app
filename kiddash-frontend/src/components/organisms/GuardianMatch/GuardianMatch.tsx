import { useRef, useState, type PointerEvent } from 'react';
import { Button, Chip, Icon } from '@/components/atoms';
import { IdentityPair, type Person } from '@/components/molecules';
import { cx } from '@/utils/cx';
import './GuardianMatch.css';

export interface GuardianMatchProps {
  student: Person;
  guardian: Person;
  /** matched = identity checked. It enables a separate handoff confirmation; it does not record pickup. */
  matched?: boolean;
  onMatch: () => void;
  onMismatch: () => void;
  busy?: boolean;
}

const THRESHOLD = 64;

/**
 * Compare the pass with the people at the gate.
 * Swipe right = Match, swipe left = Check. The buttons below do the same for keyboard and tap.
 */
export function GuardianMatch({ student, guardian, matched = false, onMatch, onMismatch, busy }: GuardianMatchProps) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const [dx, setDx] = useState(0);
  const side = matched ? 'matched' : dx > 8 ? 'right' : dx < -8 ? 'left' : null;
  const swipeable = !matched && !busy;

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (!swipeable || e.button !== 0) return;
    start.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => { if (start.current) setDx(Math.max(-80, Math.min(80, e.clientX - start.current.x))); };
  const end = (e: PointerEvent) => {
    if (!start.current) return;
    const x = e.clientX - start.current.x;
    const y = e.clientY - start.current.y;
    start.current = null;
    setDx(0);
    if (e.type !== 'pointercancel' && Math.abs(x) >= THRESHOLD && Math.abs(x) > Math.abs(y)) (x > 0 ? onMatch : onMismatch)();
  };

  return (
    <div className="kd-stack tight">
      <div className={cx('kd-pair', side)}>
        {side === 'right' && <span className="pair-action"><Icon name="check" /><b>Match</b></span>}
        {side === 'left' && <span className="pair-action"><Icon name="close" /><b>Check</b></span>}
        <div className="pair-surface" style={dx ? { transform: `translateX(${dx}px)` } : undefined} onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={end}>
          <Chip tone={matched ? 'success' : 'neutral'}>{matched ? 'Identity checked' : 'Pickup pass verified'}</Chip>
          <IdentityPair student={student} guardian={guardian} />
          <small>{matched ? 'Ready for a separate handoff confirmation.' : 'Compare this pair with the people at the gate.'}</small>
        </div>
      </div>
      {!matched && (
        <div className="kd-row">
          <Button variant="outline" size="compact" fullWidth onClick={onMismatch} disabled={busy}>Doesn’t match</Button>
          <Button variant="secondary" size="compact" fullWidth onClick={onMatch} loading={busy}>Matches</Button>
        </div>
      )}
    </div>
  );
}
