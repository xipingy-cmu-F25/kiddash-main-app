import { Link } from 'react-router-dom';
import { Icon } from '../Icon/Icon';
import { PARENT_NAV, TEACHER_NAV, type NavItem, type ParentTab, type TeacherTab } from './navItems';
import styles from './BottomNav.module.css';

/** A count on a tab that isn't open, e.g. `{ count: 2, label: 'need attention' }`. */
export interface NavBadge {
  count: number;
  /** Finishes the sentence for screen readers: “Pickup, 2 need attention”. */
  label: string;
}

function BottomNav<T extends string>({
  label,
  items,
  current,
  badges,
  dots,
}: {
  label: string;
  items: NavItem<T>[];
  current: T;
  badges?: Partial<Record<T, NavBadge>>;
  /** Tabs with something unread get a dot (and “, unread” for screen readers). */
  dots?: Partial<Record<T, boolean>>;
}) {
  return (
    <nav className={styles.nav} aria-label={label}>
      {items.map((item) => {
        const selected = item.tab === current;
        // The open tab already shows its own content, so a count there would only repeat it.
        const badge = selected ? undefined : badges?.[item.tab];
        const count = badge && badge.count > 0 ? badge.count : 0;
        return (
          <Link
            key={item.tab}
            to={item.to}
            className={styles.item}
            aria-current={selected ? 'page' : undefined}
            // One explicit name so every screen reader says “Pickup, 2 need attention”.
            aria-label={count > 0 ? `${item.tab}, ${count} ${badge?.label ?? ''}` : undefined}
          >
            <span className={styles.glyph}>
              <Icon name={item.icon} muted={!selected} />
              {count > 0 && (
                <span className={styles.badge} aria-hidden="true">
                  {count > 9 ? '9+' : count}
                </span>
              )}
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

/**
 * Map · Pickup · Chat · Alerts. Selected = mist glyph background + bold label (Q3).
 * `badges` puts a count on tabs that aren't open, so work waiting elsewhere is never invisible.
 * The Alerts icon has no dot of its own: `dots.Alerts` shows one only while there is unseen activity.
 */
export function TeacherNav({
  current,
  badges,
  dots,
}: {
  current: TeacherTab;
  badges?: Partial<Record<TeacherTab, NavBadge>>;
  /** A dot on a tab with something new, e.g. Alerts with activity the teacher hasn't seen. */
  dots?: Partial<Record<TeacherTab, boolean>>;
}) {
  return (
    <BottomNav
      label="Teacher navigation"
      items={TEACHER_NAV}
      current={current}
      badges={badges}
      dots={dots}
    />
  );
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
