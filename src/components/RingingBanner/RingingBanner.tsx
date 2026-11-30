import { Link } from 'react-router-dom';
import styles from './RingingBanner.module.css';

/**
 * Teacher banner on every tab while a late pickup rings (demo-scenario step 7). The text comes
 * from the API (`getRinging().banner`), already merged when several items ring at once.
 */
export function RingingBanner({ text, to = '/teacher' }: { text: string; to?: string }) {
  return (
    <div className={styles.banner} role="status" aria-live="polite">
      <span className={styles.dot} aria-hidden="true" />
      <Link to={to} className={styles.link}>
        <span>{text}</span>
        <span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}
