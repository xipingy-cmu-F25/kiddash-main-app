import { api } from '../../../api/client';
import type { PickupView } from '../../../api/types';
import { useApi } from '../../../api/useApi';
import { ScrollScreen } from '../../../app/AppShell';
import { Avatar, List, ListRow, TextLink } from '../../../components';
import { ApiContent } from '../../shared/ScreenStates';
import styles from '../../shared/screen.module.css';

/** `/parent/history` — P23 · Pickup history — F(108-3020): confirmed handoffs, latest first. */
export function P23HistoryScreen() {
  const state = useApi(() => api.parent.getPickupHistory(), []);
  return (
    <ScrollScreen
      label="Pickup history"
      top={
        <>
          <TextLink to="/parent" className={styles.back}>
            ‹ Back to pickup
          </TextLink>
          <div className={styles.intro}>
            <h1 className={styles.heading}>Pickup history.</h1>
            <p className={styles.lead}>{state.data?.student.displayName ?? ' '}</p>
          </div>
        </>
      }
    >
      <ApiContent state={state} shapes={['title', 'row', 'title', 'row', 'row']} backTo="/parent">
        {({ today, earlier }) => (
          <>
            <section className={styles.tight} aria-labelledby="history-today">
              <h2 id="history-today" className={styles.title}>
                Today
              </h2>
              {today.length > 0 ? (
                <Records label="Today" records={today} today />
              ) : (
                <p className={styles.text} role="status">
                  No pickup has been recorded today. Your receipt will appear here after the teacher
                  confirms the handoff.
                </p>
              )}
            </section>
            {earlier.length > 0 && (
              <section className={styles.tight} aria-labelledby="history-earlier">
                <h2 id="history-earlier" className={styles.title}>
                  Earlier
                </h2>
                <Records label="Earlier" records={earlier} today={false} />
              </section>
            )}
            <p className={styles.caption}>
              Your confirmed pickups appear here. Tap a handoff to see its receipt.
            </p>
          </>
        )}
      </ApiContent>
    </ScrollScreen>
  );
}

function Records({
  label,
  records,
  today,
}: {
  label: string;
  records: PickupView[];
  today: boolean;
}) {
  return (
    <List label={label}>
      {records.map((r) => (
        <ListRow
          key={r.id}
          variant="history"
          title={today ? r.timeLabel : r.dayTimeLabel}
          subtitle={`${r.guardian.label} · Confirmed by ${r.confirmedBy} · ${r.gate}`}
          leading={<Avatar initials={r.guardian.initials} src={r.guardian.avatarUrl} />}
          to={`/parent/history/${r.id}`}
        />
      ))}
    </List>
  );
}
