import { cx } from '../cx';
import styles from './Avatar.module.css';

export interface AvatarProps {
  /** Shown when there is no photo. Always place the visible name next to the avatar. */
  initials: string;
  src?: string | null;
  className?: string;
}

/** 40px circle: photo, or ink initials on mist. Decorative; the name next to it is the label. */
export function Avatar({ initials, src, className }: AvatarProps) {
  if (src) return <img className={cx(styles.avatar, className)} src={src} alt="" />;
  return (
    <span className={cx(styles.avatar, className)} aria-hidden="true">
      {initials}
    </span>
  );
}
