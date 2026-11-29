import type { ReactNode } from 'react';
import { Avatar } from '../Avatar/Avatar';
import styles from './AttentionCard.module.css';

export interface AttentionCardProps {
  name: string;
  initials: string;
  avatarUrl?: string | null;
  /** Status line, e.g. “Dad arrived · Just now” or “New message · 2 min ago”. */
  status: ReactNode;
  /** The quoted message or arrival detail. It wraps fully; it is never truncated. */
  children?: ReactNode;
  /** Cue for what tapping does. It is text inside the one button, not a nested button. */
  cue?: string;
  onOpen: () => void;
}

/** A full-width attention item. The whole card is one button. */
export function AttentionCard({
  name,
  initials,
  avatarUrl,
  status,
  children,
  cue = 'Reply →',
  onOpen,
}: AttentionCardProps) {
  return (
    <button type="button" className={styles.card} onClick={onOpen}>
      <span className={styles.head}>
        <Avatar initials={initials} src={avatarUrl} tone="blush" />
        <span>
          <strong>{name}</strong>
          <small>{status}</small>
        </span>
      </span>
      {children && <span className={styles.quote}>{children}</span>}
      <span className={styles.cue}>{cue}</span>
    </button>
  );
}
