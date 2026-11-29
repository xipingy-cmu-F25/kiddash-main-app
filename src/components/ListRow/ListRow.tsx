import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cx } from '../../utils/cx';
import styles from './ListRow.module.css';

export interface ListRowProps {
  /** An Avatar; or use `order` for arrival position. */
  leading?: ReactNode;
  order?: number;
  title: ReactNode;
  subtitle?: ReactNode;
  /** A Chip, or an Icon with alt text (✓ on history rows). */
  trailing?: ReactNode;
  compact?: boolean;
  /** Makes the whole row a link (roster and arrival rows open student details). */
  to?: string;
}

/** One row of a `<List>`: default (roster), arrival (ordered), history and compact. Names wrap, never truncate. */
export function ListRow({ leading, order, title, subtitle, trailing, compact, to }: ListRowProps) {
  const body = (
    <>
      {order !== undefined ? <span className={styles.order}>{order}</span> : leading}
      <span className={styles.text}>
        <strong>{title}</strong>
        {subtitle && <small>{subtitle}</small>}
      </span>
      {trailing}
    </>
  );
  return (
    <li className={cx(styles.row, compact && styles.compact)}>
      {to ? (
        <Link className={styles.inner} to={to}>
          {body}
        </Link>
      ) : (
        <div className={styles.inner}>{body}</div>
      )}
    </li>
  );
}

export function List({
  ordered,
  children,
  label,
}: {
  ordered?: boolean;
  children: ReactNode;
  label: string;
}) {
  const Tag = ordered ? 'ol' : 'ul';
  return (
    <Tag className={styles.list} aria-label={label}>
      {children}
    </Tag>
  );
}
