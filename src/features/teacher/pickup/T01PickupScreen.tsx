import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../../../api/client';
import { errorMessage } from '../../../api/errorMessage';
import type { AttentionItem } from '../../../api/types';
import { useApi } from '../../../api/useApi';
import {
  AppShell,
  AttentionCard,
  Button,
  CountSelector,
  EmptyState,
  Icon,
  MessageBubble,
  Notice,
  ReplyDialog,
  SearchField,
  Skeleton,
  Stack,
  TeacherNav,
  Text,
  TextLink,
  type CountKind,
} from '../../../components';
import { ArrivalResponseSheet, type ArrivalReceipt } from '../respond/ArrivalResponseSheet';
import { T07HandoffComplete, type HandoffResult } from '../scan/T07HandoffComplete';
import { TeacherHeader } from '../TeacherHeader';
import { useTeacherClass } from '../useTeacherClass';
import { StudentSearchResults } from './StudentSearchResults';

const ROUTE_FOR: Record<Exclude<CountKind, 'attention'>, string> = {
  remaining: '/teacher/remaining',
  pickedUp: '/teacher/history',
};

/** What another teacher screen hands back to Pickup through router state. */
export interface PickupLocationState {
  /** T10: the wait update sent from T09. */
  receipt?: ArrivalReceipt;
  /** T07: the handoff just confirmed in the scanner. */
  handoff?: HandoffResult;
}

/**
 * T01 · Pickup / Teacher start (F 19-7) — `/teacher`. Also E05 (all caught up), T07 (after a handoff)
 * and the host of the T19 / T19a / T20 / T10 sheets.
 */
export function T01PickupScreen() {
  const { classId } = useTeacherClass();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state ?? {}) as PickupLocationState;
  const board = useApi(() => api.teacher.getPickupBoard(classId), [classId]);
  const [query, setQuery] = useState('');
  const [arrival, setArrival] = useState<AttentionItem | null>(null);
  const [replyTo, setReplyTo] = useState<AttentionItem | null>(null);
  const [sent, setSent] = useState<string | null>(null);

  const data = board.data;
  const clearState = () => navigate('/teacher', { replace: true, state: null });

  const sendReply = async (text: string) => {
    if (!replyTo?.conversationId) return;
    await api.teacher.sendMessage(replyTo.conversationId, text);
    await api.teacher.getConversation(replyTo.conversationId); // opening the thread marks it read
    setSent(`${replyTo.guardian?.name ?? 'The family'} received your reply.`);
  };

  return (
    <AppShell
      header={<TeacherHeader />}
      action={
        <>
          <Button variant="scan" icon="scan" onClick={() => navigate('/teacher/scan')}>
            Scan pickup code
          </Button>
          {state.handoff && (
            <Button
              variant="outline"
              size="compact"
              onClick={() => navigate(`/teacher/history/${state.handoff!.pickupId}`)}
            >
              View pickup record
            </Button>
          )}
        </>
      }
      nav={<TeacherNav current="Pickup" />}
    >
      <Stack gap={24}>
        {!state.handoff && (
          <SearchField
            label="Find a student"
            hideLabel
            placeholder="Find a student"
            value={query}
            onChange={setQuery}
          />
        )}

        {board.error != null && (
          <Notice kind="warning" role="alert" title="We couldn’t update pickup.">
            {errorMessage(board.error)}
            <Button variant="outline" size="compact" onClick={board.reload}>
              Try reconnecting
            </Button>
          </Notice>
        )}

        {query.trim() ? (
          <StudentSearchResults query={query} classId={classId} onClear={() => setQuery('')} />
        ) : !data ? (
          board.loading && (
            <>
              <Skeleton shape="tile" count={3} label="Loading pickup…" />
              <Skeleton shape="card" count={2} />
            </>
          )
        ) : (
          <>
            <CountSelector
              counts={data.counts}
              selected="attention"
              onSelect={(kind) => {
                if (kind !== 'attention') navigate(ROUTE_FOR[kind]);
              }}
            />

            {state.handoff ? (
              <T07HandoffComplete
                handoff={state.handoff}
                remaining={data.counts.remaining}
                next={data.nextInQueue}
                onDone={clearState}
              />
            ) : (
              <Stack as="section" aria-labelledby="attention-heading">
                <Stack direction="row" justify="between">
                  <Text as="h1" variant="title" id="attention-heading">
                    Needs attention
                  </Text>
                  {data.atGateCount > 0 && (
                    <TextLink flush to="/teacher/arrivals">
                      {data.atGateCount} at gate
                      <Icon name="arrow" />
                    </TextLink>
                  )}
                </Stack>
                {sent && <Notice role="status">{sent}</Notice>}
                {data.attention.length === 0 && (
                  <EmptyState
                    title="You’re all caught up."
                    actions={<TextLink to="/teacher/remaining">View remaining students</TextLink>}
                  >
                    No updates need a reply. Children remain in your care until handoff.
                  </EmptyState>
                )}
                {data.attention.map((item) => (
                  <AttentionCard
                    key={item.student.id}
                    name={item.student.displayName}
                    initials={item.student.initials}
                    avatarUrl={item.student.avatarUrl}
                    status={item.label}
                    onOpen={() => {
                      setSent(null);
                      (item.kind === 'message' ? setReplyTo : setArrival)(item);
                    }}
                  >
                    {item.quote ? `“${item.quote}”` : item.detail}
                  </AttentionCard>
                ))}
              </Stack>
            )}
          </>
        )}
      </Stack>

      <ArrivalResponseSheet
        key={arrival?.student.id ?? 'none'}
        item={arrival}
        receipt={state.receipt ?? null}
        onClose={() => {
          setArrival(null);
          if (state.receipt) clearState();
        }}
      />
      <ReplyDialog
        open={replyTo !== null}
        onClose={() => setReplyTo(null)}
        childName={replyTo?.student.displayName ?? ''}
        context={
          replyTo && (
            <MessageBubble meta={`${replyTo.guardian?.label ?? 'Guardian'} · ${replyTo.label}`}>
              {replyTo.quote}
            </MessageBubble>
          )
        }
        onSend={sendReply}
        describeError={errorMessage}
      />
    </AppShell>
  );
}
