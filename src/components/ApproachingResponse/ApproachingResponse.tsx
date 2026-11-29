import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Button } from '../Button/Button';
import { Icon } from '../Icon/Icon';
import { Text } from '../Text/Text';
import styles from './ApproachingResponse.module.css';

export interface ApproachingResponseProps {
  /** prompt = waiting for the teacher (cream) · ready (mist) / wait (honey) = the reply receipt */
  state: 'prompt' | 'ready' | 'wait';
  /** Eyebrow above the title in the prompt state, e.g. “Parent approaching”. */
  eyebrow?: string;
  title: string;
  children: ReactNode;
  /** e.g. “Your reply goes straight to David.” */
  footnote?: string;
  onWait?: () => void;
  onReady?: () => void;
  /** Which reply is being sent. Blocks duplicate submissions. */
  pending?: 'ready' | 'wait' | null;
}

/** A parent is close or at the gate. Replying is preparation; it never records a handoff. */
export function ApproachingResponse({
  state,
  eyebrow,
  title,
  children,
  footnote,
  onWait,
  onReady,
  pending,
}: ApproachingResponseProps) {
  return (
    <section className={cx(styles.response, styles[state])}>
      {state === 'prompt' ? (
        eyebrow && (
          <Text variant="label" uppercase muted>
            {eyebrow}
          </Text>
        )
      ) : (
        <Icon name={state === 'ready' ? 'check' : 'history'} size="large" />
      )}
      <Text as="h3" variant="title">
        {title}
      </Text>
      <div className={styles.body}>{children}</div>
      {state === 'prompt' && (
        <div className={styles.actions}>
          <Button
            variant="outline"
            size="compact"
            fullWidth
            onClick={onWait}
            disabled={pending === 'ready'}
          >
            ← Wait
          </Button>
          <Button
            variant="secondary"
            size="compact"
            fullWidth
            onClick={onReady}
            loading={pending === 'ready'}
            loadingLabel="Sending…"
          >
            Ready →
          </Button>
        </div>
      )}
      {footnote && (
        <Text variant="caption" muted={state === 'prompt'}>
          {footnote}
        </Text>
      )}
    </section>
  );
}
