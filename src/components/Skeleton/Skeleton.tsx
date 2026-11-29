import { cx } from '../cx';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden';
import styles from './Skeleton.module.css';

export type SkeletonShape = 'line' | 'title' | 'card' | 'tile' | 'row' | 'avatar';

/** One grey placeholder block in the shape of the content it stands in for. */
export function SkeletonBlock({
  shape = 'line',
  className,
}: {
  shape?: SkeletonShape;
  className?: string;
}) {
  return <span className={cx(styles.block, styles[shape], className)} aria-hidden="true" />;
}

export interface SkeletonProps {
  /** Shapes in order, e.g. ['tile', 'tile', 'tile'] or ['row', 'row', 'row']. */
  shapes: SkeletonShape[];
  /** Announced to screen readers, e.g. “Loading pickup board”. */
  label?: string;
  /** Lay blocks out in a row of equal columns (count tiles). */
  inline?: boolean;
}

/** First-load placeholder (design-system §7). Never a blank screen. */
export function Skeleton({ shapes, label = 'Loading', inline }: SkeletonProps) {
  return (
    <div className={cx(styles.group, inline && styles.inline)} role="status" aria-busy="true">
      <VisuallyHidden>{label}</VisuallyHidden>
      {shapes.map((shape, index) => (
        <SkeletonBlock key={index} shape={shape} />
      ))}
    </div>
  );
}
