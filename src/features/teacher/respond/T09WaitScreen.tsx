import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../../../api/client';
import { errorMessage } from '../../../api/errorMessage';
import { useApi } from '../../../api/useApi';
import {
  AppShell,
  Button,
  Field,
  MessageBubble,
  Notice,
  Skeleton,
  Stack,
  TeacherNav,
  Text,
  Textarea,
} from '../../../components';
import { BackLink } from '../pickup/BackLink';
import type { PickupLocationState } from '../pickup/T01PickupScreen';
import { TeacherHeader } from '../TeacherHeader';
import { useTeacherClass } from '../useTeacherClass';

const MINUTES = [2, 5] as const;

/** T09 · Need more time (F 19-754) — `/teacher/respond/:studentId/wait`. Send → T10 receipt on Pickup. */
export function T09WaitScreen() {
  const { studentId = '' } = useParams();
  const { classId } = useTeacherClass();
  const navigate = useNavigate();
  // The attention item carries the guardian, their last message and the gate for this student.
  const board = useApi(() => api.teacher.getPickupBoard(classId), [classId]);
  const queue = useApi(() => api.teacher.getArrivalQueue(classId), [classId]); // names the class gate
  const [minutes, setMinutes] = useState<(typeof MINUTES)[number]>(5);
  const [custom, setCustom] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const item = board.data?.attention.find(
    (a) => a.student.id === studentId && a.kind !== 'message',
  );
  const child = item?.student.firstName ?? '';
  const gate = queue.data?.gate ?? 'gate';
  const text =
    custom ??
    `${child} isn’t quite ready. Please wait at the ${gate} — I need about ${minutes} more minutes.`;

  const send = async () => {
    if (!item) return;
    if (!text.trim()) {
      setError('Write a reply before sending.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api.teacher.replyToArrival(studentId, { type: 'wait', minutes, text: text.trim() });
      const state: PickupLocationState = {
        receipt: {
          type: 'wait',
          minutes,
          childFirstName: child,
          guardianFirstName: item.guardian?.firstName ?? 'The guardian',
        },
      };
      navigate('/teacher', { replace: true, state });
    } catch (err) {
      setError(`${errorMessage(err)} Your reply is still here.`);
      setBusy(false);
    }
  };

  return (
    <AppShell header={<TeacherHeader />} nav={<TeacherNav current="Pickup" />}>
      <Stack>
        <BackLink />
        {!board.data ? (
          <>
            <Skeleton shape="title" label="Loading…" />
            <Skeleton shape="card" />
          </>
        ) : !item ? (
          <>
            <Text as="h1" variant="heading">
              A little more time
            </Text>
            <Notice title="No reply is needed right now." role="status">
              This family no longer has an arrival waiting for a reply.
            </Notice>
          </>
        ) : (
          <>
            <div>
              <Text as="h1" variant="heading">
                A little more time
              </Text>
              <Text muted>
                Send a clear update to {child}’s {item.guardian?.relation.toLowerCase()}.
              </Text>
            </div>
            {item.quote && (
              <MessageBubble meta={`${item.guardian?.name} · ${item.label}`}>
                {item.quote}
              </MessageBubble>
            )}
            <Stack direction="row" gap={12} role="group" aria-label="How much more time">
              {MINUTES.map((m) => (
                <Button
                  key={m}
                  variant={m === minutes ? 'secondary' : 'outline'}
                  size="compact"
                  fullWidth
                  aria-pressed={m === minutes}
                  onClick={() => {
                    setMinutes(m);
                    setCustom(null);
                  }}
                >
                  {m === minutes && '✓ '}
                  {m} minutes
                </Button>
              ))}
            </Stack>
            {custom === null ? (
              <Notice kind="info" title="Your reply">
                {text}
              </Notice>
            ) : (
              <Field label="Your reply" error={error}>
                {(p) => (
                  <Textarea
                    {...p}
                    value={custom}
                    maxLength={500}
                    onChange={(e) => setCustom(e.target.value)}
                  />
                )}
              </Field>
            )}
            {error && custom === null && (
              <Notice kind="warning" role="alert">
                {error}
              </Notice>
            )}
            <Button variant="primary" loading={busy} loadingLabel="Sending…" onClick={send}>
              Send update
            </Button>
            {custom === null && (
              <Button
                variant="outline"
                size="compact"
                disabled={busy}
                onClick={() => setCustom(text)}
              >
                Write a different reply
              </Button>
            )}
          </>
        )}
      </Stack>
    </AppShell>
  );
}
