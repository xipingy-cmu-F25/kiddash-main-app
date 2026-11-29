import { useState } from 'react';
import { api, isApiError } from '../../../api/client';
import type { GuardianView, ParentToday } from '../../../api/types';
import { useApi } from '../../../api/useApi';
import { PinnedAction } from '../../../app/AppShell';
import {
  Avatar,
  Chip,
  JourneyScene,
  MessageBubble,
  Notice,
  OpenRow,
  TextLink,
} from '../../../components';
import { ApiContent } from '../../shared/ScreenStates';
import styles from '../../shared/screen.module.css';
import parent from '../shared/parent.module.css';
import { journeyCopy, sharingLabel } from './journeyCopy';

/**
 * `/parent` — the Pickup tab: P01, P03–P07, P04a, P04b, P09, P11, P12, P16, chosen by
 * `getToday().stage` (product-spec §5.1). Heading → JourneyScene → context → main open row →
 * two links. The open row stays pinned at the bottom.
 */
export function P01PickupScreen() {
  const state = useApi(
    () =>
      Promise.all([api.parent.getToday(), api.parent.me()]).then(([today, me]) => ({ today, me })),
    [],
  );
  return (
    <ApiContent state={state} shapes={['title', 'card', 'row', 'row']} backTo="/parent">
      {({ today, me }) => <Journey today={today} me={me} />}
    </ApiContent>
  );
}

function Journey({ today, me }: { today: ParentToday; me: GuardianView }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const copy = journeyCopy(today);
  const trip = today.trip?.status === 'active' ? today.trip : null;
  const { teacher, plan, student, stage } = today;
  const reply = trip && today.teacherReply ? today.latestTeacherMessage : null;
  const chip = sharingLabel(copy.sharing);

  /** One backend call at a time; the screen updates from the subscription refetch. */
  const run = async (work: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await work();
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

  const action = (() => {
    if (stage === 'not_started' || stage === 'trip_ended')
      return (
        <OpenRow
          title="Start today’s pickup"
          subtitle="Choose sharing or manual updates"
          to="/parent/trip/start"
        />
      );
    if (stage === 'manual_ready' && trip)
      return (
        <OpenRow
          title="I’m on my way"
          subtitle={`Send ${teacher.name} a heads-up`}
          loading={busy}
          onClick={() => void run(() => api.parent.sendOnMyWay(trip.id))}
        />
      );
    if ((stage === 'on_the_way' || stage === 'approaching') && trip)
      return (
        <OpenRow
          title={`I’m at the ${plan.gate}`}
          subtitle="Tap when you’re at the gate"
          loading={busy}
          onClick={() => void run(() => api.parent.markArrived(trip.id))}
        />
      );
    if (stage === 'arrived')
      return (
        <OpenRow
          title="Show pickup pass"
          subtitle={`${teacher.name} scans it at the gate`}
          icon="qr"
          to="/parent/pass"
        />
      );
    if (stage === 'picked_up' && today.pickup)
      return (
        <OpenRow
          title="View pickup receipt"
          subtitle={`${today.pickup.guardian.label} · ${today.pickup.timeLabel}`}
          to={`/parent/history/${today.pickup.id}`}
        />
      );
    return null;
  })();

  const chatLink = <TextLink to={`/parent/chat/${today.conversationId}`}>Message teacher</TextLink>;
  const lateLink = <TextLink to="/parent/late">Running late?</TextLink>;
  const optionsLink = <TextLink to="/parent/trip/options">Trip options</TextLink>;
  const passLink = <TextLink to="/parent/pass">View pickup pass</TextLink>;
  // The two links under the open row, per Figma frame (P09 swaps Figma's pair, see Q17).
  const [left, right] =
    copy.screen === 'P01'
      ? [lateLink, passLink]
      : copy.screen === 'P11'
        ? [<TextLink to="/parent/trip/options">Back to options</TextLink>, passLink]
        : copy.screen === 'P04a' || copy.screen === 'P04b' || copy.screen === 'P05'
          ? [chatLink, optionsLink]
          : copy.screen === 'P09'
            ? [chatLink, <TextLink to="/parent/history">Pickup history</TextLink>]
            : copy.screen === 'P16'
              ? [chatLink, passLink]
              : [lateLink, trip ? optionsLink : passLink];

  return (
    <>
      <div className={styles.stack} data-screen={copy.screen}>
        <div className={styles.intro}>
          <h1 className={styles.heading}>{copy.heading}</h1>
          <p className={styles.lead}>{copy.subtitle}</p>
        </div>
        <JourneyScene
          state={copy.scene}
          title={copy.sceneTitle}
          subtitle={copy.sceneSubtitle}
          etaMinutes={copy.eta}
          etaLabel={`min to ${plan.gate}`}
          status={chip && <Chip tone={copy.sharing === 'sharing' ? 'info' : 'subtle'}>{chip}</Chip>}
          traveller={{ initials: me.initials, avatarUrl: me.avatarUrl }}
          child={{ initials: student.initials, avatarUrl: student.avatarUrl }}
        />
        {copy.body.length > 0 && (
          <div className={styles.tight} role="status">
            {copy.body.map((line) => (
              <p key={line} className={styles.text}>
                {line}
              </p>
            ))}
          </div>
        )}
        {reply && (
          <div className={parent.reply} role="status">
            <Avatar initials={teacher.initials} size="small" />
            <MessageBubble sender={teacher.name} time={reply.relativeLabel}>
              {reply.text}
            </MessageBubble>
          </div>
        )}
        {error && <Notice tone="warning" role="alert" title={error} />}
      </div>
      <PinnedAction>
        <div className={styles.tight}>
          {action}
          <div className={parent.links}>
            <span>{left}</span>
            <span>{right}</span>
          </div>
        </div>
      </PinnedAction>
    </>
  );
}
