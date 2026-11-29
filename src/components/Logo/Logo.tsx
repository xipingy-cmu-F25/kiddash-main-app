import logoUrl from '../../assets/brand/kiddash-logo.svg?url';
import { cx } from '../cx';
import styles from './Logo.module.css';

/** Official logo (Figma 402-1285). Keeps 2048 : 636, never below 128px wide. */
export function Logo({ className }: { className?: string }) {
  return (
    <img
      className={cx(styles.logo, className)}
      src={logoUrl}
      alt="Kiddash"
      width={128}
      height={40}
    />
  );
}
