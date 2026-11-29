import { useParams } from 'react-router-dom';
import { api } from '../../../api/client';
import { useApi } from '../../../api/useApi';
import { Chip, IdentityPair, TextLink } from '../../../components';
import { guardianSummary, studentSummary } from '../../shared/people';
import { ApiContent } from '../../shared/ScreenStates';
import styles from '../../shared/screen.module.css';
import parent from '../shared/parent.module.css';

/** `/parent/history/:pickupId` — P24 · Pickup receipt — F(108-3079), also E08 — F(29-548). */
export function P24ReceiptScreen() {
  const { pickupId = '' } = useParams();
  const receipt = useApi(() => api.parent.getReceipt(pickupId), [pickupId]);
  return (
    <ApiContent
      state={receipt}
      shapes={['title', 'card', 'row', 'row']}
      backTo="/parent/history"
      backLabel="Back to pickup history"
    >
      {(pickup) => (
        <div className={styles.stack} data-screen="P24">
          <Chip tone="successSoft">✓ Handoff confirmed</Chip>
          <div className={styles.intro}>
            <h1 className={styles.heading}>Safely together.</h1>
            <p className={styles.lead}>Pickup confirmed · {pickup.dayTimeLabel}</p>
          </div>
          <div className={styles.subtleCard}>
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
          <p className={styles.caption}>Location sharing ended with this pickup.</p>
          <div className={parent.links}>
            <TextLink to="/parent/history">Back to history</TextLink>
            <TextLink to="/parent">Back to pickup</TextLink>
          </div>
        </div>
      )}
    </ApiContent>
  );
}
