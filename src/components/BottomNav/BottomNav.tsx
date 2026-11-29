import { Link } from 'react-router-dom';
import { Icon } from '../Icon/Icon';
import type { IconName } from '../Icon/iconNames';
import styles from './BottomNav.module.css';

interface NavItem {
  label: string;
  icon: IconName;
  to: string;
}

function BottomNav({
  label,
  items,
  current,
}: {
  label: string;
  items: NavItem[];
  current: string;
}) {
  return (
    <nav className={styles.nav} aria-label={label}>
      {items.map((item) => {
        const selected = current === item.label;
        return (
          <Link
            key={item.to}
            to={item.to}
            className={styles.item}
            aria-current={selected ? 'page' : undefined}
          >
            <span className={styles.glyph} data-selected={selected || undefined}>
              <Icon name={item.icon} tone={selected ? 'default' : 'quiet'} />
            </span>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export type TeacherTab = 'Map' | 'Pickup' | 'Chat' | 'Alerts';
export type ParentTab = 'Pickup' | 'Chat' | 'My code';

/** Fixed order: Map · Pickup · Chat · Alerts. Pass `current` for routes that belong to a tab but live elsewhere. */
export function TeacherNav({ current }: { current: TeacherTab }) {
  return (
    <BottomNav
      label="Teacher navigation"
      current={current}
      items={[
        { label: 'Map', icon: 'map', to: '/teacher/map' },
        { label: 'Pickup', icon: 'pickup', to: '/teacher' },
        { label: 'Chat', icon: 'chat', to: '/teacher/chat' },
        { label: 'Alerts', icon: 'alerts', to: '/teacher/alerts' },
      ]}
    />
  );
}

/** Fixed order: Pickup · Chat · My code. */
export function ParentNav({ current }: { current: ParentTab }) {
  return (
    <BottomNav
      label="Parent navigation"
      current={current}
      items={[
        { label: 'Pickup', icon: 'pickup', to: '/parent' },
        { label: 'Chat', icon: 'chat', to: '/parent/chat' },
        { label: 'My code', icon: 'qr', to: '/parent/pass' },
      ]}
    />
  );
}
