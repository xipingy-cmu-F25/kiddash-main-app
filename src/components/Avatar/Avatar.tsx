import { cx } from '../cx';
import styles from './Avatar.module.css';

export interface AvatarProps {
  /** Shown when there is no photo. Always place the visible name next to the avatar. */
  initials: string;
  src?: string | null;
  /** small 32px (map huddles) · default 40px (lists) · large 56px (map “Here’s …” card). */
  size?: 'small' | 'default' | 'large';
  className?: string;
}

/**
 * Photos from the API are app paths (“/portraits/justin.jpg”, served from public/). Prefix the
 * base URL so they also load when the app is hosted under a sub-path.
 */
const resolve = (src: string) =>
  src.startsWith('/') ? `${import.meta.env.BASE_URL.replace(/\/$/, '')}${src}` : src;

/** Circle: photo, or ink initials on mist. Decorative; the name next to it is the label. */
export function Avatar({ initials, src, size = 'default', className }: AvatarProps) {
  const cls = cx(styles.avatar, size !== 'default' && styles[size], className);
  if (src) return <img className={cls} src={resolve(src)} alt="" />;
  return (
    <span className={cls} aria-hidden="true">
      {initials}
    </span>
  );
}
