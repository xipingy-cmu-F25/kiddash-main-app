import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { api } from '../../../api/client';
import { errorMessage } from '../../../api/errorMessage';
import { useApi } from '../../../api/useApi';
import {
  AppHeader,
  AppShell,
  Button,
  IconButton,
  Notice,
  Skeleton,
  Stack,
  Text,
} from '../../../components';

/** `/parent/trip/end` — P15 · End trip confirmation (F 94-2615). Nav hidden; the safe action comes first. */
export function P15EndTripScreen() {
  const navigate = useNavigate();
  const today = useApi(() => api.parent.getToday(), []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const data = today.data;
  const trip = data?.trip?.status === 'active' ? data.trip : null;
  const keep = () => navigate('/parent/trip/options');

  if (data && !trip && !busy) return <Navigate to="/parent" replace />;

  const end = async () => {
    if (!trip) return;
    setBusy(true);
    setError(null);
    try {
      await api.parent.endTrip(trip.id);
      navigate('/parent', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <AppShell
      header={
        <AppHeader
          trailing={<IconButton icon="close" label="Keep trip active and go back" onClick={keep} />}
        />
      }
      action={
        data &&
        trip && (
          <>
            <Button variant="outline" onClick={keep} disabled={busy}>
              Keep trip active
            </Button>
            <Button variant="primary" onClick={end} loading={busy} loadingLabel="Ending…">
              End trip
            </Button>
          </>
        )
      }
    >
      {!data || !trip ? (
        <Skeleton shape="title" label="Loading trip…" />
      ) : (
        <Stack>
          <Text as="h1" variant="heading">
            End this pickup trip?
          </Text>
          {error && (
            <Notice kind="warning" role="alert">
              {error}
            </Notice>
          )}
          <Text>
            {data.student.displayName} is still at school. Location sharing will stop and{' '}
            {data.teacher.name} will see that your arrival request has ended.
          </Text>
          <Notice>{data.student.firstName} stays on the school’s remaining list.</Notice>
        </Stack>
      )}
    </AppShell>
  );
}
