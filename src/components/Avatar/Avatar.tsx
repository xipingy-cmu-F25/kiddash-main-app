import { cx } from '../../utils/cx';
import styles from './Avatar.module.css';

export interface AvatarProps {
  /** Shown when there is no photo. The visible name next to it stays the real identifier. */
  initials: string;
  src?: string | null;
  tone?: 'mist' | 'blush' | 'honey' | 'sky';
}

/** 40 px circle: photo, or ink initials on a soft surface. Always next to visible name text. */
export function Avatar({ initials, src, tone = 'mist' }: AvatarProps) {
  const classes = cx(styles.avatar, styles[tone]);
  return src ? (
    <img className={classes} src={src} alt="" />
  ) : (
    <span className={classes} aria-hidden="true">
      {initials}
    </span>
  );
}
