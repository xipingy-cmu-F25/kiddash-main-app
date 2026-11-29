import { Avatar } from '../Avatar/Avatar';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden';
import styles from './IdentityPair.module.css';

export interface PersonSummary {
  name: string;
  initials: string;
  avatarUrl?: string | null;
  /** e.g. “Grade 2” or “Dad · Authorized” */
  detail: string;
}

function Person({ person, role }: { person: PersonSummary; role: string }) {
  return (
    <div className={styles.person}>
      <Avatar initials={person.initials} src={person.avatarUrl} />
      <span className={styles.name}>
        <VisuallyHidden>{role} </VisuallyHidden>
        {person.name}
      </span>
      <span className={styles.detail}>{person.detail}</span>
    </div>
  );
}

/**
 * Child + approved guardian, always shown together (product-spec §2 rule 3). Both names stay
 * visible and wrap; never truncate.
 */
export function IdentityPair({
  student,
  guardian,
}: {
  student: PersonSummary;
  guardian: PersonSummary;
}) {
  return (
    <div className={styles.pair}>
      <Person person={student} role="Child:" />
      <span className={styles.arrow} aria-hidden="true">
        →
      </span>
      <Person person={guardian} role="Picked up by:" />
    </div>
  );
}
