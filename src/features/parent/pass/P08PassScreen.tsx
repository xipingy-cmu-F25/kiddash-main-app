import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { api, isApiError } from '../../../api/client';
import type { GuardianView, ParentToday, PassView } from '../../../api/types';
import { useApi } from '../../../api/useApi';
import { PinnedAction } from '../../../app/AppShell';
import {
  Avatar,
  Chip,
  Icon,
  Notice,
  OpenRow,
  PickupPass,
  SlideToConfirm,
  TextLink,
} from '../../../components';
import { LoadingState } from '../../shared/ScreenStates';
import styles from '../../shared/screen.module.css';
import { journeyCopy } from '../journey/journeyCopy';
import parent from '../shared/parent.module.css';

/**
 * `/parent/pass` (opened after “I’m at school”; no tab of its own): P08 · Pickup code — F(94-1797), P27 / E07 · Refresh pickup code —
 * F(168-3657), P25 · Pickup code unavailable — F(108-3153). The QR encodes the API `qrPayload`,
 * which the teacher's scanner (T05) reads. Showing the pass never records a pickup. Before the
 * family taps “I’m at school” there is no code (NOT_CHECKED_IN): the screen offers the check-in.
 */
export function P08PassScreen() {
  const state = useApi(async () => {
    const [today, me] = await Promise.all([api.parent.getToday(), api.parent.me()]);
    if (today.stage === 'picked_up') return { today, me, pass: null };
    try {
      return { today, me, pass: await api.parent.getPass() };
    } catch (err) {
      if (isApiError(err) && err.code === 'NOT_CHECKED_IN') return { today, me, pass: null };
      throw err;
    }
  }, []);
  if (state.data) {
    const { today, me, pass } = state.data;
    // Handed off: the code is spent, so go back to the Pickup tab (“Together again.”).
    if (today.stage === 'picked_up') return <Navigate to="/parent" replace />;
    if (!pass) return <CheckInFirst me={me} onDone={state.reload} />;
    return <Pass pass={pass} today={today} />;
  }
  if (state.error)
    return <Unavailable offline={state.error.code === 'OFFLINE'} onRetry={state.reload} />;
  return <LoadingState shapes={['title', 'row', 'card']} label="Loading your code" />;
}

function Pass({ pass, today }: { pass: PassView; today: ParentToday }) {
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { student } = pass;
  const approval = `On ${student.firstName}’s approved pickup list`;

  if (pass.status !== 'active') {
    const refresh = async () => {
      setRefreshing(true);
      setError(null);
      try {
        await api.parent.refreshPass();
      } catch (err) {
        setError(
          isApiError(err) && err.code === 'OFFLINE'
            ? 'You’re offline. Connect, then refresh your pass.'
            : 'We couldn’t refresh your pass. Try again.',
        );
      } finally {
        setRefreshing(false);
      }
    };
    return (
      <>
        <div className={styles.stack} data-screen="P27">
          <Chip tone="warning">Pass expired</Chip>
          <div className={styles.intro}>
            <h1 className={styles.heading}>Let’s get a new pass.</h1>
            <p className={styles.lead}>
              {student.firstName}’s approved pickup details haven’t changed.
            </p>
          </div>
          <PickupPass
            payload={pass.qrPayload}
            code={pass.code}
            guardianLabel={pass.guardian.label}
            approval={approval}
            status={pass.status}
          />
          <p className={styles.text}>
            Stay at the {pass.gate}. The teacher still needs to verify your new pass before the
            handoff.
          </p>
          {error && <Notice tone="warning" role="alert" title={error} />}
        </div>
        <PinnedAction>
          <OpenRow
            title="Refresh pickup code"
            subtitle="Show the refreshed code"
            icon="qr"
            loading={refreshing}
            onClick={() => void refresh()}
          />
        </PinnedAction>
      </>
    );
  }

  const status = journeyCopy(today).passStatus;
  return (
    <div className={styles.stack} data-screen="P08">
      <div className={styles.intro}>
        <h1 className={styles.heading}>Your pickup code.</h1>
        <p className={styles.lead}>
          {student.displayName} · Today · {pass.gate}
        </p>
      </div>
      <p className={parent.preview} role="status">
        <Icon name="pickup" />
        {status}
      </p>
      <PickupPass
        payload={pass.qrPayload}
        code={pass.code}
        guardianLabel={pass.guardian.label}
        approval={approval}
        status={pass.status}
      />
      <p className={styles.caption}>
        Show this to the teacher. Pickup is recorded only after the teacher confirms the handoff.
      </p>
      <TextLink to="/parent" className={styles.center}>
        Back to pickup
      </TextLink>
    </div>
  );
}

function Unavailable({ offline, onRetry }: { offline: boolean; onRetry: () => void }) {
  return (
    <>
      <div className={styles.stack} data-screen="P25">
        <div className={styles.intro}>
          <h1 className={styles.heading}>Let’s get your pass.</h1>
          <p className={styles.lead}>{offline ? 'You’re offline' : 'Something went wrong'}</p>
        </div>
        <div className={parent.unavailable}>
          <Icon name="qr" />
          <p className={styles.subhead}>Pickup code unavailable</p>
        </div>
        <Notice tone="warning" role="alert" title="Your code couldn’t load.">
          <p>
            Check your connection and try again. If it still won’t load, ask the school office at
            the gate.
          </p>
        </Notice>
      </div>
      <PinnedAction>
        <div className={styles.tight}>
          <OpenRow title="Try again" subtitle="Load your pickup code" onClick={onRetry} />
          <div className={parent.links}>
            <TextLink to="/parent/chat">Message teacher</TextLink>
            <TextLink to="/parent">Back to pickup</TextLink>
          </div>
        </div>
      </PinnedAction>
    </>
  );
}

/** No code yet: the pickup code appears only after “I’m at school” (copy guessed, Q27 note). */
function CheckInFirst({ me, onDone }: { me: GuardianView; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const checkIn = async () => {
    setBusy(true);
    setError(null);
    try {
      await api.parent.checkIn();
      onDone();
    } catch (err) {
      setError(
        isApiError(err) && err.code === 'OFFLINE'
          ? 'You’re offline. School hasn’t been told yet. Try again when you’re connected.'
          : 'That didn’t go through. Try again.',
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <div className={styles.stack} data-screen="P08-locked">
        <div className={styles.intro}>
          <h1 className={styles.heading}>Your pickup code.</h1>
          <p className={styles.lead}>It shows when you’re at school.</p>
        </div>
        <div className={parent.unavailable}>
          <Icon name="qr" />
          <p className={styles.subhead}>Slide “I’m at school” when you get to the gate</p>
        </div>
        {error && <Notice tone="warning" role="alert" title={error} />}
      </div>
      <PinnedAction>
        <div className={styles.tight}>
          <SlideToConfirm
            title="I’m at school"
            knob={<Avatar initials={me.initials} src={me.avatarUrl} />}
            loading={busy}
            onConfirm={() => void checkIn()}
          />
          <div className={parent.links}>
            <TextLink to="/parent/chat">Message teacher</TextLink>
            <TextLink to="/parent">Back to pickup</TextLink>
          </div>
        </div>
      </PinnedAction>
    </>
  );
}
