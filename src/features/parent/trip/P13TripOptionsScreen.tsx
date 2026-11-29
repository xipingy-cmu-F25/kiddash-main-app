import { Navigate, useNavigate } from 'react-router-dom';
import { api } from '../../../api/client';
import { useApi } from '../../../api/useApi';
import { Button, Icon, List, ListRow, TextLink } from '../../../components';
import { ApiContent } from '../../shared/ScreenStates';
import styles from '../../shared/screen.module.css';
import { ChildCard } from '../shared/ChildCard';
import parent from '../shared/parent.module.css';

/**
 * `/parent/trip/options` — P13 · Trip options / sharing on — F(108-2674) and P14 · manual —
 * F(108-2746). Without an active trip there is nothing to manage, so it goes back to Pickup.
 */
export function P13TripOptionsScreen() {
  const navigate = useNavigate();
  const today = useApi(() => api.parent.getToday(), []);
  return (
    <ApiContent state={today} shapes={['title', 'card', 'row', 'row']} backTo="/parent">
      {(data) => {
        const trip = data.trip?.status === 'active' ? data.trip : null;
        if (!trip) return <Navigate to="/parent" replace />;
        const { student, teacher, plan } = data;
        return (
          <div className={styles.stack} data-screen={trip.sharingLocation ? 'P13' : 'P14'}>
            <div className={styles.intro}>
              <h1 className={styles.heading}>This pickup.</h1>
              <p className={styles.lead}>{student.displayName} · Trip active</p>
            </div>
            <ChildCard student={student} teacher={teacher.name} gate={plan.gate} />
            <section className={styles.subtleCard} aria-labelledby="sharing-status">
              <h2 id="sharing-status" className={parent.preview}>
                <Icon name="pin" />
                {trip.sharingLocation ? 'Location sharing is on.' : 'Manual updates are on.'}
              </h2>
              <p className={styles.text}>
                {trip.sharingLocation
                  ? 'Shared only during this trip. Sharing ends after pickup or when you end this trip.'
                  : `Your location stays private. Send an update when you reach the ${plan.gate}.`}
              </p>
            </section>
            <List label="Trip options">
              <ListRow
                title={`Message ${teacher.name}`}
                subtitle="Private pickup conversation"
                to={`/parent/chat/${data.conversationId}`}
              />
              <ListRow
                title="Pickup history"
                subtitle="View confirmed handoffs"
                to="/parent/history"
              />
            </List>
            <div className={styles.actions}>
              <Button
                variant="outline"
                size="compact"
                onClick={() => void navigate('/parent/trip/end')}
              >
                End trip
              </Button>
              <TextLink to="/parent" className={styles.center}>
                Back to pickup
              </TextLink>
            </div>
          </div>
        );
      }}
    </ApiContent>
  );
}
