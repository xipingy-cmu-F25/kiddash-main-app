import type { ReactNode } from 'react';
import styles from './AppShell.module.css';

export interface AppShellProps {
  header: ReactNode;
  /** TeacherNav / ParentNav, or nothing on focused flows. */
  nav?: ReactNode;
  children: ReactNode;
}

/**
 * Header + scrolling content (24px gutters) + bottom nav, with safe-area insets.
 * Fills a phone screen; on wide screens global.css centres it as a 402px column.
 */
export function AppShell({ header, nav, children }: AppShellProps) {
  return (
    <div className={styles.shell} data-nav={nav ? true : undefined}>
      {header}
      <main className={styles.content} id="main">
        {children}
      </main>
      {nav}
    </div>
  );
}

/**
 * The screen's main action (e.g. “Scan pickup code”), pinned above the nav while the
 * content scrolls. Put it last in the screen's content.
 */
export function PinnedAction({ children }: { children: ReactNode }) {
  return <div className={styles.action}>{children}</div>;
}
