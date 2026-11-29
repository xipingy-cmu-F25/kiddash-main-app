import type { ReactNode } from 'react';
import { cx } from '../cx';
import styles from './Notice.module.css';

export type NoticeTone = 'default' | 'warning' | 'info';

export interface NoticeProps {
  tone?: NoticeTone;
  /** 16 bold, e.g. “Next: Justin H.” */
  title?: ReactNode;
  children?: ReactNode;
  /** `status` announces politely; `alert` for errors that block an action. */
  role?: 'status' | 'alert';
}

/** “What happens next” box: default (mist + sage bar), warning (cream + clay bar), info (sky). */
export function Notice({ tone = 'default', title, children, role }: NoticeProps) {
  return (
    <div className={cx(styles.notice, styles[tone])} role={role}>
      {title && <p className={styles.title}>{title}</p>}
      {children && <div className={styles.body}>{children}</div>}
    </div>
  );
}
