import type { QueueEntry } from '../../../api/types';
import { Avatar, Chip, Notice, Stack, Text, TextLink } from '../../../components';

/** Passed from the scanner to Pickup through router state after `confirmHandoff`. */
export interface HandoffResult {
  pickupId: string;
  childFirstName: string;
  guardianLabel: string;
  dayTimeLabel: string;
}

/** T07 · Handoff complete (F 19-596). Shown on Pickup, with the nav, under the updated counts. */
export function T07HandoffComplete({
  handoff,
  remaining,
  next,
  onDone,
}: {
  handoff: HandoffResult;
  remaining: number;
  next: QueueEntry | null;
  onDone: () => void;
}) {
  return (
    <Stack as="section" aria-live="polite">
      <div>
        <Chip tone="successSoft">Handoff recorded</Chip>
      </div>
      <div>
        <Text as="h1" variant="heading">
          {handoff.childFirstName} is picked up.
        </Text>
        <Text muted>
          {handoff.guardianLabel} · {handoff.dayTimeLabel}
        </Text>
      </div>
      <Notice title={`${remaining} ${remaining === 1 ? 'child' : 'children'} still at school`}>
        {handoff.childFirstName} has moved to pickup history. Parent location sharing has ended.
      </Notice>
      {next && (
        <Stack direction="row" gap={12}>
          <Avatar initials={next.student.initials} src={next.student.avatarUrl} />
          <div>
            <Text variant="strong">Next: {next.student.displayName}</Text>
            <Text variant="caption" muted>
              {next.guardian.name} · {next.waitingSince}
            </Text>
          </div>
        </Stack>
      )}
      <TextLink flush onClick={onDone}>
        Back to pickup
      </TextLink>
    </Stack>
  );
}
