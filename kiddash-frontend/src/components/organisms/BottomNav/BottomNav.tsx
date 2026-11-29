import { Icon, type IconName } from '@/components/atoms';
import './BottomNav.css';

export type Role = 'teacher' | 'parent';
export interface NavItem {
  key: string;
  label: string;
  icon: IconName;
}

/** Destination order is fixed per role and labels stay visible. */
export const NAV_ITEMS: Record<Role, NavItem[]> = {
  teacher: [
    { key: 'map', label: 'Map', icon: 'map' },
    { key: 'pickup', label: 'Pickup', icon: 'pickup' },
    { key: 'chat', label: 'Chat', icon: 'chat' },
    { key: 'alerts', label: 'Alerts', icon: 'alerts' },
  ],
  parent: [
    { key: 'pickup', label: 'Pickup', icon: 'pickup' },
    { key: 'chat', label: 'Chat', icon: 'chat' },
    { key: 'code', label: 'My code', icon: 'qr' },
  ],
};

export interface BottomNavProps {
  role: Role;
  /** Key of the current destination. Exactly one per bar. */
  current: string;
  /** The host owns navigation: return the href for each destination. */
  hrefFor: (key: string) => string;
  onNavigate?: (key: string) => void;
}

export function BottomNav({ role, current, hrefFor, onNavigate }: BottomNavProps) {
  return (
    <nav className="kd-nav" aria-label={`${role === 'teacher' ? 'Teacher' : 'Parent'} navigation`}>
      {NAV_ITEMS[role].map((item) => (
        <a key={item.key} href={hrefFor(item.key)} aria-current={item.key === current ? 'page' : undefined} onClick={() => onNavigate?.(item.key)}>
          <span className="kd-nav-glyph"><Icon name={item.icon} /></span>
          <span>{item.label}</span>
        </a>
      ))}
    </nav>
  );
}
