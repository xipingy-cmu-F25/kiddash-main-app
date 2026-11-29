import { useId, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, isApiError } from '../../../api/client';
import type { StudentDetails } from '../../../api/types';
import { useApi } from '../../../api/useApi';
import { Button, MessageBubble, Notice, SegmentedControl, TextLink } from '../../../components';
import type { PickupFlash } from '../shared/pickupFlash';
import { familyPhrase } from '../../shared/people';
import { ApiContent } from '../../shared/ScreenStates';
import styles from '../../shared/screen.module.css';

type Minutes = '2' | '5';
const MINUTE_OPTIONS = [
  { value: '2' as const, label: '2 minutes' },
  { value: '5' as const, label: '5 minutes' },
];

const defaultReply = (child: string, gate: string, minutes: Minutes) =>
  `${child} isn’t quite ready. Please wait at the ${gate} — I need about ${minutes} more minutes.`;

/** T09 · Need more time — F(19-754) — `/teacher/respond/:studentId/wait`. Send → T10 on T01. */
export function T09NeedMoreTimeScreen() {
  const { studentId = '' } = useParams();
  const state = useApi(async () => {
    const details = await api.teacher.getStudent(studentId);
    const conversation = details.conversationId
      ? await api.teacher.getConversation(details.conversationId, { markAsRead: false })
      : null;
    const lastFromFamily =
      conversation?.messages.filter((m) => !m.mine && m.status === 'delivered').at(-1) ?? null;
    return { details, lastFromFamily };
  }, [studentId]);

  return (
    <>
      <TextLink to="/teacher" className={styles.back}>
        ‹ Back to pickup
      </TextLink>
      <ApiContent state={state} shapes={['title', 'card', 'row', 'card']}>
        {({ details, lastFromFamily }) => (
          <WaitForm details={details} lastMessage={lastFromFamily} />
        )}
      </ApiContent>
    </>
  );
}

function WaitForm({
  details,
  lastMessage,
}: {
  details: StudentDetails;
  lastMessage: { senderName: string; timeLabel: string; text: string } | null;
}) {
  const navigate = useNavigate();
  const textId = useId();
  const textRef = useRef<HTMLTextAreaElement>(null);
  const { student, plan } = details;
  const guardian = details.trip?.guardian ?? details.pickupToday;
  const [minutes, setMinutes] = useState<Minutes>('5');
  const [text, setText] = useState(defaultReply(student.firstName, plan.gate, '5'));
  const [edited, setEdited] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const chooseMinutes = (next: Minutes) => {
    setMinutes(next);
    if (!edited) setText(defaultReply(student.firstName, plan.gate, next));
  };

  const send = async () => {
    const reply = text.trim();
    if (!reply) {
      setError('Write a reply before sending.');
      textRef.current?.focus();
      return;
    }
    setSending(true);
    setError(null);
    try {
      await api.teacher.replyToArrival(student.id, {
        type: 'wait',
        minutes: Number(minutes) as 2 | 5,
        text: reply,
      });
      const flash: PickupFlash = {
        kind: 'wait',
        minutes: Number(minutes),
        guardianFirstName: guardian.firstName,
      };
      navigate('/teacher', { replace: true, state: { flash } });
    } catch (err) {
      setSending(false);
      setError(
        isApiError(err) && err.code === 'OFFLINE'
          ? 'You’re offline. The update wasn’t sent.'
          : isApiError(err) && err.code === 'INVALID_STATE'
            ? `${student.firstName}’s family isn’t on a pickup trip any more.`
            : 'The update wasn’t sent. Try again.',
      );
    }
  };

  return (
    <div className={styles.stack}>
      <div className={styles.intro}>
        <h1 className={styles.heading}>A little more time</h1>
        <p className={styles.lead}>Send a clear update to {familyPhrase(student, guardian)}.</p>
      </div>
      {lastMessage && (
        <MessageBubble sender={lastMessage.senderName} time={lastMessage.timeLabel}>
          {lastMessage.text}
        </MessageBubble>
      )}
      <SegmentedControl
        label="How much more time?"
        options={MINUTE_OPTIONS}
        value={minutes}
        onChange={chooseMinutes}
      />
      <div className={styles.tight}>
        <label htmlFor={textId} className={styles.label}>
          Your reply
        </label>
        <textarea
          id={textId}
          ref={textRef}
          className={styles.textarea}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setEdited(true);
          }}
        />
      </div>
      {error && <Notice tone="warning" role="alert" title={error} />}
      <div className={styles.actions}>
        <Button
          variant="primary"
          loading={sending}
          loadingLabel="Sending…"
          onClick={() => void send()}
        >
          Send update
        </Button>
        <Button
          variant="plain"
          size="compact"
          disabled={sending}
          onClick={() => {
            setText('');
            setEdited(true);
            textRef.current?.focus();
          }}
        >
          Write a different reply
        </Button>
      </div>
    </div>
  );
}
