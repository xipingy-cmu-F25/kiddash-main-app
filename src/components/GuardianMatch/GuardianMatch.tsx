import { Button } from '../Button/Button';
import { Chip } from '../Chip/Chip';
import { cx } from '../cx';
import { IdentityPair, type PersonSummary } from '../IdentityPair/IdentityPair';
import { useSwipe } from '../useSwipe';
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
  const { side, surfaceProps } = useSwipe({ onRight: onMatch, onLeft: onMismatch, disabled: busy });

  return (
    <div className={styles.match}>
      <div className={cx(styles.track, side && styles[side])}>
        {side && (
          <span className={styles.cue} aria-hidden="true">
            {side === 'right' ? '✓ Match' : '× Check'}
          </span>
        )}
        <div className={styles.surface} {...surfaceProps} data-testid="guardian-match-surface">
          <Chip tone="successSoft">✓ Pickup code verified</Chip>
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
