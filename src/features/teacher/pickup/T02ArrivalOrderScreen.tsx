import { useNavigate } from 'react-router-dom';
import { api } from '../../../api/client';
import { useApi } from '../../../api/useApi';
import { ScrollScreen } from '../../../app/AppShell';
import { useTeacherClass } from '../../../app/TeacherClass';
import { Avatar, Button, List, ListRow, Notice, TextLink } from '../../../components';
import { ApiContent } from '../../shared/ScreenStates';
import styles from '../../shared/screen.module.css';

/**
 * T02 · Arrival order — F(19-134). Only families who checked in at the gate, in check-in order
 * from the API (never ETA; approaching families are not here — product-spec §2 rule 2).
 */
export function T02ArrivalOrderScreen() {
  const { classId } = useTeacherClass();
  const navigate = useNavigate();
  const queue = useApi(() => api.teacher.getArrivalQueue(classId), [classId]);
  const families = queue.data?.families;

  return (
    <ScrollScreen
      label="Arrival order"
      top={
        <>
          <TextLink to="/teacher" className={styles.back}>
            ‹ Back to pickup
          </TextLink>
          {queue.data && families && (
            <div className={styles.intro}>
              <h1 className={styles.heading}>
                {families.length} {families.length === 1 ? 'family' : 'families'} at the gate
              </h1>
              <p className={styles.lead}>{queue.data.gate} · Ordered by arrival time</p>
            </div>
          )}
        </>
      }
      bottom={
        <Button variant="scan" icon="scan" onClick={() => navigate('/teacher/scan')}>
          Scan pickup code
        </Button>
      }
    >
      <ApiContent state={queue} shapes={['row', 'row', 'row']}>
        {(data) => {
          const next = data.families[0];
          return (
            <>
              {data.families.length > 0 ? (
                <List ordered label="Arrival order">
                  {data.families.map((entry) => (
                    <ListRow
                      key={entry.tripId}
                      variant="arrival"
                      order={entry.position}
                      leading={
                        <Avatar initials={entry.student.initials} src={entry.student.avatarUrl} />
                      }
                      title={entry.student.displayName}
                      subtitle={`${entry.guardian.name} · ${entry.guardian.relation} · ${entry.timeLabel}`}
                      to={`/teacher/students/${entry.student.id}`}
                    />
                  ))}
                </List>
              ) : (
                <p className={styles.text}>No families have checked in at the gate yet.</p>
              )}
              {next && (
                <Notice title={`Next: ${next.student.displayName}`}>
                  <p>Parent is waiting. Verify their pickup code before the handoff.</p>
                </Notice>
              )}
            </>
          );
        }}
      </ApiContent>
    </ScrollScreen>
  );
}
