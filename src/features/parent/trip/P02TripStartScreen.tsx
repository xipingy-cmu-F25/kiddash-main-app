import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { api, isApiError } from '../../../api/client';
import type { GuardianView, ParentToday, TripMode } from '../../../api/types';
import { useApi } from '../../../api/useApi';
import {
  BottomSheet,
  Button,
  Icon,
  IdentityPair,
  Notice,
  OpenRow,
  TextLink,
} from '../../../components';
import { guardianSummary, studentSummary } from '../../shared/people';
import { ApiContent } from '../../shared/ScreenStates';
import styles from '../../shared/screen.module.css';
import { ChildCard } from '../shared/ChildCard';
import parent from '../shared/parent.module.css';

/**
 * `/parent/trip/start` (nav hidden): P02 · Choose arrival updates — F(94-1321), the demo location
 * prompt — F(168-3593), and P10 · Permission declined — F(108-2506) with Location settings —
 * F(168-3606). Location sharing starts only when the parent explicitly chooses it here.
 */
export function P02TripStartScreen() {
  const state = useApi(
    () =>
      Promise.all([api.parent.getToday(), api.parent.me()]).then(([today, me]) => ({ today, me })),
    [],
  );
  return (
    <ApiContent state={state} shapes={['title', 'card', 'row', 'row']} backTo="/parent">
      {({ today, me }) =>
        today.trip?.status === 'active' || today.stage === 'picked_up' ? (
          <Navigate to="/parent" replace />
        ) : (
          <ChooseUpdates today={today} me={me} />
        )
      }
    </ApiContent>
  );
}

function ChooseUpdates({ today, me }: { today: ParentToday; me: GuardianView }) {
  const navigate = useNavigate();
  const [asking, setAsking] = useState(false);
  const [declined, setDeclined] = useState(false);
  const [settingsHelp, setSettingsHelp] = useState(false);
  const [busy, setBusy] = useState<TripMode | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { student, plan, teacher } = today;

  const start = async (mode: TripMode) => {
    setAsking(false);
    setBusy(mode);
    setError(null);
    try {
      await api.parent.startTrip(undefined, { mode });
      void navigate('/parent', { replace: true });
    } catch (err) {
      setBusy(null);
      if (isApiError(err) && err.code === 'LOCATION_DENIED') setDeclined(true);
      else if (isApiError(err) && err.code === 'ALREADY_PICKED_UP') void navigate('/parent');
      else
        setError(
          isApiError(err) && err.code === 'OFFLINE'
            ? 'You’re offline. Your trip hasn’t started.'
            : 'Your trip didn’t start. Try again.',
        );
    }
  };

  if (declined) {
    return (
      <div className={styles.stack} data-screen="P10">
        <div className={styles.intro}>
          <h1 className={styles.heading}>You can still check in.</h1>
          <p className={styles.lead}>Location access wasn’t allowed</p>
        </div>
        <ChildCard student={student} teacher={teacher.name} gate={plan.gate} />
        <Notice tone="info" title="Your location stays private.">
          <p>
            School has not been notified yet. You can send a heads-up manually, then tell school
            when you arrive.
          </p>
        </Notice>
        {error && <Notice tone="warning" role="alert" title={error} />}
        <OpenRow
          title="Use manual updates"
          subtitle="No location access needed"
          loading={busy === 'manual'}
          disabled={busy !== null}
          onClick={() => void start('manual')}
        />
        <OpenRow
          title="Location settings"
          subtitle="Allow location later in your phone settings"
          icon="pin"
          onClick={() => setSettingsHelp(true)}
        />
        {settingsHelp && (
          <Notice tone="default" role="status" title="Turn on location for this site">
            <p>
              Allow location for Kiddash in your browser or phone settings, then start the trip
              again. You can always use manual updates instead.
            </p>
          </Notice>
        )}
        <TextLink to="/parent" className={styles.back}>
          Back to pickup
        </TextLink>
      </div>
    );
  }

  return (
    <div className={styles.stack} data-screen="P02">
      <div className={styles.intro}>
        <h1 className={styles.heading}>Your trip. Your choice.</h1>
        <p className={styles.lead}>Only for today’s pickup · {plan.gate}</p>
      </div>
      <div className={styles.subtleCard}>
        <IdentityPair student={studentSummary(student)} guardian={guardianSummary(me)} />
      </div>
      <h2 className={styles.subhead}>How should school hear from you?</h2>
      {error && <Notice tone="warning" role="alert" title={error} />}
      <div className={parent.choice}>
        <OpenRow
          title="Share location for this trip"
          subtitle={`${teacher.name} gets a heads-up as you get close`}
          icon="pin"
          loading={busy === 'sharing'}
          disabled={busy !== null}
          onClick={() => setAsking(true)}
        />
        <p className={styles.caption}>Sharing stops after pickup or when you end this trip.</p>
      </div>
      <div className={parent.choice}>
        <OpenRow
          title="Use manual updates"
          subtitle="Tell school when you leave and arrive"
          icon="chat"
          loading={busy === 'manual'}
          disabled={busy !== null}
          onClick={() => void start('manual')}
        />
        <p className={styles.caption}>
          No location shared. Messages and your pickup pass still work.
        </p>
      </div>
      <TextLink to="/parent" className={styles.back}>
        Back to pickup
      </TextLink>

      <BottomSheet
        open={asking}
        onClose={() => setAsking(false)}
        title="Allow Kiddash to use your location?"
        hideTitle
      >
        <div className={parent.prompt}>
          <span className={parent.promptIcon} aria-hidden="true">
            <Icon name="pin" />
          </span>
          <h2 className={styles.title}>Allow Kiddash to use your location?</h2>
          <p className={styles.text}>
            Only during this pickup trip, so {teacher.name} knows when you’re close. Sharing stops
            after pickup or when you end this trip.
          </p>
          <div className={styles.actions}>
            <Button variant="primary" onClick={() => void start('sharing')}>
              Allow for this trip
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setAsking(false);
                setDeclined(true);
              }}
            >
              Don’t allow
            </Button>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}
