import type { InputHTMLAttributes, ReactNode } from 'react';
import styles from './Choice.module.css';

export interface ChoiceProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  type?: 'radio' | 'checkbox';
  children: ReactNode;
}

/** A radio or checkbox with its visible label, 48 px tall. */
export function Choice({ type = 'checkbox', children, ...rest }: ChoiceProps) {
  return (
    <label className={styles.choice}>
      <input type={type} {...rest} />
      {children}
    </label>
  );
}
