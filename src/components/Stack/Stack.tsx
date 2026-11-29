import type { ElementType, HTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import styles from './Stack.module.css';

type Gap = 4 | 8 | 12 | 16 | 24 | 32;

export interface StackProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  /** column (default) or a horizontal row. */
  direction?: 'column' | 'row';
  /** Spacing token between children: 4–8 related items, 12–16 inside components, 24–32 between sections. */
  gap?: Gap;
  align?: 'stretch' | 'start' | 'center';
  justify?: 'start' | 'between' | 'end';
  wrap?: boolean;
}

/** The one layout primitive: children in a column or row, spaced with a spacing token. */
export function Stack({
  as: Tag = 'div',
  direction = 'column',
  gap = 16,
  align,
  justify = 'start',
  wrap,
  className,
  ...rest
}: StackProps) {
  const a = align ?? (direction === 'row' ? 'center' : 'stretch');
  return (
    <Tag
      className={cx(
        styles.stack,
        styles[direction],
        styles[`gap${gap}`],
        styles[`align${a}`],
        styles[`justify${justify}`],
        wrap && styles.wrap,
        className,
      )}
      {...rest}
    />
  );
}
