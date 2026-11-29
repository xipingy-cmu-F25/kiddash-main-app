import { cx } from '@/utils/cx';
import './Avatar.css';

export interface AvatarProps {
  /** Shown when there is no photo. The visible name next to it stays the real identifier. */
  initials: string;
  src?: string | null;
  tone?: 'mist' | 'blush' | 'honey' | 'sky';
  className?: string;
}

export function Avatar({ initials, src, tone = 'mist', className }: AvatarProps) {
  const classes = cx('kd-avatar', tone !== 'mist' && tone, className);
  return src ? <img className={classes} src={src} alt="" /> : <span className={classes} aria-hidden="true">{initials}</span>;
}
