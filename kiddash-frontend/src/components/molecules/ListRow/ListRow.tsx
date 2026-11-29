import type { ReactNode } from 'react';
import { cx } from '@/utils/cx';
import './ListRow.css';

export interface ListRowProps {
  /** An Avatar, or use `order` for arrival position. */
  leading?: ReactNode;
  order?: number;
  title: ReactNode;
  subtitle?: ReactNode;
  /** A Chip or an Icon with alt text. */
  trailing?: ReactNode;
  compact?: boolean;
}

/** One row of a `<List>`: default / arrival (ordered) / history / compact variants. Names wrap, never truncate. */
export function ListRow({ leading, order, title, subtitle, trailing, compact }: ListRowProps) {
  return (
    <li className={cx('kd-list-item', compact && 'compact')}>
      {order !== undefined ? <span data-order>{order}</span> : leading}
      <div>
        <strong>{title}</strong>
        {subtitle && <small>{subtitle}</small>}
      </div>
      {trailing}
    </li>
  );
}

export function List({ ordered, children, label }: { ordered?: boolean; children: ReactNode; label?: string }) {
  const Tag = ordered ? 'ol' : 'ul';
  return <Tag className="kd-list" aria-label={label}>{children}</Tag>;
}
