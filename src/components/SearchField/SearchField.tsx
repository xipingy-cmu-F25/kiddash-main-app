import { useId, type InputHTMLAttributes } from 'react';
import { Icon } from '../Icon/Icon';
import { Text } from '../Text/Text';
import styles from './SearchField.module.css';

export interface SearchFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'onChange' | 'value'
> {
  /** The field always has a label; hide it visually only when the screen makes the purpose obvious. */
  label: string;
  hideLabel?: boolean;
  value: string;
  onChange: (value: string) => void;
}

/** 56 px search pill. The same component on Pickup, roster, map, history and messages. */
export function SearchField({
  label,
  hideLabel,
  value,
  onChange,
  disabled,
  ...rest
}: SearchFieldProps) {
  const id = useId();
  return (
    <div className={styles.field}>
      <Text as="label" variant="strong" visuallyHidden={hideLabel} htmlFor={id}>
        {label}
      </Text>
      <div className={styles.search} data-disabled={disabled || undefined}>
        <Icon name="search" />
        <input
          id={id}
          type="search"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          {...rest}
        />
      </div>
    </div>
  );
}
