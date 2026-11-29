import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, ApiError } from '../../../api/client';
import { errorMessage } from '../../../api/errorMessage';
import { useApi } from '../../../api/useApi';
import {
  AppHeader,
  AppShell,
  Button,
  IconButton,
  Notice,
  OpenRow,
  Skeleton,
  Stack,
  Text,
} from '../../../components';

/**
 * `/parent/trip/start` — nav hidden.
 * P02 · Choose arrival updates (F 94-1321). Sharing denied → P10 · Permission declined (F 108-2506).
 * Location sharing starts only when the parent explicitly chooses it here.
 */
export function P02TripStartScreen() {
  const navigate = useNavigate();
  const today = useApi(() => api.parent.getToday(), []);
  const [busy, setBusy] = useState<'sharing' | 'manual' | null>(null);
  const [declined, setDeclined] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const back = () => navigate('/parent');

  const start = async (mode: 'sharing' | 'manual') => {
    setBusy(mode);
    setError(null);
    try {
      await api.parent.startTrip(undefined, { mode });
      navigate('/parent', { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.code === 'LOCATION_DENIED') setDeclined(true);
      else setError(errorMessage(err));
      setBusy(null);
    }
  };

  const header = (
    <AppHeader
      trailing={<IconButton icon="close" label="Close and go back to pickup" onClick={back} />}
    />
  );
  const data = today.data;
  if (!data)
    return (
      <AppShell header={header}>
        <Stack>
          <Skeleton shape="title" label="Loading…" />
          <Skeleton shape="row" count={2} />
        </Stack>
      </AppShell>
    );

  return (
    <AppShell header={header}>
      <Stack>
        <div>
          <Text as="h1" variant="heading">
            {declined ? 'You can still check in.' : 'Your trip. Your choice.'}
          </Text>
          <Text muted>
            {declined
              ? 'Location access wasn’t allowed'
              : `Only for today’s pickup · ${data.plan.gate}`}
          </Text>
        </div>
        {error && (
          <Notice kind="warning" role="alert">
            {error}
          </Notice>
        )}

        {declined ? (
          <>
            <Notice kind="warning" role="status" title="Your location stays private.">
              School has not been notified yet. You can send a heads-up manually, then tell school
              when you arrive.
            </Notice>
            <OpenRow
              title="Use manual updates"
              subtitle="No location access needed"
              disabled={busy !== null}
              onClick={() => start('manual')}
            />
            <Button variant="outline" size="compact" onClick={() => setDeclined(false)}>
              Back to pickup options
            </Button>
          </>
        ) : (
          <>
            <Text variant="strong">How should school hear from you?</Text>
            <OpenRow
              title="Share for this pickup"
              subtitle="Auto-send a heads-up when you’re nearby"
              disabled={busy !== null}
              onClick={() => start('sharing')}
            />
            <Text variant="caption" muted>
              Sharing stops after pickup or when you end this trip.
            </Text>
            <OpenRow
              title="Use manual updates"
              subtitle="Tell school when you leave and arrive"
              disabled={busy !== null}
              onClick={() => start('manual')}
            />
            <Text variant="caption" muted>
              No location shared. Messages and your pickup pass still work.
            </Text>
            <Button variant="outline" size="compact" onClick={back}>
              Back to pickup
            </Button>
          </>
        )}
        {busy && (
          <Text role="status" muted>
            Starting your trip…
          </Text>
        )}
      </Stack>
    </AppShell>
  );
}
