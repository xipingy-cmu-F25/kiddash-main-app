import { Link } from 'react-router-dom';
import styles from './Placeholder.module.css';

export function NotFound() {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Page not found</h1>
      <Link className={styles.back} to="/">
        Back to start
      </Link>
    </main>
  );
}
