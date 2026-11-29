import { useParams } from 'react-router-dom';
import { api } from '../../../api/client';
import { useApi } from '../../../api/useApi';
import { Chip, IdentityPair, TextLink } from '../../../components';
import { guardianSummary, studentSummary } from '../../shared/people';
import { ApiContent } from '../../shared/ScreenStates';
import styles from '../../shared/screen.module.css';

/** Teacher pickup receipt — F(169-9475) — `/teacher/history/:pickupId`. */
export function TeacherReceiptScreen() {
  const { pickupId = '' } = useParams();
  const record = useApi(() => api.teacher.getPickupRecord(pickupId), [pickupId]);
  return (
    <>
      <TextLink to="/teacher/history" className={styles.back}>
        ‹ Back to pickup history
      </TextLink>
      <ApiContent
        state={record}
        shapes={['title', 'card', 'row', 'row']}
        backTo="/teacher/history"
        backLabel="View pickup history"
      >
        {(pickup) => (
          <div className={styles.stack}>
            <Chip tone="successSoft">✓ Handoff recorded</Chip>
            <div className={styles.intro}>
              <h1 className={styles.heading}>{pickup.student.firstName} is picked up.</h1>
              <p className={styles.lead}>Pickup confirmed · {pickup.dayTimeLabel}</p>
            </div>
            <div className={styles.card}>
              <IdentityPair
                student={studentSummary(pickup.student)}
                guardian={guardianSummary(pickup.guardian)}
              />
            </div>
            <dl className={styles.details}>
              <div>
                <dt>Picked up by</dt>
                <dd>{pickup.guardian.label}</dd>
              </div>
              <div>
                <dt>Confirmed by</dt>
                <dd>{pickup.confirmedBy}</dd>
              </div>
              <div>
                <dt>Pickup location</dt>
                <dd>{pickup.gate}</dd>
              </div>
              <div>
                <dt>Identity check</dt>
                <dd>{pickup.identityCheck}</dd>
              </div>
            </dl>
          </div>
        )}
      </ApiContent>
    </>
  );
}
