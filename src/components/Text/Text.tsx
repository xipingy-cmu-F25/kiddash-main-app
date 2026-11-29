import type { ElementType, HTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import styles from './Text.module.css';
import type { TextStyle } from './textStyles';

export interface TextProps extends HTMLAttributes<HTMLElement> {
  variant?: TextStyle;
  /** Pick the tag so headings stay real headings. */
  as?: ElementType;
  muted?: boolean;
  /** Section eyebrow, e.g. “PARENT APPROACHING”. */
  uppercase?: boolean;
  /** Present for assistive technology only. */
  visuallyHidden?: boolean;
  /** Only with `as="label"`. */
  htmlFor?: string;
}

/** One step of the type scale (design-system §3). Text wraps; names are never truncated. */
export function Text({
  variant = 'body',
  as: Tag = 'p',
  muted,
  uppercase,
  visuallyHidden,
  className,
  ...rest
}: TextProps) {
  return (
    <Tag
      className={cx(
        styles.text,
        styles[variant],
        muted && styles.muted,
        uppercase && styles.uppercase,
        visuallyHidden && styles.visuallyHidden,
        className,
      )}
      {...rest}
    />
  );
}
