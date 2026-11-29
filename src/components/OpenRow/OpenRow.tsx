import type { ButtonHTMLAttributes } from 'react';
import { Icon } from '../Icon/Icon';
import type { IconName } from '../Icon/iconNames';
import styles from './OpenRow.module.css';

export interface OpenRowProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'title'> {
  title: string;
  subtitle?: string;
  /** Leading icon. The trailing honey arrow is always shown. */
  icon?: IconName;
}

/** “Journey action / Open row”: a 72 px row where the whole row is the button. */
export function OpenRow({ title, subtitle, icon, type = 'button', ...rest }: OpenRowProps) {
  return (
    <button type={type} className={styles.row} {...rest}>
      {icon && <Icon name={icon} />}
      <span className={styles.text}>
        <strong>{title}</strong>
        {subtitle && <small>{subtitle}</small>}
      </span>
      <span className={styles.go} aria-hidden="true">
        <Icon name="arrow" />
      </span>
    </button>
  );
}
