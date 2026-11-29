import { useState } from 'react';
import { api, formatTime, isApiError } from '../../../api/client';
import type { MessageView, ParentToday } from '../../../api/types';
import { useApi } from '../../../api/useApi';
import { PinnedAction } from '../../../app/AppShell';
import {
  Icon,
  MessageBubble,
  Notice,
  OpenRow,
  SegmentedControl,
  TextLink,
} from '../../../components';
import { ApiContent } from '../../shared/ScreenStates';
import styles from '../../shared/screen.module.css';
import { ChildCard } from '../shared/ChildCard';
import parent from '../shared/parent.module.css';

type Minutes = '10' | '20' | '30';
const OPTIONS = [
  { value: '10' as const, label: '10 min' },
  { value: '20' as const, label: '20 min' },
  { value: '30' as const, label: '30 min' },
];

type Result =
  | { kind: 'sent'; message: MessageView; tripActive: boolean }
  | { kind: 'failed'; message: MessageView };

/**
 * `/parent/late` — P20 · Late update composer — F(94-2378) → P21 · before departure —
 * F(94-2452) / P22 · trip active — F(108-2952). A failed send keeps the draft: P26 · Message not
 * sent — F(108-3224) / E10. Sending never starts a trip or turns on location sharing.
 */
export function P20LateScreen() {
  const today = useApi(() => api.parent.getToday(), []);
  return (
    <ApiContent state={today} shapes={['title', 'row', 'row', 'card']} backTo="/parent">
      {(data) => <LateUpdate today={data} />}
    </ApiContent>
  );
}

function LateUpdate({ today }: { today: ParentToday }) {
  const [minutes, setMinutes] = useState<Minutes>('20');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const { student, teacher, plan } = today;
  const tripActive = today.trip?.status === 'active';

  const attempt = async (send: () => Promise<MessageView>) => {
    setBusy(true);
    setError(null);
    try {
      setResult({ kind: 'sent', message: await send(), tripActive });
    } catch (err) {
      const draft =
        isApiError(err) && err.code === 'MESSAGE_NOT_SENT'
          ? (err.details.message as MessageView | undefined)
          : undefined;
      if (draft) setResult({ kind: 'failed', message: draft });
      else setError('Your update didn’t send. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const card = <ChildCard student={student} teacher={teacher.name} gate={plan.gate} />;

  if (result?.kind === 'sent') {
    const expected =
      result.message.pickupChange?.type === 'late' ? result.message.pickupChange.expectedAt : null;
    return (
      <>
        <div className={styles.stack} data-screen={result.tripActive ? 'P22' : 'P21'}>
          <div className={styles.intro}>
            <h1 className={styles.heading}>Update delivered.</h1>
            <p className={styles.lead}>
              {student.displayName}
              {expected && ` · Expected at ${formatTime(expected)}`}
            </p>
          </div>
          {card}
          <MessageBubble sender="You" time={result.message.timeLabel} outgoing>
            {result.message.text}
          </MessageBubble>
          <Notice
            tone="info"
            role="status"
            title={
              result.tripActive
                ? 'Your pickup trip is still active.'
                : 'Your pickup trip hasn’t started.'
            }
          >
            <p>
              {result.tripActive
                ? 'This message has not changed your location-sharing choice.'
                : 'Sending this message does not turn on location sharing.'}
            </p>
          </Notice>
        </div>
        <PinnedAction>
          <div className={styles.tight}>
            {result.tripActive ? (
              <OpenRow
                title="Back to your trip"
                subtitle={`${teacher.name} has your update`}
                to="/parent"
              />
            ) : (
              <OpenRow
                title="Start today’s pickup"
                subtitle="Choose sharing or manual updates"
                to="/parent/trip/start"
              />
            )}
            <div className={parent.links}>
              {result.tripActive ? (
                <button type="button" className={parent.linkButton} onClick={() => setResult(null)}>
                  Edit update
                </button>
              ) : (
                <TextLink to="/parent">Back to pickup</TextLink>
              )}
              <TextLink to={`/parent/chat/${today.conversationId}`}>View conversation</TextLink>
            </div>
          </div>
        </PinnedAction>
      </>
    );
  }

  if (result?.kind === 'failed') {
    const failed = result.message;
    return (
      <>
        <div className={styles.stack} data-screen="P26">
          <div className={styles.intro}>
            <h1 className={styles.heading}>Your update didn’t send.</h1>
            <p className={styles.lead}>{teacher.name} hasn’t received it</p>
          </div>
          {card}
          <MessageBubble sender="You" time={failed.timeLabel} outgoing failed>
            {failed.text}
          </MessageBubble>
          <Notice tone="warning" role="alert">
            <p>Your draft is saved. Check your connection, then try again.</p>
          </Notice>
        </div>
        <PinnedAction>
          <div className={styles.tight}>
            <OpenRow
              title="Try sending again"
              subtitle={`To ${teacher.name} · About ${student.displayName}`}
              loading={busy}
              onClick={() => void attempt(() => api.parent.retryMessage(failed.id))}
            />
            <div className={parent.links}>
              <button type="button" className={parent.linkButton} onClick={() => setResult(null)}>
                Edit draft
              </button>
              <TextLink to="/parent/chat">Back to messages</TextLink>
            </div>
          </div>
        </PinnedAction>
      </>
    );
  }

  // Preview only: the backend writes the real message with the same arithmetic.
  const expected = formatTime(
    new Date(Date.parse(plan.scheduledAt) + Number(minutes) * 60000).toISOString(),
  );
  return (
    <>
      <div className={styles.stack} data-screen="P20">
        <div className={styles.intro}>
          <h1 className={styles.heading}>A quick heads-up.</h1>
          <p className={styles.lead}>
            To {teacher.name} · About {student.displayName}
          </p>
        </div>
        <div className={parent.child}>
          <p className={styles.text}>
            <span className={styles.strong}>Today’s pickup</span> {plan.scheduledLabel} ·{' '}
            {plan.gate}
          </p>
        </div>
        <SegmentedControl
          label="How much later?"
          options={OPTIONS}
          value={minutes}
          onChange={setMinutes}
        />
        <p className={parent.preview} aria-label={`New time ${expected}`}>
          <span className={styles.muted}>{plan.scheduledLabel}</span>
          <Icon name="arrow" />
          <span>{expected}</span>
        </p>
        <section className={styles.tight} aria-labelledby="late-message">
          <h2 id="late-message" className={styles.subhead}>
            Message
          </h2>
          <MessageBubble sender="You" outgoing>
            I’ll be {minutes} minutes late today. I expect to arrive at {expected}.
          </MessageBubble>
        </section>
        {error && <Notice tone="warning" role="alert" title={error} />}
      </div>
      <PinnedAction>
        <OpenRow
          title="Send update"
          subtitle={`Only ${teacher.name} gets this`}
          loading={busy}
          onClick={() => void attempt(() => api.parent.sendLateUpdate(undefined, Number(minutes)))}
        />
      </PinnedAction>
    </>
  );
}
