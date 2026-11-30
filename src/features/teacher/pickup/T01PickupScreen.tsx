import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../../../api/client';
import type { AttentionItem } from '../../../api/types';
import { useApi } from '../../../api/useApi';
import { ScrollScreen } from '../../../app/AppShell';
import { useTeacherClass } from '../../../app/TeacherClass';
import {
  AttentionCard,
  Button,
  Chip,
  CountTiles,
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

const COUNT_ROUTES: Partial<Record<CountKind, string>> = {
  remaining: '/teacher/remaining',
  pickedUp: '/teacher/history',
};

/**
 * T01 · Pickup / Teacher start — F(19-7). Also hosts the T19/T19a/T20 sheet, the T10 sheet,
 * the T07 handoff result and E05 (nothing needs attention).
 */
export function T01PickupScreen() {
  const { classId } = useTeacherClass();
  const navigate = useNavigate();
  const location = useLocation();
  const flash = readPickupFlash(location.state);
  const board = useApi(() => api.teacher.getPickupBoard(classId), [classId]);
  const [query, setQuery] = useState('');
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

  const search = (event: FormEvent) => {
    event.preventDefault();
    const q = query.trim();
    navigate(q ? `/teacher/map?q=${encodeURIComponent(q)}` : '/teacher/map');
  };

  const openItem = (item: AttentionItem) => {
    if (item.kind === 'message' && item.conversationId) {
      navigate(`/teacher/chat/${item.conversationId}`);
    } else {
      setResponding(item);
    }
  };

  const data = board.data;
  return (
    <ScrollScreen
      label="Needs attention"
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
              counts={data.counts}
              selected="attention"
              onSelect={(kind) => {
                const to = COUNT_ROUTES[kind];
                if (to) navigate(to);
              }}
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
          <section className={styles.stack} aria-labelledby="needs-attention">
            <div className={styles.sectionHead}>
              <h2 id="needs-attention" className={styles.title}>
                Needs attention
              </h2>
              <TextLink to="/teacher/arrivals">{board.atGateCount} at gate →</TextLink>
            </div>
            {board.attention.length > 0 ? (
              <ul className={styles.list} aria-label="Needs attention" role="list">
                {board.attention.map((item) => (
                  <li key={`${item.kind}-${item.student.id}`} className={styles.tight}>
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
                  </li>
                ))}
              </ul>
            ) : (
              <AllCaughtUp />
            )}
          </section>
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
