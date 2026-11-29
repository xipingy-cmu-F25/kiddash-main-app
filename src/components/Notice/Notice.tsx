import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import styles from './Notice.module.css';

export interface NoticeProps {
  /** default = mist + sage bar · warning = cream + clay bar · info = sky */
  kind?: 'default' | 'warning' | 'info';
  title?: string;
  /** status = polite announcement · alert = something went wrong */
  role?: 'status' | 'alert';
  children?: ReactNode;
}

/** “What happens next” explanation. Title 16 bold + body 16. */
export function Notice({ kind = 'default', title, role, children }: NoticeProps) {
  return (
    <div className={cx(styles.notice, styles[kind])} role={role}>
      {title && <strong>{title}</strong>}
      {children && <div>{children}</div>}
    </div>
  );
}
