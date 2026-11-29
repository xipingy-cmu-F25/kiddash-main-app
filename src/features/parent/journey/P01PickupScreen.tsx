import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../../api/client';
import { errorMessage } from '../../../api/errorMessage';
import { useApi } from '../../../api/useApi';
import {
  AppShell,
  ArrivalStatus,
  Avatar,
  JourneyScene,
  MessageBubble,
  Notice,
  OpenRow,
  ParentNav,
  Skeleton,
  Stack,
  Text,
  TextLink,
} from '../../../components';
import { ParentHeader } from '../ParentHeader';
import { journeyCopy } from './journeyCopy';

/**
 * `/parent` — the Pickup tab: P01, P03–P07, P04a, P04b, P09, P11, P12, P16, chosen by `getToday().stage`.
 * Layout is always heading → JourneyScene → context text → primary open row → two links.
 */
export function P01PickupScreen() {
  const navigate = useNavigate();
  const today = useApi(() => api.parent.getToday(), []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const data = today.data;

  /** One backend call at a time; the screen updates from the subscription refetch. */
  const run = async (work: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await work();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (!data) {
    return (
      <AppShell header={<ParentHeader />} nav={<ParentNav current="Pickup" />}>
        {today.error != null ? (
          <Notice kind="warning" role="alert" title="We couldn’t load today’s pickup.">
            {errorMessage(today.error)}
          </Notice>
        ) : (
          <Stack>
            <Skeleton shape="title" label="Loading pickup…" />
            <Skeleton shape="card" count={2} />
            <Skeleton shape="row" />
          </Stack>
        )}
      </AppShell>
    );
  }

  const copy = journeyCopy(data);
  const trip = data.trip?.status === 'active' ? data.trip : null;
  const teacher = data.teacher.name;
  const gate = data.plan.gate;
  const reply =
    trip && data.teacherReply && data.latestTeacherMessage ? data.latestTeacherMessage : null;

  return (
    <AppShell header={<ParentHeader />} nav={<ParentNav current="Pickup" />}>
      <Stack data-screen={copy.screen}>
        <div>
          <Text as="h1" variant="heading">
            {copy.heading}
          </Text>
          <Text muted>{copy.subtitle}</Text>
        </div>
        {error && (
          <Notice kind="warning" role="alert">
            {error}
          </Notice>
        )}

        <JourneyScene
          state={copy.scene}
          title={copy.sceneTitle}
          subtitle={copy.sceneSubtitle}
          etaMinutes={copy.eta}
          etaLabel={`min to ${gate}`}
        />
        {data.stage !== 'picked_up' && <ArrivalStatus state={copy.sharing} />}
        {copy.body && <Text muted>{copy.body}</Text>}

        {reply && data.teacherReply && (
          <Stack direction="row" gap={12} align="start">
            <Avatar initials={data.teacher.initials} tone="sky" />
            <MessageBubble meta={`${teacher} · ${reply.timeLabel}`} kind={data.teacherReply.type}>
              {reply.text}
            </MessageBubble>
          </Stack>
        )}

        {(data.stage === 'not_started' || data.stage === 'trip_ended') && (
          <OpenRow
            title="Start pickup"
            subtitle={`Let ${teacher} know you’re on your way`}
            onClick={() => navigate('/parent/trip/start')}
          />
        )}
        {data.stage === 'manual_ready' && trip && (
          <OpenRow
            title="Send “I’m on my way”"
            subtitle="Notify school for this pickup"
            disabled={busy}
            onClick={() => run(() => api.parent.sendOnMyWay(trip.id))}
          />
        )}
        {(data.stage === 'on_the_way' || data.stage === 'approaching') && trip && (
          <OpenRow
            title={`I’m at the ${gate}`}
            subtitle={
              trip.mode === 'manual'
                ? 'Send your arrival without sharing location'
                : data.teacherReply
                  ? 'Confirm only when you have arrived'
                  : 'Tap when you have actually arrived'
            }
            disabled={busy}
            onClick={() => run(() => api.parent.markArrived(trip.id))}
          />
        )}
        {data.stage === 'arrived' && (
          <OpenRow
            title="Show pickup pass"
            subtitle={
              data.teacherReply?.type === 'wait'
                ? 'Have it ready while you wait'
                : data.teacherReply
                  ? 'Let the teacher scan it'
                  : 'Keep it ready for the teacher'
            }
            onClick={() => navigate('/parent/pass')}
          />
        )}
        {data.stage === 'picked_up' && data.pickup && (
          <OpenRow
            title="See pickup receipt"
            subtitle={`${data.student.displayName} · ${data.pickup.guardian.name} · ${data.pickup.timeLabel}`}
            onClick={() => navigate(`/parent/history/${data.pickup!.id}`)}
          />
        )}

        <Stack direction="row" justify="between" wrap>
          {data.stage === 'not_started' ||
          data.stage === 'on_the_way' ||
          (data.stage === 'approaching' && !data.teacherReply) ? (
            <TextLink flush to="/parent/late">
              Running late?
            </TextLink>
          ) : (
            <TextLink flush to={`/parent/chat/${data.conversationId}`}>
              Message teacher
            </TextLink>
          )}
          {trip ? (
            <TextLink flush to="/parent/trip/options">
              Trip options
            </TextLink>
          ) : data.stage === 'picked_up' ? (
            <TextLink flush to="/parent/history">
              Pickup history
            </TextLink>
          ) : (
            <TextLink flush to="/parent/pass">
              View pickup pass
            </TextLink>
          )}
        </Stack>
      </Stack>
    </AppShell>
  );
}
