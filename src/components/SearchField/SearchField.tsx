import { useId, useRef, type InputHTMLAttributes } from 'react';
import { cx } from '../cx';
import { Icon } from '../Icon/Icon';
import styles from './SearchField.module.css';

export interface SearchFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'onChange' | 'value'
> {
  /** Always present for assistive tech; hide visually only when the screen makes it obvious. */
  label: string;
  hideLabel?: boolean;
  value: string;
  onChange: (value: string) => void;
  /** Accessible name of the clear (×) button. */
  clearLabel?: string;
}

/** 56px search pill (default, focused, filled with clear ×, disabled). */
export function SearchField({
  label,
  hideLabel,
  value,
  onChange,
  disabled,
  clearLabel = 'Clear search',
  className,
  ...rest
}: SearchFieldProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className={cx(styles.field, className)}>
      <label className={hideLabel ? styles.hiddenLabel : styles.label} htmlFor={id}>
        {label}
      </label>
      <div className={styles.pill} data-disabled={disabled || undefined}>
        <Icon name="search" />
        <input
          ref={input}
          id={id}
          type="search"
          className={styles.input}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          {...rest}
        />
        {value && !disabled && (
          <button
            type="button"
            className={styles.clear}
            aria-label={clearLabel}
            onClick={() => {
              onChange('');
              input.current?.focus();
            }}
          >
            <Icon name="close" />
          </button>
        )}
      </div>
    </div>
  );
}
