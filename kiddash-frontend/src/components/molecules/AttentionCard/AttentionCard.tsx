import type { ReactNode } from 'react';
import { Avatar } from '@/components/atoms';
import './AttentionCard.css';

export interface AttentionCardProps {
  name: string;
  initials: string;
  avatarUrl?: string | null;
  /** e.g. "New message · 2 min ago" */
  meta: ReactNode;
  /** The full message or arrival detail. It wraps; it is never truncated. */
  children?: ReactNode;
  /** Cue for what tapping does, e.g. "Read & reply". It is text inside the one button, not a nested button. */
  cue: string;
  onOpen: () => void;
}

/** A full-width message surface. The whole card is one button that opens one reply action. */
export function AttentionCard({ name, initials, avatarUrl, meta, children, cue, onOpen }: AttentionCardProps) {
  return (
    <button type="button" className="kd-attention-card" onClick={onOpen}>
      <span className="kd-row">
        <Avatar initials={initials} src={avatarUrl} tone="blush" />
        <span>
          <strong>{name}</strong>
          <small>{meta}</small>
        </span>
      </span>
      {children && <p>{children}</p>}
      <span className="reply">{cue}</span>
    </button>
  );
}
