import { useState } from 'react';
import { api, formatTime, isApiError } from '../../../api/client';
import type { LateOption, MessageView, ParentToday } from '../../../api/types';
import { useApi } from '../../../api/useApi';
import { PinnedAction } from '../../../app/AppShell';
import {
  BottomSheet,
  Button,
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

type Choice = '10' | '20' | '30' | 'other' | 'unsure';
const OPTIONS = [
  { value: '10' as const, label: '10 min' },
  { value: '20' as const, label: '20 min' },
  { value: '30' as const, label: '30 min' },
  { value: 'other' as const, label: 'Other' },
];
const UNSURE_TEXT = 'I’m not sure when I can arrive today.';

/** “Other time”: 5-minute steps from 5 to 120 minutes after the scheduled pickup. */
const otherTimes = (scheduledAt: string) =>
  Array.from({ length: 24 }, (_, i) => {
    const iso = new Date(Date.parse(scheduledAt) + (i + 1) * 5 * 60000).toISOString();
    return { iso, label: formatTime(iso) };
  });

type Result =
  | { kind: 'sent'; message: MessageView; tripActive: boolean; unsure: boolean }
  | { kind: 'failed'; message: MessageView };

/**
 * `/parent/late` — P20 · Late update composer — F(94-2378) → P21 · before departure —
 * F(94-2452) / P22 · trip active — F(108-2952). A failed send keeps the draft: P26 · Message not
 * sent — F(108-3224) / E10. Demo step 3 adds “Other time” and “I’m not sure when I can arrive”,
 * which asks for location for this pickup only (Q22, Q23). A time never turns on location.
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
  const [choice, setChoice] = useState<Choice>('20');
  const times = otherTimes(today.plan.scheduledAt);
  const [otherAt, setOtherAt] = useState(times[8]?.iso ?? '');
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const { student, teacher, plan } = today;
  const tripActive = today.trip?.status === 'active';

  const attempt = async (send: () => Promise<MessageView>, unsure = false) => {
    setBusy(true);
    setError(null);
    try {
      setResult({ kind: 'sent', message: await send(), tripActive, unsure });
    } catch (err) {
      const draft =
        isApiError(err) && err.code === 'MESSAGE_NOT_SENT'
          ? (err.details.message as MessageView | undefined)
          : undefined;
      if (draft) setResult({ kind: 'failed', message: draft });
      else if (isApiError(err) && err.code === 'LOCATION_DENIED')
        setError('Location access wasn’t allowed. Choose a time instead.');
      else setError('Your update didn’t send. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const option: LateOption =
    choice === 'other'
      ? { expectedAt: otherAt }
      : choice === 'unsure'
        ? { unsure: true }
        : Number(choice);
  const send = () => {
    if (choice === 'unsure') setAsking(true);
    else void attempt(() => api.parent.sendLateUpdate(undefined, option));
  };

  const card = <ChildCard student={student} teacher={teacher.name} gate={plan.gate} />;

  if (result?.kind === 'sent') {
    const expected =
      result.message.pickupChange?.type === 'late' ? result.message.pickupChange.expectedAt : null;
    const notice = result.tripActive
      ? {
          title: 'Your pickup trip is still active.',
          body: 'This message has not changed your location-sharing choice.',
        }
      : result.unsure
        ? {
            title: `We’ll tell ${teacher.name} when you’re near school.`,
            body: 'Your location is used for this pickup only. Sharing stops at pickup.',
          }
        : {
            title: `${teacher.name} has your new time.`,
            body: 'Sending this message does not turn on location sharing.',
          };
    return (
      <>
        <div className={styles.stack} data-screen={result.tripActive ? 'P22' : 'P21'}>
          <div className={styles.intro}>
            <h1 className={styles.heading}>Update delivered.</h1>
            <p className={styles.lead}>
              {student.displayName}
              {expected ? ` · Expected at ${formatTime(expected)}` : ' · Time not set'}
            </p>
          </div>
          {card}
          <MessageBubble sender="You" time={result.message.timeLabel} outgoing>
            {result.message.text}
          </MessageBubble>
          <Notice tone="info" role="status" title={notice.title}>
            <p>{notice.body}</p>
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
                title="Back to pickup"
                subtitle="Tap “I’m at school” when you arrive"
                to="/parent"
              />
            )}
            <div className={parent.links}>
              <button type="button" className={parent.linkButton} onClick={() => setResult(null)}>
                Edit update
              </button>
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
  const minutes =
    choice === 'other'
      ? Math.round((Date.parse(otherAt) - Date.parse(plan.scheduledAt)) / 60000)
      : choice === 'unsure'
        ? 0
        : Number(choice);
  const expected = formatTime(
    new Date(Date.parse(plan.scheduledAt) + minutes * 60000).toISOString(),
  );
  const unsure = choice === 'unsure';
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
          value={choice}
          onChange={setChoice}
        />
        {choice === 'other' && (
          <label className={styles.tight}>
            <span className={styles.label}>Arrival time</span>
            <select
              className={styles.input}
              value={otherAt}
              onChange={(e) => setOtherAt(e.target.value)}
            >
              {times.map((t) => (
                <option key={t.iso} value={t.iso}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
        )}
        <Button
          variant={unsure ? 'secondary' : 'outline'}
          size="compact"
          fullWidth
          aria-pressed={unsure}
          onClick={() => setChoice(unsure ? '20' : 'unsure')}
        >
          I’m not sure when I can arrive
        </Button>
        {unsure ? (
          <p className={styles.text}>
            We’ll ask to use your location for this pickup only, so {teacher.name} knows when you’re
            near school.
          </p>
        ) : (
          <p className={parent.preview} aria-label={`New time ${expected}`}>
            <span className={styles.muted}>{plan.scheduledLabel}</span>
            <Icon name="arrow" />
            <span>{expected}</span>
          </p>
        )}
        <section className={styles.tight} aria-labelledby="late-message">
          <h2 id="late-message" className={styles.subhead}>
            Message
          </h2>
          <MessageBubble sender="You" outgoing>
            {unsure
              ? UNSURE_TEXT
              : `I’ll be ${minutes} minutes late today. I expect to arrive at ${expected}.`}
          </MessageBubble>
        </section>
        {error && <Notice tone="warning" role="alert" title={error} />}
      </div>
      <PinnedAction>
        <OpenRow
          title="Send update"
          subtitle={`Only ${teacher.name} gets this`}
          loading={busy}
          onClick={send}
        />
      </PinnedAction>
      <BottomSheet
        open={asking}
        onClose={() => setAsking(false)}
        title="Use your location for this pickup?"
        hideTitle
      >
        <div className={parent.prompt}>
          <span className={parent.promptIcon} aria-hidden="true">
            <Icon name="pin" />
          </span>
          <h2 className={styles.title}>Use your location for this pickup?</h2>
          <p className={styles.text}>
            We’ll let {teacher.name} know when you’re near school. Only for this pickup: sharing
            stops at pickup.
          </p>
          <div className={styles.actions}>
            <Button
              variant="primary"
              onClick={() => {
                setAsking(false);
                void attempt(() => api.parent.sendLateUpdate(undefined, { unsure: true }), true);
              }}
            >
              Allow for this pickup
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setAsking(false);
                setError('Without your location, choose a time instead.');
              }}
            >
              Don’t allow
            </Button>
          </div>
        </div>
      </BottomSheet>
    </>
  );
}
