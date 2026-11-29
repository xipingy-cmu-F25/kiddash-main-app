import { Link, useParams } from 'react-router-dom';
import { figmaFrame, type RouteSpec } from './routes';
import styles from './Placeholder.module.css';

/** M0 stand-in for a route. The owning slice replaces it with the real screen. */
export function Placeholder({ route }: { route: RouteSpec }) {
  const params = useParams();
  const paramText = Object.entries(params)
    .map(([key, value]) => `${key} = ${value ?? ''}`)
    .join(' · ');

  return (
    <main className={styles.page}>
      <p className={styles.eyebrow}>{route.screens}</p>
      <h1 className={styles.title}>{route.title}</h1>
      <dl className={styles.meta}>
        <dt>Route</dt>
        <dd>
          <code>{route.path}</code>
        </dd>
        {paramText && (
          <>
            <dt>Params</dt>
            <dd>{paramText}</dd>
          </>
        )}
        <dt>Slice</dt>
        <dd>{route.slice}</dd>
        {route.frame && (
          <>
            <dt>Figma</dt>
            <dd>
              <a href={figmaFrame(route.frame)} target="_blank" rel="noreferrer">
                Frame {route.frame}
              </a>
            </dd>
          </>
        )}
      </dl>
      <p className={styles.note}>Placeholder. This screen is not built yet.</p>
      {route.path !== '/' && (
        <Link className={styles.back} to="/">
          Back to start
        </Link>
      )}
    </main>
  );
}
