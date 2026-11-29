import { useNavigate } from 'react-router-dom';
import type { HandoffResult } from '../../../api/types';
import { Button, Chip, Notice } from '../../../components';
import styles from '../../shared/screen.module.css';

/**
 * T07 · Handoff complete — F(19-596). Shown on the Pickup tab (with nav) right after
 * confirmHandoff succeeds. Counts on the board below come from the API (13 / 7), never from here.
 */
export function T07HandoffComplete({ result }: { result: HandoffResult }) {
  const navigate = useNavigate();
  const { pickup, counts, nextInQueue } = result;
  const child = pickup.student.firstName;
  return (
    <section className={styles.card} role="status" aria-label="Handoff recorded">
      <Chip tone="successSoft">✓ Handoff recorded</Chip>
      <div className={styles.intro}>
        <h2 className={styles.title}>{child} is picked up.</h2>
        <p className={styles.lead}>
          {pickup.guardian.label} · {pickup.dayTimeLabel}
        </p>
      </div>
      <p className={styles.text}>
        {counts.remaining} {counts.remaining === 1 ? 'child' : 'children'} still at school. {child}{' '}
        has moved to pickup history.
        {result.locationSharingEnded && ' Parent location sharing has ended.'}
      </p>
      {nextInQueue && (
        <Notice title={`Next: ${nextInQueue.student.displayName}`}>
          <p>
            {nextInQueue.guardian.name} · {nextInQueue.waitingSince}
          </p>
        </Notice>
      )}
      {/* “Scan pickup code” is the pinned main action of the Pickup tab right below. */}
      <Button
        variant="outline"
        size="compact"
        onClick={() => navigate(`/teacher/history/${pickup.id}`)}
      >
        View pickup record
      </Button>
    </section>
  );
}
