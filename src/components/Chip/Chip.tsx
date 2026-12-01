import type { ReactNode } from 'react';
import { cx } from '../cx';
import styles from './Chip.module.css';

export type ChipTone = 'subtle' | 'successSoft' | 'attention' | 'warning' | 'info';

/** Status label, not a button. Always a written status (“Code expired”, “Already recorded”). */
export function Chip({
  tone = 'subtle',
  children,
  className,
}: {
  tone?: ChipTone;
  children: ReactNode;
  className?: string;
}) {
  return <span className={cx(styles.chip, styles[tone], className)}>{children}</span>;
}
