import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cx } from '../cx';
import { Icon } from '../Icon/Icon';
import styles from './ListRow.module.css';

export type ListRowVariant = 'default' | 'arrival' | 'history' | 'compact';

export interface ListRowProps {
  /**
   * default: roster (avatar, name, “Location · status”, ›)
   * arrival: order number, name, “Guardian · Relation · time”, ›
   * history: avatar, name, “Relation · Guardian · time”, ✓
   * compact: one dense line
   */
  variant?: ListRowVariant;
  title: ReactNode;
  subtitle?: ReactNode;
  /** An <Avatar>; ignored for `arrival`. */
  leading?: ReactNode;
  /** Arrival position (1, 2, 3…). Required for `arrival`. */
  order?: number;
  /** Extra trailing content (a Chip, a time). */
  trailing?: ReactNode;
  /**
   * Links or buttons revealed by swiping the row left (they are also reachable with Tab, which
   * scrolls them into view). For rows that aren't links themselves.
   */
  actions?: ReactNode;
  /** Makes the whole row a link. */
  to?: string;
  onClick?: () => void;
}

/** One row inside a <List>. Names wrap, never truncate. */
export function ListRow({
  variant = 'default',
  title,
  subtitle,
  leading,
  order,
  trailing,
  actions,
  to,
  onClick,
}: ListRowProps) {
  const interactive = Boolean(to ?? onClick);
  const body = (
    <>
      {variant === 'arrival' && (
        <span className={styles.order} aria-hidden="true">
          {order}
        </span>
      )}
      {leading}
      <span className={styles.text}>
        <span className={styles.title}>{title}</span>
        {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
      </span>
      {trailing}
      {variant === 'history' && <Icon name="check" alt="Picked up" />}
      {interactive && variant !== 'history' && (
        <span className={styles.chevron} aria-hidden="true">
          ›
        </span>
      )}
    </>
  );
  const className = cx(styles.row, styles[variant], interactive && styles.interactive);
  return (
    <li className={styles.item} value={variant === 'arrival' ? order : undefined}>
      {to ? (
        <Link className={className} to={to}>
          {body}
        </Link>
      ) : onClick ? (
        <button type="button" className={className} onClick={onClick}>
          {body}
        </button>
      ) : actions ? (
        <div className={styles.swipe}>
          <div className={cx(className, styles.swipeMain)}>
            {body}
            <span className={styles.grip} aria-hidden="true">
              ‹
            </span>
          </div>
          <div className={styles.actions}>{actions}</div>
        </div>
      ) : (
        <div className={className}>{body}</div>
      )}
    </li>
  );
}

/** `ordered` renders an <ol> (arrival order). */
export function List({
  ordered,
  label,
  children,
}: {
  ordered?: boolean;
  label?: string;
  children: ReactNode;
}) {
  const Tag = ordered ? 'ol' : 'ul';
  return (
    <Tag className={styles.list} aria-label={label}>
      {children}
    </Tag>
  );
}
