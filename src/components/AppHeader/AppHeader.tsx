import type { ReactNode } from 'react';
import { Logo } from '../Logo/Logo';
import styles from './AppHeader.module.css';

/**
 * 52 px app header: brand on the left, the role control on the right.
 * Teacher: class switcher + “Demo” badge. Parent: “PARENT” label. Focused flows: a Close button.
 */
export function AppHeader({ trailing }: { trailing?: ReactNode }) {
  return (
    <header className={styles.header}>
      <Logo />
      {trailing && <div className={styles.trailing}>{trailing}</div>}
    </header>
  );
}
