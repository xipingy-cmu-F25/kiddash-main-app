import type { ReactNode } from 'react';
import { cx } from '@/utils/cx';
import './Notice.css';

export function Notice({ tone = 'info', role, children }: { tone?: 'info' | 'warning'; role?: 'status' | 'alert'; children: ReactNode }) {
  return <div className={cx('kd-notice', tone === 'warning' && 'warning')} role={role}>{children}</div>;
}
