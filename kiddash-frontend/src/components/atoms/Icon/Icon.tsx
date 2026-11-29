import { cx } from '@/utils/cx';
import './Icon.css';

const files = import.meta.glob<string>('../../../assets/icons/icon-*.svg', { eager: true, query: '?url', import: 'default' });
const urls = Object.fromEntries(Object.entries(files).map(([path, url]) => [path.match(/icon-(.+)\.svg$/)![1], url]));

export const ICON_NAMES = ['scan', 'map', 'pickup', 'chat', 'alerts', 'search', 'back', 'check', 'close', 'pin', 'history', 'qr', 'arrow', 'menu'] as const;
export type IconName = (typeof ICON_NAMES)[number];

export interface IconProps {
  name: IconName;
  /** Leave empty when the control around the icon already has a name. */
  alt?: string;
  className?: string;
}

/** 24 px rounded icon. Decorative by default; never the only state cue. */
export function Icon({ name, alt = '', className }: IconProps) {
  return <img className={cx('kd-icon', className)} src={urls[name]} alt={alt} />;
}
