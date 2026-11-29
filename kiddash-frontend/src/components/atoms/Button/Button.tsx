import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cx } from '@/utils/cx';
import { Icon, type IconName } from '../Icon/Icon';
import { Spinner } from '../Spinner/Spinner';
import './Button.css';

/**
 * action    Honey · the main scan / primary action
 * decision  Clay · a deliberate, consequential decision ("Confirm handoff")
 * secondary Mist · supportive response ("Getting ready")
 * outline   White with a line · tertiary ("Go back")
 * plain     Underlined text on a transparent surface
 */
export type ButtonVariant = 'action' | 'decision' | 'secondary' | 'outline' | 'plain';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  /** main = 56 px high, compact = 48 px high. */
  size?: 'main' | 'compact';
  icon?: IconName;
  /** Blocks duplicate submissions and shows a spinner. */
  loading?: boolean;
  loadingLabel?: ReactNode;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'action', size = 'main', icon, loading = false, loadingLabel, fullWidth, className, children, type = 'button', onClick, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx('kd-button', variant !== 'action' && variant, size === 'compact' && 'compact', fullWidth && 'full', className)}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      onClick={loading ? (e) => e.preventDefault() : onClick}
      {...rest}
    >
      {loading ? <Spinner /> : icon ? <Icon name={icon} /> : null}
      {loading ? loadingLabel ?? children : children}
    </button>
  );
});
