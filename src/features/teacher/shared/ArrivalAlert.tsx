import { Link } from 'react-router-dom';
import type { AttentionItem } from '../../../api/types';
import { Avatar, IconButton } from '../../../components';
import { familyPhrase } from '../../shared/people';
import styles from './ArrivalAlert.module.css';
import type { RespondRequest } from './respondRequest';

/**
 * Tells a teacher who is on another tab that a family is approaching or at the gate.
 * Sits just above the bottom nav and is announced politely. “Reply →” opens the same T19 sheet
 * as the card on Pickup. Dismissing only hides the alert: the family stays in Needs attention.
 */
export function ArrivalAlert({
  arrivals,
  onDismiss,
}: {
  arrivals: AttentionItem[];
  onDismiss: () => void;
}) {
  const latest = arrivals[0];
  const more = arrivals.length - 1;
  return (
    // The live region stays mounted while empty so the first alert is announced too.
    <div role="status" aria-live="polite" className={styles.region}>
      {latest && (
        <div className={styles.alert}>
          <Avatar initials={latest.student.initials} src={latest.student.avatarUrl} />
          <div className={styles.text}>
            <p className={styles.title}>
              {familyPhrase(latest.student, latest.guardian)} is{' '}
              {latest.kind === 'arrived' ? 'here' : 'almost here'}.
            </p>
            <p className={styles.detail}>
              {latest.guardian?.label}
              {latest.detail ? ` · ${latest.detail}` : ''}
              {more > 0 ? ` · ${more} more waiting` : ''}
            </p>
          </div>
          <Link
            className={styles.action}
            to="/teacher"
            state={{ respondTo: latest.student.id } satisfies RespondRequest}
            onClick={onDismiss}
          >
            Reply →
          </Link>
          <IconButton icon="close" label="Dismiss alert" onClick={onDismiss} />
        </div>
      )}
    </div>
  );
}
