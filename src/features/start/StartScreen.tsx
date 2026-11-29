import { Link } from 'react-router-dom';
import { Placeholder } from '../../app/Placeholder';
import type { RouteSpec } from '../../app/routes';
import styles from './StartScreen.module.css';

/**
 * M0 placeholder for the start page (product-spec §3.1). M1 replaces this with the
 * login-style page: Teacher / Parent switch, demo account card, "Continue as …".
 */
export function StartScreen({ route }: { route: RouteSpec }) {
  return (
    <>
      <Placeholder route={route} />
      <nav aria-label="Demo roles" className={styles.links}>
        <Link to="/teacher">Teacher · Ms. Chen</Link>
        <Link to="/parent">Parent · David Han</Link>
        <Link to="/dev">Demo controls</Link>
      </nav>
    </>
  );
}
