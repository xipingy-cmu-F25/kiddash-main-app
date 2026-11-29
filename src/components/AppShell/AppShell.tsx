import type { ReactNode } from 'react';
import styles from './AppShell.module.css';

export interface AppShellProps {
  header?: ReactNode;
  /** Scrolling content region with 24 px side margins. */
  children: ReactNode;
  /** Primary action pinned at the bottom of the content area, full width. */
  action?: ReactNode;
  /** Omit on full-screen focused flows (scanner, trip setup, end trip). */
  nav?: ReactNode;
}

/**
 * The frame of every screen: header + scrolling content + pinned action + bottom nav, with safe areas.
 * The phone-width column and safe areas come from #root in src/styles/global.css.
 */
export function AppShell({ header, children, action, nav }: AppShellProps) {
  return (
    <div className={styles.screen}>
      {header}
      <main className={styles.content}>{children}</main>
      {action && <div className={styles.action}>{action}</div>}
      {nav}
    </div>
  );
}
