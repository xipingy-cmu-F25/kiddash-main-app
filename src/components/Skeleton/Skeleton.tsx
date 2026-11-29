import { cx } from '../../utils/cx';
import styles from './Skeleton.module.css';

export interface SkeletonProps {
  /** Match the shape of the content that is loading. */
  shape?: 'line' | 'title' | 'tile' | 'card' | 'row';
  /** How many to stack. */
  count?: number;
  /** Announced once to assistive technology. */
  label?: string;
}

/** First-load placeholder in the shape of the content. Never leave a screen blank. */
export function Skeleton({ shape = 'line', count = 1, label = 'Loading…' }: SkeletonProps) {
  return (
    <div
      className={cx(styles.group, shape === 'tile' && styles.tiles)}
      role="status"
      aria-label={label}
    >
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className={cx(styles.block, styles[shape])} />
      ))}
    </div>
  );
}
