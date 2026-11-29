import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../Icon/Icon';
import type { IconName } from '../Icon/iconNames';
import { Spinner } from '../Spinner/Spinner';
import styles from './Button.module.css';

/**
 * Variants are named by purpose (open-questions Q2):
 * scan      Honey · “Scan pickup code” and waiting actions
 * primary   Clay · deliberate decisions (“Confirm handoff”, “End trip”)
 * secondary Mist · supportive response (“Ready →”, “Send update”)
 * outline   White with a line border · tertiary (“Back to pickup”)
 * plain     Underlined text on a transparent surface
 */
export type ButtonVariant = 'scan' | 'primary' | 'secondary' | 'outline' | 'plain';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant: ButtonVariant;
  /** main = 56 px high, compact = 48 px high (“SmallButton” in Figma). */
  size?: 'main' | 'compact';
  icon?: IconName;
  /** Blocks duplicate submissions and shows a spinner. */
  loading?: boolean;
  loadingLabel?: ReactNode;
  fullWidth?: boolean;
  /** Static pressed look, for the components page only. */
  pressed?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant,
    size = 'main',
    icon,
    loading = false,
    loadingLabel,
    fullWidth,
    pressed,
    className,
    children,
    type = 'button',
    onClick,
    ...rest
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx(
        styles.button,
        styles[variant],
        size === 'compact' && styles.compact,
        fullWidth && styles.full,
        className,
      )}
      data-state={pressed ? 'pressed' : undefined}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      onClick={loading ? (e) => e.preventDefault() : onClick}
      {...rest}
    >
      {loading ? <Spinner /> : icon ? <Icon name={icon} /> : null}
      {loading ? (loadingLabel ?? children) : children}
    </button>
  );
});
