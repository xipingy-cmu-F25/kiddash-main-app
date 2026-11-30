import type { IconName } from '../Icon/iconNames';

export type TeacherTab = 'Map' | 'Pickup' | 'Chat' | 'Alerts';
/** No “My code” tab: the pickup code shows only after “I’m at school” (demo-scenario §5). */
export type ParentTab = 'Pickup' | 'Chat';

export interface NavItem<T extends string> {
  tab: T;
  icon: IconName;
  to: string;
}

/** Fixed order (product-spec §3.2). */
export const TEACHER_NAV: NavItem<TeacherTab>[] = [
  { tab: 'Map', icon: 'map', to: '/teacher/map' },
  { tab: 'Pickup', icon: 'pickup', to: '/teacher' },
  { tab: 'Chat', icon: 'chat', to: '/teacher/chat' },
  { tab: 'Alerts', icon: 'alerts', to: '/teacher/alerts' },
];

export const PARENT_NAV: NavItem<ParentTab>[] = [
  { tab: 'Pickup', icon: 'pickup', to: '/parent' },
  { tab: 'Chat', icon: 'chat', to: '/parent/chat' },
];
