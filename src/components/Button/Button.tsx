import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../cx';
import { Icon, type IconName } from '../Icon/Icon';
import { Spinner } from '../Spinner/Spinner';
import styles from './Button.module.css';

/**
 * Named by purpose (open-questions Q2):
 * - `primary`   clay: the main commit button of a task (Confirm handoff, Send update). At most one per screen.
 * - `scan`      honey: ONLY "Scan pickup code".
 * - `secondary` mist: supportive actions.
 * - `outline`   white with a line border: tertiary.
 * - `plain`     underlined text.
 */
export type ButtonVariant = 'primary' | 'scan' | 'secondary' | 'outline' | 'plain';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant: ButtonVariant;
  /** main = 56px, compact = 48px (the Figma "SmallButton"). */
  size?: 'main' | 'compact';
  icon?: IconName;
  /** Shows a spinner, sets aria-busy and blocks repeat clicks. */
  loading?: boolean;
  /** Label while loading, e.g. “Checking…” or “Saving…”. */
  loadingLabel?: ReactNode;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant,
    size = 'main',
    icon,
    loading = false,
    loadingLabel,
    fullWidth,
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
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      onClick={loading ? (event) => event.preventDefault() : onClick}
      {...rest}
    >
      {loading ? <Spinner /> : icon ? <Icon name={icon} /> : null}
      <span>{loading ? (loadingLabel ?? children) : children}</span>
    </button>
  );
});
