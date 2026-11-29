import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import styles from './Chip.module.css';

/** Names match the Figma “Chip / *” components. */
export type ChipTone = 'subtle' | 'successSoft' | 'attention' | 'warning' | 'info';

/** Supporting status label, not a button. Always a written status. */
export function Chip({ tone = 'subtle', children }: { tone?: ChipTone; children: ReactNode }) {
  return <span className={cx(styles.chip, styles[tone])}>{children}</span>;
}
