import logoUrl from '@/assets/kiddash-logo.svg';
import { cx } from '@/utils/cx';
import './Logo.css';

/** Official logo. Keep 2048 : 636, minimum width 128 px, clear space ≥ ¼ of its height. */
export function Logo({ width = 128, className }: { width?: number; className?: string }) {
  return <img className={cx('kd-logo', className)} style={{ width: `${width / 16}rem` }} src={logoUrl} alt="Kiddash" />;
}
