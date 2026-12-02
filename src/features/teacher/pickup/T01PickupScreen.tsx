import { useRef, useState, type FormEvent, type RefObject } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api, isApiError } from '../../../api/client';
import type { AttentionItem, PickupBoard } from '../../../api/types';
import { useApi } from '../../../api/useApi';
import { ScrollScreen } from '../../../app/AppShell';
import { useTeacherClass } from '../../../app/TeacherClass';
import {
  AttentionCard,
  Avatar,
  Button,
  Chip,
  CountTiles,
  LateCard,
  List,
  ListRow,
  Notice,
  SearchField,
  TextLink,
  type CountKind,
} from '../../../components';
import { T10WaitSentSheet } from '../respond/T10WaitSentSheet';
import { T19ApproachingSheet } from '../respond/T19ApproachingSheet';
import { T07HandoffComplete } from '../scan/T07HandoffComplete';
import { readRespondRequest } from '../shared/respondRequest';
import { readPickupFlash } from '../shared/pickupFlash';
import { ApiContent } from '../../shared/ScreenStates';
import styles from '../../shared/screen.module.css';

type Queue = 'notArrived' | 'arrived' | 'pickedUp';
const QUEUES: Queue[] = ['notArrived', 'arrived', 'pickedUp'];
const QUEUE_TITLES: Record<Queue, string> = {
  notArrived: 'Not arrived',
  arrived: 'Arrived',
  pickedUp: 'Picked up',
};

/**
 * T01 · Pickup / Teacher start — F(19-7), reshaped for the official demo (demo-scenario §5):
 * Needs attention on top (late items ring and swipe here), then the class split into
 * Not arrived · Arrived · Picked up (counts from the API; the tiles pick the list). Also hosts
 * the T19 sheet, the T10 sheet, the T07 handoff result and E05.
 */
export function T01PickupScreen() {
  const { classId } = useTeacherClass();
  const navigate = useNavigate();
  const location = useLocation();
  const flash = readPickupFlash(location.state);
  const board = useApi(() => api.teacher.getPickupBoard(classId), [classId]);
  const [query, setQuery] = useState('');
  const [queue, setQueue] = useState<Queue>('arrived');
  const queueHead = useRef<HTMLHeadingElement>(null);
  // A tile is a shortcut to its list: show it and bring it up from under Needs attention.
  const openQueue = (kind: Queue) => {
    setQueue(kind);
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    queueHead.current?.scrollIntoView?.({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
  };
  const [responding, setResponding] = useState<AttentionItem | null>(null);
  const [handledRequest, setHandledRequest] = useState<string | null>(null);

  // “Reply →” on the arrival alert (shown on other tabs) lands here and opens the same sheet as
  // tapping the card. Handled once per navigation, while rendering, so no effect is needed.
  const requested = readRespondRequest(location.state);
  if (requested && handledRequest !== location.key && board.data) {
    setHandledRequest(location.key);
    const item = board.data.attention.find(
      (a) => a.student.id === requested && a.kind !== 'message',
    );
    if (item) setResponding(item);
  }

  const clearFlash = () => navigate('.', { replace: true, state: null });

  // The search filters this page's own lists as you type (heuristic eval: it used to jump to Map).
  const search = (event: FormEvent) => {
    event.preventDefault();
    (document.activeElement as HTMLElement | null)?.blur?.();
  };
  const searching = query.trim().length > 0;

  const data = board.data;
  return (
    <ScrollScreen
      label="Pickup"
      top={
        <>
          <h1 className={styles.srOnly}>Pickup</h1>
          <form role="search" onSubmit={search}>
            <SearchField
              label="Find a student"
              hideLabel
              placeholder="Find a student"
              value={query}
              onChange={setQuery}
            />
          </form>
          {data && (
            <CountTiles
              kinds={QUEUES}
              label="Class queues"
              counts={data.counts}
              selected={queue}
              onSelect={(kind: CountKind) => openQueue(kind as Queue)}
            />
          )}
        </>
      }
      bottom={
        <Button variant="scan" icon="scan" onClick={() => navigate('/teacher/scan')}>
          Scan pickup code
        </Button>
      }
    >
      {flash?.kind === 'handoff' && <T07HandoffComplete result={flash.result} />}
      <ApiContent state={board} shapes={['title', 'card', 'card']}>
        {(board) => (
          <div className={styles.stack}>
            {searching ? (
              <SearchResults board={board} query={query} onClear={() => setQuery('')} />
            ) : (
              <>
                <NeedsAttention board={board} onRespond={setResponding} />
                <QueueList board={board} queue={queue} headRef={queueHead} />
              </>
            )}
          </div>
        )}
      </ApiContent>

      <T19ApproachingSheet item={responding} onClose={() => setResponding(null)} />
      <T10WaitSentSheet
        open={flash?.kind === 'wait'}
        minutes={flash?.kind === 'wait' ? flash.minutes : 0}
        guardianFirstName={flash?.kind === 'wait' ? flash.guardianFirstName : ''}
        onClose={clearFlash}
      />
    </ScrollScreen>
  );
}

function NeedsAttention({
  board,
  onRespond,
}: {
  board: PickupBoard;
  onRespond: (item: AttentionItem) => void;
}) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState<{ tone: 'default' | 'warning'; text: string } | null>(null);

  const openItem = (item: AttentionItem) => {
    if ((item.kind === 'message' || item.kind === 'late') && item.conversationId) {
      navigate(`/teacher/chat/${item.conversationId}`);
    } else {
      onRespond(item);
    }
  };

  const act = async (item: AttentionItem, choice: 'ready' | 'snooze') => {
    setBusy(item.student.id);
    setNote(null);
    try {
      if (choice === 'ready') {
        await api.teacher.lateReady(item.student.id);
        setNote({
          tone: 'default',
          text: `Bring ${item.student.firstName} to the gate. ${item.guardian?.firstName ?? 'The parent'} wasn’t sent a message.`,
        });
      } else {
        const result = await api.teacher.lateSnooze(item.student.id);
        setNote({ tone: 'default', text: `${result.notified} was told: “${result.message.text}”` });
      }
    } catch (err) {
      setNote({
        tone: 'warning',
        text:
          isApiError(err) && err.code === 'OFFLINE'
            ? 'You’re offline. Nothing was sent. Try again when you’re connected.'
            : 'That didn’t go through. Try again.',
      });
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className={styles.stack} aria-labelledby="needs-attention">
      <div className={styles.sectionHead}>
        <h2 id="needs-attention" className={styles.title}>
          Needs attention
        </h2>
        {board.counts.attention > 0 && <Chip tone="attention">{board.counts.attention}</Chip>}
      </div>
      <div aria-live="polite">{note && <Notice tone={note.tone} title={note.text} />}</div>
      {board.attention.length > 0 ? (
        <ul className={styles.list} aria-label="Needs attention" role="list">
          {board.attention.map((item) => (
            <li key={`${item.kind}-${item.student.id}`} className={styles.tight}>
              {item.kind === 'late' && item.late ? (
                <LateCard
                  name={item.student.displayName}
                  initials={item.student.initials}
                  avatarUrl={item.student.avatarUrl}
                  status={item.label}
                  detail={item.detail}
                  quote={item.quote}
                  replied={item.late.replied}
                  ringing={item.late.ringing}
                  busy={busy === item.student.id}
                  onOpen={() => openItem(item)}
                  onReady={() => void act(item, 'ready')}
                  onSnooze={() => void act(item, 'snooze')}
                />
              ) : (
                <AttentionCard
                  kind={item.kind}
                  name={item.student.displayName}
                  initials={item.student.initials}
                  avatarUrl={item.student.avatarUrl}
                  status={
                    item.kind === 'approaching' && item.detail
                      ? `${item.label} · ${item.detail}`
                      : item.label
                  }
                  quote={item.quote}
                  onOpen={() => openItem(item)}
                />
              )}
            </li>
          ))}
        </ul>
      ) : board.dismissalUpdate.published ? (
        <AllCaughtUp />
      ) : (
        <DismissalShortcut conversationId={board.dismissalUpdate.conversationId} />
      )}
    </section>
  );
}

/** Step 1 · T1: the empty board offers the dismissal update (opens the class chat, text filled in). */
function DismissalShortcut({ conversationId }: { conversationId: string }) {
  const navigate = useNavigate();
  return (
    <div className={styles.subtleCard}>
      <p className={styles.subhead}>Nothing needs you yet.</p>
      <p className={styles.text}>Let families know when and where pickup is today.</p>
      <Button
        variant="primary"
        size="compact"
        onClick={() => navigate(`/teacher/chat/${conversationId}?preset=dismissal`)}
      >
        Publish today’s dismissal update
      </Button>
    </div>
  );
}

/** E05 · No attention items — F(169-8922). */
function AllCaughtUp() {
  return (
    <div className={styles.subtleCard} role="status">
      <Chip tone="successSoft">No unresolved updates</Chip>
      <p className={styles.subhead}>You’re all caught up.</p>
      <p className={styles.text}>
        No updates need a reply. Children remain in your care until handoff.
      </p>
      <TextLink to="/teacher/remaining">View remaining students</TextLink>
    </div>
  );
}

function QueueList({
  board,
  queue,
  headRef,
}: {
  board: PickupBoard;
  queue: Queue;
  headRef: RefObject<HTMLHeadingElement | null>;
}) {
  const title = QUEUE_TITLES[queue];
  const count = board.counts[queue];
  return (
    <section className={styles.stack} aria-labelledby="queue-title">
      <div className={styles.sectionHead}>
        <h2 id="queue-title" ref={headRef} className={styles.title}>
          {title} · {count}
        </h2>
        {queue === 'pickedUp' && count > 0 && (
          <TextLink to="/teacher/history">Pickup history →</TextLink>
        )}
      </div>
      {count === 0 ? (
        <p className={styles.muted}>
          {queue === 'arrived'
            ? 'No families have arrived yet.'
            : queue === 'notArrived'
              ? 'Every family has arrived.'
              : 'No pickups yet today.'}
        </p>
      ) : queue === 'arrived' ? (
        <List ordered label={title}>
          {board.queues.arrived.map((entry) => (
            <ListRow
              key={entry.tripId}
              variant="arrival"
              order={entry.position}
              leading={<Avatar initials={entry.student.initials} src={entry.student.avatarUrl} />}
              title={entry.student.displayName}
              subtitle={`${entry.guardian.label} · ${entry.waitingSince}`}
              to={`/teacher/students/${entry.student.id}`}
            />
          ))}
        </List>
      ) : queue === 'notArrived' ? (
        <List label={title}>
          {board.queues.notArrived.map((s) => (
            <ListRow
              key={s.id}
              leading={<Avatar initials={s.initials} src={s.avatarUrl} />}
              title={s.displayName}
              subtitle={s.statusLine}
              to={`/teacher/students/${s.id}`}
            />
          ))}
        </List>
      ) : (
        <List label={title}>
          {board.queues.pickedUp.map((p) => (
            <ListRow
              key={p.id}
              variant="history"
              leading={<Avatar initials={p.student.initials} src={p.student.avatarUrl} />}
              title={p.student.displayName}
              subtitle={p.line}
              to={`/teacher/history/${p.id}`}
            />
          ))}
        </List>
      )}
    </section>
  );
}

/** Names that contain the search, ignoring case and accents. */
const matches = (name: string, query: string) => {
  const fold = (text: string) =>
    text
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase();
  return fold(name).includes(fold(query.trim()));
};

/** “Find a student”: every queue on this page, filtered by name, each row saying its queue. */
function SearchResults({
  board,
  query,
  onClear,
}: {
  board: PickupBoard;
  query: string;
  onClear: () => void;
}) {
  const arrived = board.queues.arrived.filter((e) => matches(e.student.displayName, query));
  const notArrived = board.queues.notArrived.filter((s) => matches(s.displayName, query));
  const pickedUp = board.queues.pickedUp.filter((p) => matches(p.student.displayName, query));
  const none = !arrived.length && !notArrived.length && !pickedUp.length;
  return (
    <section className={styles.stack} aria-labelledby="search-title" aria-live="polite">
      <h2 id="search-title" className={styles.title}>
        Students matching “{query.trim()}”
      </h2>
      {none ? (
        <div className={styles.subtleCard}>
          <p className={styles.subhead}>No student in your class matches “{query.trim()}”.</p>
          <p className={styles.text}>Check the spelling or try a first name.</p>
          <Button variant="outline" size="compact" onClick={onClear}>
            Show all students
          </Button>
        </div>
      ) : (
        <List label="Search results">
          {arrived.map((entry) => (
            <ListRow
              key={entry.tripId}
              leading={<Avatar initials={entry.student.initials} src={entry.student.avatarUrl} />}
              title={entry.student.displayName}
              subtitle={`${QUEUE_TITLES.arrived} · ${entry.guardian.label} · ${entry.waitingSince}`}
              to={`/teacher/students/${entry.student.id}`}
            />
          ))}
          {notArrived.map((s) => (
            <ListRow
              key={s.id}
              leading={<Avatar initials={s.initials} src={s.avatarUrl} />}
              title={s.displayName}
              subtitle={`${QUEUE_TITLES.notArrived} · ${s.statusLine}`}
              to={`/teacher/students/${s.id}`}
            />
          ))}
          {pickedUp.map((p) => (
            <ListRow
              key={p.id}
              leading={<Avatar initials={p.student.initials} src={p.student.avatarUrl} />}
              title={p.student.displayName}
              subtitle={`${QUEUE_TITLES.pickedUp} · ${p.line}`}
              to={`/teacher/history/${p.id}`}
            />
          ))}
        </List>
      )}
    </section>
  );
}
