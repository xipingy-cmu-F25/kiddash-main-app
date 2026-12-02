import type { ReactNode } from 'react';
import { cx } from '../cx';
import styles from './MessageBubble.module.css';

export interface MessageBubbleProps {
  /** Sender name, shown with the time above the text. */
  sender: string;
  /** API `timeLabel`, e.g. “3:14 PM”. */
  time?: string;
  outgoing?: boolean;
  /** Not delivered: shows “Not sent” and the retry action. */
  failed?: boolean;
  onRetry?: () => void;
  retryLabel?: string;
  /** A draft shown before sending: dashed, see-through, labelled “Message preview · Not sent yet”. */
  preview?: boolean;
  children: ReactNode;
}

const PREVIEW_LABEL = 'Message preview · Not sent yet';

/** Incoming = neutral-50, outgoing = mist, failed = clay outline + “Not sent”, preview = dashed draft. */
export function MessageBubble({
  sender,
  time,
  outgoing,
  failed,
  onRetry,
  retryLabel = 'Try sending again',
  preview,
  children,
}: MessageBubbleProps) {
  const meta = preview ? PREVIEW_LABEL : [sender, time].filter(Boolean).join(' · ');
  return (
    <article
      className={cx(
        styles.bubble,
        outgoing && styles.outgoing,
        failed && styles.failed,
        preview && styles.preview,
      )}
      aria-label={preview ? PREVIEW_LABEL : `${sender}${time ? ` · ${time}` : ''}`}
    >
      <p className={styles.meta}>{meta}</p>
      <div className={styles.text}>{children}</div>
      {failed && (
        <p className={styles.failedRow} role="alert">
          <span>Not sent</span>
          {onRetry && (
            <button type="button" className={styles.retry} onClick={onRetry}>
              {retryLabel}
            </button>
          )}
        </p>
      )}
    </article>
  );
}
