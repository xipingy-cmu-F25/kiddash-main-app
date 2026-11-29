import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../../api/client';
import { errorMessage } from '../../../api/errorMessage';
import type { AttentionItem } from '../../../api/types';
import {
  ApproachingResponse,
  Avatar,
  BottomSheet,
  Button,
  Chip,
  Notice,
  Stack,
  Text,
} from '../../../components';

/** What the T20 / T10 receipt needs to say. */
export interface ArrivalReceipt {
  type: 'ready' | 'wait';
  childFirstName: string;
  guardianFirstName: string;
  minutes?: number;
}

/**
 * Sheet over Pickup, opened from an arrived / approaching attention card.
 * T19 · Parent approaching (F 44-2943) / T19a · Parent arrived (F 169-9126)
 *   Ready → → T20 · Getting Justin ready (F 44-3058)
 *   ← Wait → T09 at `/teacher/respond/:studentId/wait`, which comes back with the T10 receipt (F 44-3161)
 * A reply is preparation only: the child stays in the teacher's care.
 * The host gives the sheet a `key` per student, so each arrival starts from a clean state.
 */
export function ArrivalResponseSheet({
  item,
  receipt: incoming,
  onClose,
}: {
  item: AttentionItem | null;
  receipt: ArrivalReceipt | null;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const [receipt, setReceipt] = useState<ArrivalReceipt | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const shown = receipt ?? incoming;
  const open = item !== null || shown !== null;

  const ready = async () => {
    if (!item) return;
    setBusy(true);
    setError(null);
    try {
      await api.teacher.replyToArrival(item.student.id, { type: 'ready' });
      setReceipt({
        type: 'ready',
        childFirstName: item.student.firstName,
        guardianFirstName: item.guardian?.firstName ?? 'The guardian',
      });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (shown) {
    const isReady = shown.type === 'ready';
    const title = isReady ? `Getting ${shown.childFirstName} ready.` : 'A little more time.';
    return (
      <BottomSheet
        open={open}
        onClose={onClose}
        title={title}
        titleHidden
        tone={shown.type}
        closeLabel="Back to pickup"
      >
        <ApproachingResponse state={shown.type} title={title}>
          <Text variant="strong">{shown.guardianFirstName} has been notified.</Text>
          <Text muted>
            {isReady
              ? `${shown.childFirstName} stays in your care.`
              : `Please wait about ${shown.minutes} minutes.`}
          </Text>
        </ApproachingResponse>
        <Button variant="outline" size="compact" onClick={onClose}>
          Back to pickup
        </Button>
      </BottomSheet>
    );
  }

  if (!item)
    return (
      <BottomSheet open={false} onClose={onClose} title="">
        {null}
      </BottomSheet>
    );

  const child = item.student.firstName;
  const relation = item.guardian?.relation.toLowerCase() ?? 'guardian';
  const arrived = item.kind === 'arrived';
  const title = `${child}’s ${relation} is ${arrived ? 'here' : 'almost here'}.`;

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={title}
      titleHidden
      closeLabel="Back to pickup"
    >
      {error && (
        <Notice kind="warning" role="alert">
          {error}
        </Notice>
      )}
      <ApproachingResponse
        state="prompt"
        eyebrow={arrived ? 'Parent arrived' : 'Parent approaching'}
        title={title}
        footnote={`Your reply goes straight to ${item.guardian?.firstName ?? 'the guardian'}.`}
        pending={busy ? 'ready' : null}
        onReady={ready}
        onWait={() => navigate(`/teacher/respond/${item.student.id}/wait`)}
      >
        <Stack direction="row" gap={12}>
          <Avatar initials={item.guardian?.initials ?? '?'} src={item.guardian?.avatarUrl} />
          <div>
            <Text variant="strong">{item.guardian?.label}</Text>
            <Text muted>{item.detail}</Text>
          </div>
        </Stack>
        <div>
          <Chip tone="successSoft">On {child}’s pickup list</Chip>
        </div>
        <Text variant="strong">Can you get {child} ready?</Text>
      </ApproachingResponse>
    </BottomSheet>
  );
}
