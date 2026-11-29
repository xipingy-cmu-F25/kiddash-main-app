import { useState } from 'react';
import { api, errorMessage, type AttentionItem } from '@/api/client';
import { useApiQuery } from '@/api/useApiQuery';
import { Button, Icon, Spinner, Text, TextLink } from '@/components/atoms';
import { AttentionCard, EmptyState, MenuButton, MessageBubble, Notice, SearchField, type CountTone } from '@/components/molecules';
import { AppHeader, BottomNav, CountSelector, ReplyDialog } from '@/components/organisms';
import { PhoneScreen } from '@/components/templates';
import { DemoLink } from '../shared/DemoLink';
import { ArrivalReplyDialog } from './ArrivalReplyDialog';
import { HistoryView, QueueView, RemainingView, SearchResults } from './PickupViews';
import { ScanFlow } from './ScanFlow';

const CLASSES = [
  { value: 'cls_g2', label: 'Grade 2' },
  { value: 'cls_g1', label: 'Grade 1' },
];

/** board = T01 · queue = T02 · remaining = T03 · history = T04 */
type View = 'board' | 'queue' | 'remaining' | 'history';
const VIEW_FOR: Record<CountTone, View> = { attention: 'board', remaining: 'remaining', pickedUp: 'history' };

/** The teacher's Pickup tab: the board, plus the lists the count tiles open. */
export function TeacherPickupPage() {
  const [classId, setClassId] = useState('cls_g2');
  const [view, setView] = useState<View>('board');
  const [query, setQuery] = useState('');
  const [replyTo, setReplyTo] = useState<AttentionItem | null>(null);
  const [arrival, setArrival] = useState<AttentionItem | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);

  const board = useApiQuery(() => api.teacher.getPickupBoard(classId), [classId]);
  const data = board.data;
  const back = () => setView('board');

  const sendReply = async (text: string) => {
    if (!replyTo?.conversationId) return;
    await api.teacher.sendMessage(replyTo.conversationId, text);
    await api.teacher.getConversation(replyTo.conversationId); // opening the thread marks it read
    setFeedback(`Reply sent to ${replyTo.guardian?.name ?? 'the family'}.`);
  };

  return (
    <PhoneScreen
      header={<AppHeader trailing={<div className="kd-row"><MenuButton label="Choose a class" options={CLASSES} value={classId} onChange={(id) => { setClassId(id); back(); }} /><DemoLink /></div>} />}
      action={(view === 'board' || view === 'queue') && <Button icon="scan" onClick={() => { setFeedback(null); setScanning(true); }}>Scan pickup code</Button>}
      nav={<BottomNav role="teacher" current="pickup" hrefFor={(key) => `#/teacher/${key}`} onNavigate={back} />}
    >
      {view === 'queue' && <QueueView classId={classId} onBack={back} />}
      {view === 'remaining' && <RemainingView classId={classId} onBack={back} />}
      {view === 'history' && <HistoryView classId={classId} onBack={back} />}

      {view === 'board' && (
        <div className="kd-stack">
          <SearchField label="Find a student" hideLabel placeholder="Find a student" value={query} onChange={setQuery} />

          {board.error != null && (
            <Notice tone="warning" role="alert">
              <p>{errorMessage(board.error)}</p>
              <Button variant="outline" size="compact" onClick={board.reload}>Try again</Button>
            </Notice>
          )}

          {query.trim() ? (
            <SearchResults query={query} classId={classId} />
          ) : !data ? (
            board.loading && <div className="kd-row"><Spinner /> Loading pickup…</div>
          ) : (
            <>
              <CountSelector counts={data.counts} selected="attention" onSelect={(tone) => setView(VIEW_FOR[tone])} />
              {feedback && <Notice role="status">{feedback}</Notice>}

              <section className="kd-stack" aria-labelledby="attention-heading">
                <div className="kd-row between">
                  <Text as="h2" variant="title" id="attention-heading">Needs attention</Text>
                  {data.atGateCount > 0 && <TextLink onClick={() => setView('queue')}>{data.atGateCount} at gate<Icon name="arrow" /></TextLink>}
                </div>
                {data.attention.length === 0 && <EmptyState title="All caught up">Nothing needs a reply right now.</EmptyState>}
                {data.attention.map((item) => (
                  <AttentionCard
                    key={item.student.id}
                    name={item.student.displayName}
                    initials={item.student.initials}
                    avatarUrl={item.student.avatarUrl}
                    meta={item.label}
                    cue="Reply →"
                    onOpen={() => { setFeedback(null); (item.kind === 'message' ? setReplyTo : setArrival)(item); }}
                  >
                    {item.quote ? `“${item.quote}”` : item.detail}
                  </AttentionCard>
                ))}
              </section>
            </>
          )}
        </div>
      )}

      <ReplyDialog
        open={replyTo !== null}
        onClose={() => setReplyTo(null)}
        childName={replyTo?.student.displayName ?? ''}
        context={replyTo && <MessageBubble sender={replyTo.guardian?.label ?? 'Guardian'} meta={replyTo.label}>{replyTo.quote}</MessageBubble>}
        quickReplies={[
          { label: 'Got it', text: 'Got it, thank you for letting me know.' },
          { label: 'A little more time', text: 'I need a little more time. I’ll update you here.' },
        ]}
        onSend={sendReply}
      />
      <ArrivalReplyDialog item={arrival} onClose={() => setArrival(null)} />
      <ScanFlow open={scanning} onClose={() => setScanning(false)} suggested={data?.nextInQueue ?? null} />
    </PhoneScreen>
  );
}
