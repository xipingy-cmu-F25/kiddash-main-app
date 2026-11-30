import type { ReactNode } from 'react';
import { Avatar } from '../Avatar/Avatar';
import styles from './AttentionCard.module.css';

export type AttentionKind = 'arrived' | 'approaching' | 'message' | 'late';

export interface AttentionCardProps {
  kind: AttentionKind;
  /** Student display name, e.g. “Justin H.” */
  name: string;
  initials: string;
  avatarUrl?: string | null;
  /** API `label`, e.g. “Dad arrived · Just now” or “New message · 2 min ago”. */
  status: ReactNode;
  /** The parent's message. It wraps fully; never truncated. */
  quote?: string | null;
  onOpen: () => void;
}

/** “Needs attention” card. The whole card is one button; “Reply →” is its cue (Q5). */
export function AttentionCard({
  kind,
  name,
  initials,
  avatarUrl,
  status,
  quote,
  onOpen,
}: AttentionCardProps) {
  return (
    <button type="button" className={styles.card} data-kind={kind} onClick={onOpen}>
      <span className={styles.head}>
        <Avatar initials={initials} src={avatarUrl} />
        <span className={styles.who}>
          <span className={styles.name}>{name}</span>
          <span className={styles.status}>{status}</span>
        </span>
      </span>
      {quote && <span className={styles.quote}>“{quote}”</span>}
      <span className={styles.cue}>Reply →</span>
    </button>
  );
}
