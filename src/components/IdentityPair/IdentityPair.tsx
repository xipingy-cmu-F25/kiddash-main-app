import { Avatar } from '../Avatar/Avatar';
import styles from './IdentityPair.module.css';

export interface Person {
  name: string;
  initials: string;
  avatarUrl?: string | null;
  /** e.g. “Grade 2” or “Dad · Authorized” */
  detail: string;
}

function Identity({ person }: { person: Person }) {
  return (
    <div className={styles.person}>
      <Avatar initials={person.initials} src={person.avatarUrl} />
      <strong>{person.name}</strong>
      <small>{person.detail}</small>
    </div>
  );
}

/** Child → approved guardian, always shown together. Both names stay visible. */
export function IdentityPair({ student, guardian }: { student: Person; guardian: Person }) {
  return (
    <div className={styles.pair}>
      <Identity person={student} />
      <span aria-hidden="true">→</span>
      <Identity person={guardian} />
    </div>
  );
}
