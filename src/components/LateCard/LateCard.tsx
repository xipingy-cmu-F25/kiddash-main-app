import { Avatar } from '../Avatar/Avatar';
import { Button } from '../Button/Button';
import { Chip } from '../Chip/Chip';
import { cx } from '../cx';
import { useSwipe } from '../useSwipe';
import styles from './LateCard.module.css';

export interface LateCardProps {
  /** Student display name, e.g. “Sofia R.” */
  name: string;
  initials: string;
  avatarUrl?: string | null;
  /** API `label`: “Late pickup · Expected 3:35 PM”, or the ring text while ringing. */
  status: string;
  /** API `detail`: “Rings at 3:35 PM”, “We’ll tell you when Claire is near school”. */
  detail?: string | null;
  /** The parent's late update. Wraps fully. */
  quote?: string | null;
  /** The teacher already replied (the item still stays). */
  replied?: boolean;
  /** From the API (`late.ringing`): never decided in the UI. */
  ringing: boolean;
  /** Opens the private chat with the preset replies. */
  onOpen: () => void;
  /** Swipe right or “I’m ready →”. */
  onReady: () => void;
  /** Swipe left or “← 5 more minutes”. */
  onSnooze: () => void;
  busy?: boolean;
}

/**
 * Late pickup item in “Needs attention” (docs/demo-scenario.md §5). Quiet, it is one button
 * that opens the chat. When it rings it “vibrates” on screen only: a short bounce, then a
 * honey glow that pulses (like the campus map's find highlight). Then it is a swipe card:
 * right = I’m ready, left = 5 more minutes, with buttons that do the same.
 */
export function LateCard({
  name,
  initials,
  avatarUrl,
  status,
  detail,
  quote,
  replied,
  ringing,
  onOpen,
  onReady,
  onSnooze,
  busy,
}: LateCardProps) {
  const { side, surfaceProps } = useSwipe({
    onRight: onReady,
    onLeft: onSnooze,
    disabled: busy || !ringing,
  });

  const head = (
    <span className={styles.head}>
      <span className={styles.avatar}>
        <Avatar initials={initials} src={avatarUrl} />
      </span>
      <span className={styles.who}>
        <span className={styles.name}>{name}</span>
        <span className={styles.status}>{status}</span>
      </span>
    </span>
  );
  const meta = (
    <span className={styles.meta}>
      {ringing ? <Chip tone="warning">Due now</Chip> : replied && <Chip>Replied</Chip>}
      {detail && <span className={styles.detail}>{detail}</span>}
    </span>
  );

  if (!ringing) {
    return (
      <button type="button" className={styles.card} data-kind="late" onClick={onOpen}>
        {head}
        {meta}
        {quote && <span className={styles.quote}>“{quote}”</span>}
        <span className={styles.cue}>{replied ? 'Open chat →' : 'Reply →'}</span>
      </button>
    );
  }

  return (
    <div className={styles.ring} role="group" aria-label={`${name} · ${status}`}>
      <div className={cx(styles.track, side && styles[side])}>
        {side && (
          <span className={styles.cue} aria-hidden="true">
            {side === 'right' ? '✓ I’m ready' : '5 more minutes'}
          </span>
        )}
        <div
          className={cx(styles.card, styles.ringing)}
          data-kind="late"
          data-ringing="true"
          data-testid="late-card-surface"
          {...surfaceProps}
        >
          {head}
          {meta}
          {quote && <span className={styles.quote}>“{quote}”</span>}
        </div>
      </div>
      <div className={styles.buttons}>
        <Button variant="outline" size="compact" onClick={onSnooze} disabled={busy}>
          ← 5 more minutes
        </Button>
        <Button variant="secondary" size="compact" onClick={onReady} loading={busy}>
          I’m ready →
        </Button>
      </div>
      <p className={styles.hint}>
        Swipe right when you’re ready, or left for 5 more minutes.{' '}
        <button type="button" className={styles.link} onClick={onOpen}>
          Open chat
        </button>
      </p>
    </div>
  );
}
