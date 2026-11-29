import { useState, type ReactNode } from 'react';
import { api, ApiError, formatTime } from '../../../api/client';
import { errorMessage } from '../../../api/errorMessage';
import type { MessageView, ParentToday } from '../../../api/types';
import { useApi } from '../../../api/useApi';
import {
  AppShell,
  Button,
  Icon,
  MessageBubble,
  Notice,
  ParentNav,
  Skeleton,
  Stack,
  Text,
  TextLink,
} from '../../../components';
import { ParentHeader } from '../ParentHeader';

const MINUTES = [10, 20, 30] as const;
type Result =
  | { kind: 'sent'; message: MessageView; today: ParentToday }
  | { kind: 'failed'; messageId: string; text: string };

/**
 * `/parent/late`
 * P20 · Late update composer (F 94-2378) → P21 (no trip, F 94-2452) / P22 (trip active, F 108-2952).
 * Failure → P26 · Message not sent (F 108-3224) / E10: the draft is kept and can be retried.
 */
export function P20LateScreen() {
  const today = useApi(() => api.parent.getToday(), []);
  const [minutes, setMinutes] = useState<(typeof MINUTES)[number]>(20);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const data = today.data;

  const attempt = async (send: () => Promise<MessageView>) => {
    if (!data) return;
    setBusy(true);
    setError(null);
    try {
      setResult({ kind: 'sent', message: await send(), today: data });
    } catch (err) {
      const draft =
        err instanceof ApiError && err.code === 'MESSAGE_NOT_SENT'
          ? (err.details.message as MessageView | undefined)
          : undefined;
      if (draft) setResult({ kind: 'failed', messageId: draft.id, text: draft.text });
      else setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const shell = (children: ReactNode) => (
    <AppShell header={<ParentHeader />} nav={<ParentNav current="Pickup" />}>
      <Stack>
        <TextLink flush to="/parent">
          <Icon name="back" />
          Back to pickup
        </TextLink>
        {children}
      </Stack>
    </AppShell>
  );

  if (!data) {
    return shell(
      today.error != null ? (
        <Notice kind="warning" role="alert">
          {errorMessage(today.error)}
        </Notice>
      ) : (
        <>
          <Skeleton shape="title" label="Loading…" />
          <Skeleton shape="card" />
        </>
      ),
    );
  }

  const teacher = data.teacher.name;
  const name = data.student.displayName;

  // Same arithmetic the backend uses for the message it sends; shown here only as a preview.
  const expected = formatTime(
    new Date(Date.parse(data.plan.scheduledAt) + minutes * 60000).toISOString(),
  );

  if (result?.kind === 'sent') {
    const tripActive = result.today.trip?.status === 'active';
    return shell(
      <>
        <div>
          <Text as="h1" variant="heading">
            Update delivered.
          </Text>
          <Text muted>
            {name} · {data.plan.statusText}
          </Text>
        </div>
        <MessageBubble kind="outgoing" meta={`To ${teacher} · ${result.message.timeLabel}`}>
          {result.message.text}
        </MessageBubble>
        <Notice role="status">
          {tripActive
            ? 'Your pickup trip is still active. This message has not changed your location-sharing choice.'
            : 'Your pickup trip hasn’t started. Sending this message does not turn on location sharing.'}
        </Notice>
      </>,
    );
  }

  if (result?.kind === 'failed') {
    return shell(
      <>
        <Text as="h1" variant="heading">
          Your update didn’t send.
        </Text>
        <Notice kind="warning" role="alert" title={`${teacher} hasn’t received it.`}>
          Your draft is saved. Check your connection, then try again.
        </Notice>
        <MessageBubble kind="outgoing" meta="Draft · Not sent">
          {result.text}
        </MessageBubble>
        <Button
          variant="secondary"
          loading={busy}
          loadingLabel="Sending…"
          onClick={() => attempt(() => api.parent.retryMessage(result.messageId))}
        >
          Try sending again
        </Button>
      </>,
    );
  }

  return shell(
    <>
      <div>
        <Text as="h1" variant="heading">
          A quick heads-up.
        </Text>
        <Text muted>
          To {teacher} · About {name}
        </Text>
      </div>
      {error && (
        <Notice kind="warning" role="alert">
          {error}
        </Notice>
      )}
      <Text variant="strong" id="late-by">
        How late will you be?
      </Text>
      <Stack direction="row" gap={8} role="group" aria-labelledby="late-by">
        {MINUTES.map((m) => (
          <Button
            key={m}
            variant={m === minutes ? 'secondary' : 'outline'}
            size="compact"
            fullWidth
            aria-pressed={m === minutes}
            onClick={() => setMinutes(m)}
          >
            {m} min
          </Button>
        ))}
      </Stack>
      <Text muted>
        {data.plan.scheduledLabel} → {expected}
      </Text>
      <Notice kind="info" title="Your message">
        I’ll be {minutes} minutes late today. I expect to arrive at {expected}.
      </Notice>
      <Button
        variant="primary"
        loading={busy}
        loadingLabel="Sending…"
        onClick={() => attempt(() => api.parent.sendLateUpdate(undefined, minutes))}
      >
        Send update
      </Button>
    </>,
  );
}
