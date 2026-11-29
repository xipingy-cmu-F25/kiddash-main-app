import styles from './Spinner.module.css';

/** Decorative spinner. The surrounding control announces the busy state. */
export function Spinner() {
  return <span className={styles.spinner} aria-hidden="true" />;
}
