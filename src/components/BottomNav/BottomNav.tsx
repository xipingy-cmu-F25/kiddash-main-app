import { Link } from 'react-router-dom';
import { Icon } from '../Icon/Icon';
import { PARENT_NAV, TEACHER_NAV, type NavItem, type ParentTab, type TeacherTab } from './navItems';
import styles from './BottomNav.module.css';

function BottomNav<T extends string>({
  label,
  items,
  current,
  dots,
}: {
  label: string;
  items: NavItem<T>[];
  current: T;
  /** Tabs with something unread get a dot (and “, unread” for screen readers). */
  dots?: Partial<Record<T, boolean>>;
}) {
  return (
    <nav className={styles.nav} aria-label={label}>
      {items.map((item) => {
        const selected = item.tab === current;
        return (
          <Link
            key={item.tab}
            to={item.to}
            className={styles.item}
            aria-current={selected ? 'page' : undefined}
          >
            <span className={styles.glyph}>
              <Icon name={item.icon} muted={!selected} />
              {dots?.[item.tab] && <span className={styles.dot} aria-hidden="true" />}
            </span>
            <span>
              {item.tab}
              {dots?.[item.tab] && <span className={styles.srOnly}>, unread</span>}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

/** Map · Pickup · Chat · Alerts. Selected = mist glyph background + bold label (Q3). */
export function TeacherNav({ current }: { current: TeacherTab }) {
  return <BottomNav label="Teacher navigation" items={TEACHER_NAV} current={current} />;
}

/** Pickup · Chat. */
export function ParentNav({ current, chatUnread }: { current: ParentTab; chatUnread?: boolean }) {
  return (
    <BottomNav
      label="Parent navigation"
      items={PARENT_NAV}
      current={current}
      dots={{ Chat: chatUnread }}
    />
  );
}
