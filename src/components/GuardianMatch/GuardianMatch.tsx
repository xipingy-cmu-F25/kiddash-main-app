import { useRef, useState, type PointerEvent } from 'react';
import { cx } from '../../utils/cx';
import { Button } from '../Button/Button';
import { Chip } from '../Chip/Chip';
import { Icon } from '../Icon/Icon';
import { IdentityPair, type Person } from '../IdentityPair/IdentityPair';
import { Stack } from '../Stack/Stack';
import { Text } from '../Text/Text';
import styles from './GuardianMatch.module.css';

export interface GuardianMatchProps {
  student: Person;
  guardian: Person;
  /** matched = identity checked. It enables a separate handoff confirmation; it never records pickup. */
  matched?: boolean;
  onMatch: () => void;
  onMismatch: () => void;
  busy?: boolean;
  /** Line under the pair, e.g. “Keep Justin with you while the school checks.” */
  note?: string;
  /** Hide the choice buttons (mismatch review). */
  readOnly?: boolean;
}

const THRESHOLD = 64;
const LIMIT = 80;

/**
 * Child + approved guardian, side by side.
 * Swipe right = Match (sage), swipe left = Check (clay). The visible buttons do the same for tap and keyboard.
 */
export function GuardianMatch({
  student,
  guardian,
  matched = false,
  onMatch,
  onMismatch,
  busy,
  note,
  readOnly,
}: GuardianMatchProps) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const [dx, setDx] = useState(0);
  const side = matched ? 'matched' : dx > 8 ? 'swipeRight' : dx < -8 ? 'swipeLeft' : 'default';
  const swipeable = !matched && !busy && !readOnly;

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (!swipeable || e.button !== 0) return;
    start.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (start.current) setDx(Math.max(-LIMIT, Math.min(LIMIT, e.clientX - start.current.x)));
  };
  const end = (e: PointerEvent) => {
    if (!start.current) return;
    const x = e.clientX - start.current.x;
    const y = e.clientY - start.current.y;
    start.current = null;
    setDx(0);
    if (e.type !== 'pointercancel' && Math.abs(x) >= THRESHOLD && Math.abs(x) > Math.abs(y))
      (x > 0 ? onMatch : onMismatch)();
  };

  return (
    <Stack gap={12}>
      <div className={cx(styles.pair, styles[side])}>
        {side === 'swipeRight' && (
          <span className={cx(styles.reveal, styles.revealMatch)}>
            <Icon name="check" tone="inverse" />
            <b>Match</b>
          </span>
        )}
        {side === 'swipeLeft' && (
          <span className={cx(styles.reveal, styles.revealCheck)}>
            <Icon name="close" />
            <b>Check</b>
          </span>
        )}
        <div
          className={styles.surface}
          style={dx ? { transform: `translateX(${dx}px)` } : undefined}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
        >
          <Chip tone={matched ? 'successSoft' : 'subtle'}>
            {matched ? 'Identity checked' : '✓ Pickup pass verified'}
          </Chip>
          <IdentityPair student={student} guardian={guardian} />
          <Text variant="caption" muted>
            {note ??
              (matched ? 'Confirm below after the handoff.' : 'Swipe the pair, or tap a choice.')}
          </Text>
        </div>
      </div>
      {!matched && !readOnly && (
        <Stack direction="row" gap={12}>
          <Button variant="outline" size="compact" fullWidth onClick={onMismatch} disabled={busy}>
            ← Doesn’t match
          </Button>
          <Button
            variant="secondary"
            size="compact"
            fullWidth
            onClick={onMatch}
            loading={busy}
            loadingLabel="Checking…"
          >
            Matches →
          </Button>
        </Stack>
      )}
    </Stack>
  );
}
