import { cx } from '../../utils/cx';
import styles from './Icon.module.css';
import type { IconName } from './iconNames';

const files = import.meta.glob<string>('../../assets/icons/icon-*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
});
const urls = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.match(/icon-(.+)\.svg$/)![1], url]),
);

export interface IconProps {
  name: IconName;
  /** Leave empty when the control around the icon already has a name. */
  alt?: string;
  /** large = 48 px, for receipts and scanner windows. */
  size?: 'default' | 'large';
  /** quiet = greyscale (unselected nav); inverse = white on ink surfaces. */
  tone?: 'default' | 'quiet' | 'inverse';
  className?: string;
}

/** 24 px icon from the shared set. Decorative by default; never the only state cue. */
export function Icon({ name, alt = '', size = 'default', tone = 'default', className }: IconProps) {
  return (
    <img
      className={cx(
        styles.icon,
        size === 'large' && styles.large,
        tone !== 'default' && styles[tone],
        className,
      )}
      src={urls[name]}
      alt={alt}
    />
  );
}
