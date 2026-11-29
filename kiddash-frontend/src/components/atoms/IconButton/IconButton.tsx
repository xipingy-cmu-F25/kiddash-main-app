import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cx } from '@/utils/cx';
import { Icon, type IconName } from '../Icon/Icon';
import './IconButton.css';

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'> {
  icon: IconName;
  /** Required accessible name: the icon alone is never the label. */
  label: string;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton({ icon, label, className, type = 'button', ...rest }, ref) {
  return (
    <button ref={ref} type={type} className={cx('kd-icon-button', className)} aria-label={label} {...rest}>
      <Icon name={icon} />
    </button>
  );
});
