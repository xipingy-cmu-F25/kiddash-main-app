import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import styles from './MessageBubble.module.css';

export interface MessageBubbleProps {
  /** Sender · time line above the text, e.g. “Ms. Chen · Just now”. */
  meta: ReactNode;
  /** incoming = neutral-50, outgoing = mist; ready / wait colour a teacher's readiness reply. */
  kind?: 'incoming' | 'outgoing' | 'ready' | 'wait';
  children: ReactNode;
  /** Separately named actions, e.g. a “Reply to David” TextLink. */
  actions?: ReactNode;
}

/** A message. Max width 85%, radius 16. Bubbles are content; actions stay separately named. */
export function MessageBubble({ meta, kind = 'incoming', children, actions }: MessageBubbleProps) {
  return (
    <article className={cx(styles.bubble, styles[kind])}>
      <small>{meta}</small>
      <p>{children}</p>
      {actions}
    </article>
  );
}
