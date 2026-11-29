import { cx } from '../cx';
import type { IconName } from './iconNames';
import styles from './Icon.module.css';

export type { IconName };

const files = import.meta.glob<string>('../../assets/icons/icon-*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
});
const urls: Record<string, string> = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [/icon-(.+)\.svg$/.exec(path)?.[1] ?? path, url]),
);

export interface IconProps {
  name: IconName;
  /** Leave empty when the text or control next to the icon already names it. */
  alt?: string;
  /** Greyed out (unselected nav item). */
  muted?: boolean;
  className?: string;
}

/** 24px icon from the Figma icon set. Decorative by default; never the only state cue. */
export function Icon({ name, alt = '', muted, className }: IconProps) {
  return (
    <img
      className={cx(styles.icon, muted && styles.muted, className)}
      src={urls[name]}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      width={24}
      height={24}
    />
  );
}
