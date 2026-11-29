import type { ReactNode } from 'react';
import { cx } from '@/utils/cx';
import './MessageBubble.css';

export interface MessageBubbleProps {
  sender: string;
  /** e.g. "3:14 PM · Received" */
  meta?: ReactNode;
  outgoing?: boolean;
  /** Teacher replies about readiness: ready = mist, wait = honey. */
  tone?: 'ready' | 'wait';
  children: ReactNode;
  /** Separately named actions such as a "Reply to David" TextLink. */
  actions?: ReactNode;
  id?: string;
}

/** Incoming = neutral, outgoing = mist. Bubbles are content; actions stay separately named. */
export function MessageBubble({ sender, meta, outgoing, tone, children, actions, id }: MessageBubbleProps) {
  return (
    <article className={cx('kd-message', outgoing && 'outgoing', tone)} id={id} tabIndex={id ? -1 : undefined}>
      <strong>{sender}</strong>
      <p>{children}</p>
      {meta && <small>{meta}</small>}
      {actions}
    </article>
  );
}
