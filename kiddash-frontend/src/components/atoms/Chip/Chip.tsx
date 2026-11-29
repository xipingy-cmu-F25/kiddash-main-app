import type { ReactNode } from 'react';
import { cx } from '@/utils/cx';
import './Chip.css';

export type ChipTone = 'neutral' | 'success' | 'attention' | 'waiting' | 'info';

/** Supporting status label, not a button. Always write the status out. */
export function Chip({ tone = 'neutral', children, className }: { tone?: ChipTone; children: ReactNode; className?: string }) {
  return <span className={cx('kd-chip', tone !== 'neutral' && tone, className)}>{children}</span>;
}
