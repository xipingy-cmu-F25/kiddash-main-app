import { useRef, useState, type PointerEvent } from 'react';
import { Button } from '../Button/Button';
import { Chip } from '../Chip/Chip';
import { cx } from '../cx';
import { IdentityPair, type PersonSummary } from '../IdentityPair/IdentityPair';
import styles from './GuardianMatch.module.css';

export interface GuardianMatchProps {
  student: PersonSummary;
  guardian: PersonSummary;
  /** Swipe right or “Matches →”. Moves on to T06; it never records a pickup. */
  onMatch: () => void;
  /** Swipe left or “← Doesn’t match”. Goes to T08. */
  onMismatch: () => void;
  busy?: boolean;
}

/** Distance (CSS px of pointer travel) that counts as a deliberate swipe. */
const THRESHOLD = 72;
const MAX_DRAG = 96;

/**
 * T05a / T05b / T05c · compare the pass with the people at the gate.
 * Swipe right = Match (sage), swipe left = Check (clay). The two buttons do the same for
 * tap and keyboard (design-system §10: every swipe has a button).
 */
export function GuardianMatch({
  student,
  guardian,
  onMatch,
  onMismatch,
  busy,
}: GuardianMatchProps) {
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const [dx, setDx] = useState(0);
  const side = dx > 12 ? 'right' : dx < -12 ? 'left' : null;

  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (busy || event.button !== 0) return;
    start.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (!start.current) return;
    setDx(Math.max(-MAX_DRAG, Math.min(MAX_DRAG, event.clientX - start.current.x)));
  };
  const end = (event: PointerEvent<HTMLDivElement>) => {
    const from = start.current;
    if (!from) return;
    start.current = null;
    setDx(0);
    const x = event.clientX - from.x;
    const y = event.clientY - from.y;
    if (event.type === 'pointercancel' || Math.abs(x) < THRESHOLD || Math.abs(x) < Math.abs(y))
      return;
    if (x > 0) onMatch();
    else onMismatch();
  };

  return (
    <div className={styles.match}>
      <div className={cx(styles.track, side && styles[side])}>
        {side && (
          <span className={styles.cue} aria-hidden="true">
            {side === 'right' ? '✓ Match' : '× Check'}
          </span>
        )}
        <div
          className={styles.surface}
          style={dx ? { transform: `translateX(${dx}px)` } : undefined}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          data-testid="guardian-match-surface"
        >
          <Chip tone="successSoft">✓ Pickup pass verified</Chip>
          <IdentityPair student={student} guardian={guardian} />
        </div>
      </div>
      <div className={styles.buttons}>
        <Button variant="outline" size="compact" onClick={onMismatch} disabled={busy}>
          ← Doesn’t match
        </Button>
        <Button variant="secondary" size="compact" onClick={onMatch} loading={busy}>
          Matches →
        </Button>
      </div>
      <p className={styles.hint}>Swipe the pair, or tap a choice.</p>
    </div>
  );
}
