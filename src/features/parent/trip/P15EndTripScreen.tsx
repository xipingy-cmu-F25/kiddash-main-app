import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { api, isApiError } from '../../../api/client';
import type { GuardianView, ParentToday } from '../../../api/types';
import { useApi } from '../../../api/useApi';
import { PinnedAction } from '../../../app/AppShell';
import { Button, IdentityPair, Notice } from '../../../components';
import { guardianSummary, studentSummary } from '../../shared/people';
import { ApiContent } from '../../shared/ScreenStates';
import styles from '../../shared/screen.module.css';

/**
 * `/parent/trip/end` (nav hidden) — P15 · End trip confirmation — F(94-2615). The safe action
 * (“Keep trip active”) comes first. Ending never cancels the pickup authorization → P16.
 */
export function P15EndTripScreen() {
  const state = useApi(
    () =>
      Promise.all([api.parent.getToday(), api.parent.me()]).then(([today, me]) => ({ today, me })),
    [],
  );
  return (
    <ApiContent state={state} shapes={['title', 'card', 'row']} backTo="/parent">
      {({ today, me }) => <Confirm today={today} me={me} />}
    </ApiContent>
  );
}

function Confirm({ today, me }: { today: ParentToday; me: GuardianView }) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const trip = today.trip?.status === 'active' ? today.trip : null;
  if (!trip && !busy) return <Navigate to="/parent" replace />;
  const { student, teacher } = today;

  const end = async () => {
    if (!trip) return;
    setBusy(true);
    setError(null);
    try {
      await api.parent.endTrip(trip.id);
      void navigate('/parent', { replace: true });
    } catch (err) {
      setBusy(false);
      setError(
        isApiError(err) && err.code === 'OFFLINE'
          ? 'You’re offline. Your trip is still active.'
          : 'The trip didn’t end. Try again.',
      );
    }
  };

  return (
    <>
      <div className={styles.stack} data-screen="P15">
        <div className={styles.intro}>
          <h1 className={styles.heading}>End this pickup trip?</h1>
          <p className={styles.lead}>{student.displayName} is still at school</p>
        </div>
        <div className={styles.subtleCard}>
          <IdentityPair student={studentSummary(student)} guardian={guardianSummary(me)} />
        </div>
        <p className={styles.text}>
          Location sharing will stop and {teacher.name} will see that your arrival request has
          ended.
        </p>
        <Notice tone="info">
          <p>
            {student.firstName} stays on the school’s remaining list. You can start a new trip any
            time.
          </p>
        </Notice>
        {error && <Notice tone="warning" role="alert" title={error} />}
      </div>
      <PinnedAction>
        <div className={styles.actions}>
          <Button
            variant="primary"
            disabled={busy}
            onClick={() => void navigate('/parent/trip/options')}
          >
            Keep trip active
          </Button>
          <Button
            variant="outline"
            size="compact"
            loading={busy}
            loadingLabel="Ending…"
            onClick={() => void end()}
          >
            End trip
          </Button>
        </div>
      </PinnedAction>
    </>
  );
}
