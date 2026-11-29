import { useId, type InputHTMLAttributes } from 'react';
import { Icon } from '@/components/atoms';
import '../Field/Field.css';
import './SearchField.css';

export interface SearchFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange' | 'value'> {
  /** The field always has a label; hide it visually only when the screen makes the purpose obvious. */
  label: string;
  hideLabel?: boolean;
  value: string;
  onChange: (value: string) => void;
}

export function SearchField({ label, hideLabel, value, onChange, disabled, ...rest }: SearchFieldProps) {
  const id = useId();
  return (
    <div className="kd-field">
      <label className={hideLabel ? 'sr-only' : 'kd-label'} htmlFor={id}>{label}</label>
      <div className="kd-search" data-disabled={disabled || undefined}>
        <Icon name="search" />
        <input id={id} type="search" value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} {...rest} />
      </div>
    </div>
  );
}
