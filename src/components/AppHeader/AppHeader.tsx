import type { ReactNode } from 'react';
import { Logo } from '../Logo/Logo';
import styles from './AppHeader.module.css';

export interface AppHeaderProps {
  /** Replaces the logo, e.g. a back link or a Close (×) button on focused flows. */
  leading?: ReactNode;
  /** Title for focused flows. Without one, the logo is shown. */
  title?: string;
  /** Right side: teacher “TEACHER” menu + “Demo” badge, or the parent “PARENT” menu. */
  trailing?: ReactNode;
}

/** 52px app header with safe-area inset. Brand mark + wordmark left, one control group right. */
export function AppHeader({ leading, title, trailing }: AppHeaderProps) {
  return (
    <header className={styles.header}>
      {leading ?? (title ? null : <Logo />)}
      {title && <p className={styles.title}>{title}</p>}
      {trailing && <div className={styles.trailing}>{trailing}</div>}
    </header>
  );
}
