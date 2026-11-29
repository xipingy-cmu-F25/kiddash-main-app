import logoUrl from '../../assets/brand/kiddash-logo.svg';
import styles from './Logo.module.css';

/** Official logo. Keep 2048 : 636, minimum width 128 px; never stretch, shadow or rebuild it in a font. */
export function Logo({ size = 'header' }: { size?: 'header' | 'large' }) {
  return (
    <img className={size === 'large' ? styles.large : styles.header} src={logoUrl} alt="Kiddash" />
  );
}
