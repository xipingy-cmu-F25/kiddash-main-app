import type { ButtonHTMLAttributes } from 'react';
import { Link } from 'react-router-dom';
import { cx } from '../cx';
import { Icon } from '../Icon/Icon';
import type { IconName } from '../Icon/iconNames';
import { Spinner } from '../Spinner/Spinner';
import styles from './OpenRow.module.css';

interface OpenRowBase {
  title: string;
  subtitle?: string;
  /** Leading icon in a round badge. The trailing honey arrow is always shown. */
  icon?: IconName;
  /** Shows a spinner in place of the arrow and blocks repeat taps. */
  loading?: boolean;
}

export type OpenRowProps = OpenRowBase &
  (
    | ({ to?: undefined } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'title'>)
    | { to: string; disabled?: undefined; onClick?: undefined }
  );

/**
 * Figma “Journey action / Open row”: a 72px chunky row where the whole row is the button
 * (or a link with `to`). Title + subtitle, honey arrow on the right.
 */
export function OpenRow({ title, subtitle, icon, loading = false, ...rest }: OpenRowProps) {
  const inner = (
    <>
      {icon && (
        <span className={styles.badge} aria-hidden="true">
          <Icon name={icon} />
        </span>
      )}
      <span className={styles.text}>
        <span className={styles.title}>{title}</span>
        {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
      </span>
      <span className={styles.go} aria-hidden="true">
        {loading ? <Spinner /> : <Icon name="arrow" />}
      </span>
    </>
  );
  if (rest.to !== undefined) {
    return (
      <Link to={rest.to} className={styles.row}>
        {inner}
      </Link>
    );
  }
  const { className, disabled, type = 'button', ...button } = rest;
  return (
    <button
      type={type}
      className={cx(styles.row, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...button}
    >
      {inner}
    </button>
  );
}
