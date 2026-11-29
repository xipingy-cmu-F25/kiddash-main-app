import { useState } from 'react';
import { api } from '../../../api/client';
import { useApi } from '../../../api/useApi';
import { ScrollScreen } from '../../../app/AppShell';
import { useTeacherClass } from '../../../app/TeacherClass';
import { Avatar, Button, List, ListRow, SearchField, TextLink } from '../../../components';
import { ApiContent } from '../../shared/ScreenStates';
import styles from '../../shared/screen.module.css';

/**
 * T04 · Pickup history — F(19-346), with T21 · Earlier pickups — F(32-1147) folded in: one
 * scrolling list of every handoff today, latest first (Xiping, M2 review: no “View earlier”
 * split). Search — F(169-9513); no result — F(169-9523).
 */
export function T04PickupHistoryScreen() {
  const { classId } = useTeacherClass();
  const [query, setQuery] = useState('');
  const q = query.trim();
  const history = useApi(
    () => api.teacher.getPickupHistory({ classId, query: q || undefined }),
    [classId, q],
  );
  const all = useApi(() => api.teacher.getPickupHistory({ classId, limit: 0 }), [classId]);
  const total = all.data?.total;

  return (
    <ScrollScreen
      label="Pickup history"
      top={
        <>
          <TextLink to="/teacher" className={styles.back}>
            ‹ Back to pickup
          </TextLink>
          <div className={styles.intro}>
            <h1 className={styles.heading}>
              {total === undefined ? 'Picked up' : `${total} picked up`}
            </h1>
            <p className={styles.lead}>Today · Latest handoff first</p>
          </div>
          <SearchField
            label="Search pickup history"
            hideLabel
            placeholder="Search pickup history"
            value={query}
            onChange={setQuery}
          />
        </>
      }
    >
      <ApiContent state={history} shapes={['row', 'row', 'row', 'row', 'row']}>
        {({ records }) =>
          records.length === 0 ? (
            <div className={styles.stack} role="status">
              <p className={styles.subhead}>
                {q ? `No pickups match “${q}”` : 'No pickups yet today.'}
              </p>
              {q && (
                <Button variant="outline" size="compact" onClick={() => setQuery('')}>
                  Clear search
                </Button>
              )}
            </div>
          ) : (
            <List label="Pickups today">
              {records.map((record) => (
                <ListRow
                  key={record.id}
                  variant="history"
                  title={record.student.displayName}
                  subtitle={record.line}
                  leading={
                    <Avatar initials={record.student.initials} src={record.student.avatarUrl} />
                  }
                  to={`/teacher/history/${record.id}`}
                />
              ))}
            </List>
          )
        }
      </ApiContent>
    </ScrollScreen>
  );
}
