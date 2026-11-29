import type { ButtonHTMLAttributes } from 'react';
import { Icon, type IconName } from '@/components/atoms';
import './OpenRow.css';

export interface OpenRowProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'title'> {
  icon: IconName;
  title: string;
  subtitle?: string;
}

/** A 72 px action row. The whole row opens the next step. */
export function OpenRow({ icon, title, subtitle, type = 'button', ...rest }: OpenRowProps) {
  return (
    <button type={type} className="kd-open-row" {...rest}>
      <Icon name={icon} />
      <span>
        <strong>{title}</strong>
        {subtitle && <small>{subtitle}</small>}
      </span>
    </button>
  );
}
