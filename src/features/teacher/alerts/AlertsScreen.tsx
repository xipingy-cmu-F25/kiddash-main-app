import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../../api/client';
import type { AttentionItem } from '../../../api/types';
import { useApi } from '../../../api/useApi';
import { ScrollScreen } from '../../../app/AppShell';
import { useTeacherClass } from '../../../app/TeacherClass';
import { AttentionCard, List, ListRow } from '../../../components';
import { T19ApproachingSheet } from '../respond/T19ApproachingSheet';
import { ApiContent } from '../../shared/ScreenStates';
import styles from '../../shared/screen.module.css';

/** Alerts — F(169-9445) — `/teacher/alerts`: open attention items + recent activity. */
export function AlertsScreen() {
  const { classId } = useTeacherClass();
  const navigate = useNavigate();
  const alerts = useApi(() => api.teacher.getAlerts(classId), [classId]);
  const [responding, setResponding] = useState<AttentionItem | null>(null);

  return (
    <ScrollScreen label="Alerts" top={<h1 className={styles.heading}>Alerts</h1>}>
      <ApiContent state={alerts} shapes={['title', 'card', 'title', 'row', 'row']}>
        {({ attention, events }) => (
          <>
            <section className={styles.stack} aria-labelledby="open-alerts">
              <h2 id="open-alerts" className={styles.title}>
                Needs attention
              </h2>
              {attention.length > 0 ? (
                <ul className={styles.list} aria-label="Needs attention" role="list">
                  {attention.map((item) => (
                    <li key={`${item.kind}-${item.student.id}`} className={styles.tight}>
                      <AttentionCard
                        kind={item.kind}
                        name={item.student.displayName}
                        initials={item.student.initials}
                        avatarUrl={item.student.avatarUrl}
                        status={
                          (item.kind === 'approaching' || item.kind === 'late') && item.detail
                            ? `${item.label} · ${item.detail}`
                            : item.label
                        }
                        quote={item.quote}
                        onOpen={() =>
                          (item.kind === 'message' || item.kind === 'late') && item.conversationId
                            ? navigate(`/teacher/chat/${item.conversationId}`)
                            : setResponding(item)
                        }
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={styles.text}>You’re all caught up.</p>
              )}
            </section>
            <section className={styles.tight} aria-labelledby="recent-activity">
              <h2 id="recent-activity" className={styles.title}>
                Recent activity
              </h2>
              {events.length > 0 ? (
                <List label="Recent activity">
                  {events.map((event) => (
                    <ListRow
                      key={event.id}
                      variant="compact"
                      title={event.text}
                      trailing={<span className={styles.caption}>{event.timeLabel}</span>}
                    />
                  ))}
                </List>
              ) : (
                <p className={styles.text}>No activity yet today.</p>
              )}
            </section>
          </>
        )}
      </ApiContent>
      <T19ApproachingSheet item={responding} onClose={() => setResponding(null)} />
    </ScrollScreen>
  );
}
